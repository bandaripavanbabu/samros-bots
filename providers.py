"""Local Codex RPC session. Ephemeral per-turn threads, independent of desktop conversations."""
import os,json,time,threading,queue,subprocess,tempfile,atexit,urllib.request,shutil,re
from pathlib import Path
CODEX=shutil.which('codex') or '/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
class Session:
    def __init__(self):
        self.lock=threading.RLock()
        self.proc=None
        self.seq=0
        self.models={}
        self.updated=0
    def send(self,**obj):
        self.proc.stdin.write(json.dumps(obj)+'\n')
        self.proc.stdin.flush()
    def stop(self):
        if self.proc:
            self.proc.terminate()
            try:self.proc.wait(timeout=2)
            except subprocess.TimeoutExpired:self.proc.kill()
            self.proc=None
            self.temp.cleanup()
    def start(self):
        if self.proc and self.proc.poll() is None:return
        self.stop()
        self.temp=tempfile.TemporaryDirectory()
        self.q=queue.Queue()
        cmd=[CODEX,'app-server','--listen','stdio://']
        for flag in ['features.shell_tool=false','features.apps=false','features.plugins=false','features.multi_agent=false','features.hooks=false','mcp_servers={}','web_search="disabled"','approval_policy="never"','sandbox_mode="read-only"']:
            cmd+=['-c',flag]
        self.proc=subprocess.Popen(cmd,cwd=self.temp.name,env={k:os.environ[k] for k in ['HOME','PATH','LANG','TMPDIR','CODEX_HOME'] if k in os.environ},stdin=-1,stdout=-1,stderr=-3,text=True)
        def read(p,q):
            try:
                for line in p.stdout:q.put(json.loads(line))
            finally:q.put(None)
        threading.Thread(target=read,args=(self.proc,self.q),daemon=True).start()
        self.call('initialize',dict(clientInfo=dict(name='samros',title='SAMROS',version='0.4.0')))
        self.send(method='initialized')
    def receive(self,deadline):
        try:r=self.q.get(timeout=max(.01,deadline-time.monotonic()))
        except queue.Empty:self.stop();raise TimeoutError()
        if r is None:raise RuntimeError('Codex unavailable')
        if 'method' in r and 'id' in r:
            self.send(id=r['id'],error=dict(code=-32601,message='Tools disabled'))
            return {}
        return r
    def call(self,method,params=None):
        self.seq+=1
        self.send(method=method,params=params or {},id=self.seq)
        deadline=time.monotonic()+22
        while True:
            r=self.receive(deadline)
            if r.get('id')==self.seq:
                if 'error' in r:raise RuntimeError('Codex request failed: '+method)
                return r['result']
    def catalog(self):
        if time.time()-self.updated<300:return self.models
        with self.lock:
            self.start()
            models=self.call('model/list')['data']
            self.models={m['model']:m for m in models if not m.get('hidden')}
            self.updated=time.time()
            return self.models
    def usage(self):
        with self.lock:
            self.start()
            r=self.call('account/rateLimits/read')['rateLimits']
            return {k:r.get(k) for k in ('primary','secondary','credits')}
    def reply(self,model,instructions,brief,emit):
        with self.lock:
            self.start()
            models=self.catalog()
            if not model:
                model=next((m for m,r in models.items() if r.get('defaultReasoningEffort')=='low'),None)
            settings=dict(cwd=self.temp.name,approvalPolicy='never',ephemeral=True,sandbox='read-only',
                baseInstructions='You are a conversational creative assistant. Never run commands or use tools. Reply only with your answer. '+instructions)
            if model:settings['model']=model
            thread=self.call('thread/start',settings)['thread']['id']
            args=dict(threadId=thread,input=[dict(type='text',text=brief)])
            if any(i.get('reasoningEffort')=='low' for i in models.get(model,{}).get('supportedReasoningEfforts',[])):args['effort']='low'
            self.call('turn/start',args)
            deadline=time.monotonic()+160
            text=''
            while True:
                evt=self.receive(deadline)
                p=evt.get('params',{})
                if p.get('threadId')!=thread:continue
                method=evt.get('method')
                if method=='item/agentMessage/delta':
                    text+=p['delta']
                    emit(text)
                if method=='item/completed' and p['item'].get('type')=='agentMessage':text=p['item']['text']
                if method=='turn/completed':
                    if not text.strip() or p['turn']['status']!='completed':raise RuntimeError('Incomplete reply')
                    self.send(method='thread/unsubscribe',params=dict(threadId=thread),id='close-'+thread)
                    return text.strip()
rpc=Session()
scheduled=Session()
atexit.register(scheduled.stop)
atexit.register(rpc.stop)
SESSION={}
CLOUD={'claude':('ANTHROPIC_API_KEY','https://api.anthropic.com/v1/messages'),
       'grok':('XAI_API_KEY','https://api.x.ai/v1/chat/completions'),
       'perplexity':('PERPLEXITY_API_KEY','https://api.perplexity.ai/chat/completions')}
def remote(engine,system,brief):
    name,model=engine.split('/',1)
    env,url=CLOUD[name]
    key=SESSION[name][1] if name in SESSION else os.environ[env]
    payload=dict(model=model,messages=[dict(role='user',content=brief)])
    if name=='claude':
        headers={'x-api-key':key,'anthropic-version':'2023-06-01'}
        payload.update(system=system,max_tokens=1800)
    else:
        headers={'Authorization':'Bearer '+key}
        payload['messages'].insert(0,dict(role='system',content=system))
    headers['Content-Type']='application/json'
    with urllib.request.urlopen(urllib.request.Request(url,json.dumps(payload).encode(),headers=headers),timeout=120) as r:
        obj=json.load(r)
    return obj['content'][0]['text'] if name=='claude' else obj['choices'][0]['message']['content']
def cloud(engine):
    return engine.split('/')[0] in ('codex','custom',*CLOUD)
