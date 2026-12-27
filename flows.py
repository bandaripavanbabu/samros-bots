"""Validated multi-model schedules. Publication always stops for human review."""
import json,time,uuid,os
from pathlib import Path
import providers,sources
def setup(c):
    c.executescript("""
    create table if not exists workflow(plan text primary key,nodes text);
    create table if not exists costs(job text primary key,model text,started real,finished real,chars integer);
    create table if not exists crm(id text primary key,name text,email text,stage text);
    create table if not exists accounts(service text,uid text,label text,primary key(service,uid));
    """)
    sources.setup(c)
def options():
    try:return {'codex/'+m:'ChatGPT · '+m for m in providers.rpc.catalog()}
    except (OSError,RuntimeError,KeyError,ValueError):return {}
def config(c,plan,seq):
    r=c.execute('select nodes from workflow where plan=?',(plan,)).fetchone()
    return json.loads(r[0])[seq] if r else None
def create(c,d,roles,brains):
    nodes=d['nodes']
    if not isinstance(nodes,list) or not 1<=len(nodes)<=14:raise ValueError('Add one to fourteen actions')
    crew=[]
    for node in nodes:
        kind=node['kind']
        if kind=='draft':
            if node['model'] not in brains or node['role'] not in roles:raise ValueError('Check the model and agent')
            if not 0<len(node['task'].strip())<=2500:raise ValueError('Enter a task for each model')
            crew.append(node['role'])
        elif kind=='read':
            src=node.get('source')
            if src=='gmail':
                if not c.execute("select 1 from accounts where service='Gmail'").fetchone():raise ValueError('Connect Gmail first')
            elif src not in ('Instagram','YouTube') or not c.execute('select 1 from linked where cid=? and platform=?',(node['cid'],src)).fetchone():raise ValueError('Choose a verified channel')
            crew.append('vela')
        elif kind=='video':
            import control
            control.file(node['file'])
            if not 0<float(node['length'])<=600:raise ValueError('Choose up to 600 seconds')
            crew.append('rhea')
        elif kind=='review' and crew:
            crew.append('sora')
        else:raise ValueError('Choose a model or video before review')
    repeat=int(d['repeat'])
    due=float(d['due'])
    cid=int(d['cid'])
    if not c.execute('select 1 from channels where id=?',(cid,)).fetchone() or repeat not in [0,1,7,30] or not 0<due<4102444800:raise ValueError('Check trigger time and channel')
    if d.get('source') in ('YouTube','Instagram','gmail','library'):return sources.register(c,d,crew)
    key=uuid.uuid4().hex
    c.execute('begin immediate')
    c.execute("insert into plans values(?,?,?,?,?,?,'scheduled')",(key,cid,d['brief'].strip()[:500] or 'Studio workflow',json.dumps(crew),due,repeat))
    c.execute('insert into workflow values(?,?)',(key,json.dumps(nodes)))
    c.commit()
    return {'result':key}
def design(d,roles,brains):
    import serve
    model=d['model']
    if model not in brains:raise ValueError('Choose a configured model')
    prompt='Design a draft workflow. Return only a JSON object with keys name, days (0 once, 1 daily, 7 weekly), time (HH:MM, 24 hour), steps (1–6 objects with role and task). No uploads. Choose role IDs from '+str({k:r['title'] for k,r in roles.items()})+'. Request: '+d['text'][:1800]
    if model=='default':model='hermes' if serve.runtime.installed() else 'ollama'
    raw=serve.generate(dict(id='',role='sam',brief=prompt,engine=model,chat=0,conversation=True))
    try:
        obj=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
        if obj['days'] not in [0,1,7] or not 1<=len(obj['steps'])<=6 or not all(n['role'] in roles and isinstance(n['task'],str) for n in obj['steps']):raise ValueError()
        time.strptime(obj['time'],'%H:%M')
        return obj
    except (ValueError,KeyError,TypeError):raise ValueError('Model did not return a usable workflow. Try a specific time and short task.')
def stats(c):
    rows=[dict(r) for r in c.execute('select model,count(*) n,sum(chars) chars,avg(finished-started) elapsed from costs where finished is not null group by model')]
    try:limits=providers.rpc.usage()
    except Exception:limits={}
    return dict(rows=rows,limits=limits)
