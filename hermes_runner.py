"""Text-only Hermes runtime. Use a private loopback adapter for Ollama's structured output."""
import json
import secrets
import sys
import threading
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler,HTTPServer

def main() -> None:
    from run_agent import AIAgent
    data=json.load(sys.stdin)
    nonce=secrets.token_urlsafe()
    class Adapter(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def do_POST(self):
            if self.headers.get('authorization')!='Bearer '+nonce or self.path!='/v1/chat/completions':
                return self.send_error(403)
            req=json.loads(self.rfile.read(int(self.headers['content-length'])))
            messages=[m for m in req['messages'] if m['role'] in ('user','assistant')]
            messages.insert(0,{'role':'system','content':data['system']})
            conn=HTTPConnection('127.0.0.1',11434,timeout=180)
            try:
                payload=dict(data['payload'],messages=[messages[0],*data['payload']['messages'][1:-1],messages[-1]])
                conn.request('POST','/api/chat',json.dumps(payload),{'Content-Type':'application/json'})
                reply=json.loads(json.load(conn.getresponse())['message']['content'])['deliverable']
            finally:
                conn.close()
            message={'role':'assistant','content':'\n\n'.join(reply)}
            result={'id':'chatcmpl-samros','model':payload['model'],'object':'chat.completion','created':0,
                    'choices':[{'index':0,'message':message,'finish_reason':'stop'}]}
            self.send_response(200)
            if req.get('stream'):
                self.send_header('Content-Type','text/event-stream')
                result.update(object='chat.completion.chunk',choices=[dict(index=0,delta=message,finish_reason='stop')])
                body='data: '+json.dumps(result)+'\n\ndata: [DONE]\n\n'
            else:
                self.send_header('Content-Type','application/json')
                body=json.dumps(result)
            self.end_headers()
            self.wfile.write(body.encode())
    server=HTTPServer(('127.0.0.1',0),Adapter)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    agent=AIAgent(base_url=f'http://127.0.0.1:{server.server_port}/v1',api_key=nonce,provider='custom',
                  model=data['payload']['model'],max_iterations=2,enabled_toolsets=[],quiet_mode=True,
                  skip_context_files=True,skip_memory=True,skip_background_review=True,
                  max_tokens=2000,ephemeral_system_prompt=data['system'])
    if getattr(agent,'tools',None):
        raise RuntimeError('Unexpected tool access')
    text=data['payload']['messages'][-1]['content']
    result=agent.chat(text)
    if not result or 'error calling' in result.lower():
        raise RuntimeError('No draft')
    print('SAMROS_RESULT='+json.dumps(result))

if __name__=='__main__':
    main()
