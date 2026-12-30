"""Studio conversations, model selection, notifications and publication ledger."""
from pathlib import Path
import flows,providers
import datetime,json,os,shutil,subprocess,tempfile,time,uuid,re,urllib.request,urllib.parse,zipfile

CODEX=shutil.which('codex') or '/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
def setup(c):
    flows.setup(c)
    c.executescript("""
    create table if not exists rooms(id text primary key,name text,crew text);
    create table if not exists chats(plan text primary key,room text,model text);
    create table if not exists independent_chats(plan text primary key);
    create table if not exists seen(job text primary key);
    create table if not exists logos(cid integer primary key,data text);
    create table if not exists videos(id text primary key,cid integer,day text,title text,views integer,url text);
    create index if not exists videos_day on videos(day,cid);
    create index if not exists room_plans on chats(room);
    """)
    for name,crew in [('Research',['sam','vela','pax']),('Growth & distribution',['mira','sora','pax']),('Edit suite',['kiro','rhea','luma','echo'])]:
        c.execute('insert or ignore into rooms values(?,?,?)',('team-'+crew[0],name,json.dumps(crew)))
    c.execute("insert or ignore into prefs values('brain','default')")
def brains():
    models={'default':'Studio default'}
    if Path(CODEX).is_file():
        models['codex']='ChatGPT · Fast'
        models.update(flows.options())
    for provider,(env,_) in providers.CLOUD.items():
        name=os.environ.get('SAMROS_'+provider.upper()+'_MODEL')
        if os.environ.get(env) and name:models[provider+'/'+name]=provider.title()+' · '+name
    for provider,(name,_) in providers.SESSION.items():models[provider+'/'+name]=provider.title()+' · '+name
    if os.getenv('SAMROS_AI_URL') and os.getenv('SAMROS_AI_MODEL'):models['custom']=os.environ['SAMROS_AI_MODEL']
    try:
        with urllib.request.urlopen('http://127.0.0.1:11434/api/tags',timeout=1) as r:
            for m in json.load(r)['models']:models['local/'+m['name']]='Ollama · '+m['name']
    except (OSError,ValueError,KeyError):pass
    return models
def answer(engine,system,brief,emit,agent=False):
    if engine.split('/')[0]=='codex':return (providers.rpc if agent else providers.scheduled).reply(engine.partition('/')[2],system,brief,emit)
    if engine.split('/')[0] in providers.CLOUD:return providers.remote(engine,system,brief)
    url=os.environ['SAMROS_AI_URL']
    if urllib.parse.urlsplit(url).scheme!='https':raise ValueError('Use HTTPS')
    req=urllib.request.Request(url,json.dumps(dict(model=os.environ['SAMROS_AI_MODEL'],messages=[dict(role='system',content=system),dict(role='user',content=brief)])).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+os.environ['SAMROS_AI_KEY']})
    with urllib.request.urlopen(req,timeout=150) as r:return json.load(r)['choices'][0]['message']['content']
def state(c,cid,view=""):
    def rows(q,args=()):return [dict(x) for x in c.execute(q,args)]
    where=' where cid=?' if cid else ''
    args=(cid,) if cid else ()
    return dict(ready={'Instagram':(Path.home()/'.samros/instagram-client.json').is_file(),'Google':(Path.home()/'.samros/google-client.json').is_file(),'Discord':os.getenv('DISCORD_CLIENT_ID','')},accounts=[dict(r) for r in c.execute('select * from accounts')],contacts=[dict(r) for r in c.execute('select * from crm order by name')],threads=rows('''select t.room,p.cid,p.brief,max(p.due) stamp from chats t join plans p on p.id=t.plan group by t.room,p.cid order by stamp desc limit 80'''),brain=c.execute("select v from prefs where k='brain'").fetchone()[0],
      rooms=rows('select * from rooms order by rowid'),logos=dict(c.execute('select cid,data from logos')),
      videos=rows('select * from videos'+where+' order by day desc',args) if view in ('','Analytics','Calendar') else [],
      alerts=rows("""select j.id,j.role,j.state,j.created,j.brief,s.cid from jobs j left join steps s on s.job=j.id
        where j.state in ('done','failed') and not exists(select 1 from seen where job=j.id)"""+(' and s.cid=?' if cid else '')+' order by j.created desc limit 100',args))
def chatcontext(c,s,job):
    chat=c.execute('select * from chats where plan=?',(s['plan'],)).fetchone()
    if not chat:return []
    if chat['model']!='default':job['engine']=chat['model']
    job['conversation']=True
    job['independent']=bool(c.execute('select 1 from independent_chats where plan=?',(s['plan'],)).fetchone())
    turns=c.execute("""select j.role,j.result,j.brief,s.seq from jobs j join steps s on s.job=j.id join chats t on t.plan=s.plan
      join plans p on p.id=t.plan where s.cid=? and t.room=? and j.state='done' and p.rowid<(select rowid from plans where id=?)
      order by p.rowid desc,s.seq desc limit 10""",(s['cid'],chat['room'],s['plan'])).fetchall()
    return ['Earlier conversation:\n'+'\n'.join(('User: '+r['brief'][:450]+'\n' if not r['seq'] else '')+r['role']+': '+r['result'][:600] for r in reversed(turns))] if turns else []
def handle(c,d,roles):
    op=d['op']
    cid=int(d.get('cid',0)) or 1
    if not c.execute('select 1 from channels where id=?',(cid,)).fetchone():raise ValueError('Select a channel')
    room=d.get('room','sam')
    if op=='newContact':
        if not d['name'].strip() or '@' not in d['email']:raise ValueError('Enter name and email')
        c.execute('insert or replace into crm values(?,?,?,?)',(d.get('id') or uuid.uuid4().hex,d['name'][:100],d['email'][:200],d['stage'][:32]))
        return {}
    if op=='usage':return flows.stats(c)
    if op=='workflow':return flows.create(c,d,roles,brains())
    if op=='design':return flows.design(d,roles,brains())
    if op=='connect':
        import signin
        return signin.begin(c,d)
    if op=='brains':return dict(options=brains())
    if op=='thread':
        rows=c.execute("""select p.id,p.brief,p.due,p.state as status,j.role,j.state,j.result,j.id as job,s.seq,t.model
        from chats t join plans p on t.plan=p.id left join steps s on s.plan=p.id left join jobs j on j.id=s.job
        where t.room=? and p.cid=? order by p.rowid desc,s.seq desc limit 300""",(room,cid))
        return dict(messages=list(reversed([dict(r) for r in rows])))
    if op=='private':
        path=Path.home()/'.samros/Private-Bot-Library.zip'
        if not path.is_file():raise ValueError('Place Private-Bot-Library.zip in ~/.samros first.')
        with zipfile.ZipFile(path) as z:
            return dict(entries=[dict(name=f.filename.split('/')[1],body=z.open(f).read(30000).decode(errors='replace')) for f in z.infolist() if f.filename.endswith('/GUIDE.md') and {'frame':'luma','kito':'kiro','sana':'sora','scout':'vela'}.get(f.filename.split('/')[0],f.filename.split('/')[0])==d['role']])
    c.execute('begin immediate')
    ident=uuid.uuid4().hex
    if op=='room':
        crew=list(dict.fromkeys(d['crew']))
        name=d['name'].strip()[:60]
        if not name or not crew or not all(k in roles for k in crew):raise ValueError('Name the group and select its members')
        c.execute('insert into rooms values(?,?,?)',(ident,name,json.dumps(crew)))
    elif op=='message':
        crew=[room] if room in roles else json.loads(c.execute('select crew from rooms where id=?',(room,)).fetchone()[0])
        brief=d['brief'].strip()
        if not 0<len(brief)<=10000:raise ValueError('Enter a message up to 10,000 characters')
        engine=c.execute("select v from prefs where k='brain'").fetchone()[0]
        c.execute("insert into plans values(?,?,?,?,?,0,'scheduled')",(ident,cid,brief,json.dumps(crew),time.time()))
        c.execute('insert into chats values(?,?,?)',(ident,room,engine))
        if room not in roles and d.get('handoff') is not True:
            c.execute('insert into independent_chats values(?)',(ident,))
    elif op=='brain':
        if d['value'] not in brains():raise ValueError('Check provider availability')
        c.execute("update prefs set v=? where k='brain'",(d['value'],))
    elif op=='seen':
        c.executemany('insert or ignore into seen values(?)',[(k,) for k in d['ids']])
    elif op=='logo':
        if not re.fullmatch(r'data:image/png;base64,[a-zA-Z0-9+/=]{1,50000}',d['data']):raise ValueError('Choose a smaller logo')
        c.execute('insert or replace into logos values(?,?)',(cid,d['data']))
    elif op=='video':
        title=d['title'].strip()[:250]
        day=datetime.date.fromisoformat(d['day']).isoformat()
        views=int(d['views'])
        url=d.get('url','').strip()[:1500]
        if not title or not 0<=views<10**13 or url and not url.startswith('https://'):raise ValueError('Check title, views and HTTPS link')
        if d.get('id'):ident=d['id']
        c.execute('insert or replace into videos values(?,?,?,?,?,?)',(ident,cid,day,title,views,url))
    elif op=='deleteVideo':c.execute('delete from videos where id=?',(d['id'],))
    else:raise ValueError('Unsupported command')
    c.commit()
    return {'id':ident}

def sync_instagram(c,cid):
    """One explicit, read-only refresh of recent video views. Bind by Instagram ID."""
    channel=c.execute("select name from channels where id=? and platform='Instagram'",(cid,)).fetchone()
    if not channel:raise ValueError('Select an Instagram channel')
    label='SAMROS_IG_'+str(cid)+'_'
    account=os.getenv(label+'ID','')
    token=os.getenv(label+'TOKEN','')
    version=os.getenv('IG_GRAPH_VERSION','')
    saved=c.execute("select uid from accounts where service='Instagram' and lower(label)=lower(?)",(channel[0],)).fetchone()
    if saved:
        import signin
        account=saved[0]
        grant=signin.helper('readInstagram',dict(id=account))
        token,version=grant['token'],grant['version']
    if not (re.fullmatch(r'\d+',account) and token and re.fullmatch(r'v\d+\.\d+',version)):
        raise ValueError('Set '+label+'ID, '+label+'TOKEN and IG_GRAPH_VERSION before starting the service.')
    def get(endpoint,**fields):
        url='https://graph.instagram.com/'+version+'/'+endpoint+'?'+urllib.parse.urlencode(fields)
        req=urllib.request.Request(url,headers={'Authorization':'Bearer '+token})
        with urllib.request.urlopen(req,timeout=15) as r:return json.load(r)
    profile=get(account,fields='username')
    if profile['username'].lower()!=channel[0].lstrip('@').lower():raise ValueError('Channel name must match the Instagram username')
    media=get(account+'/media',fields='id,media_type,caption,timestamp,permalink',limit=25)
    rows=[]
    for v in media['data']:
        if v.get('media_type')!='VIDEO' or not re.fullmatch(r'\d+',v['id']):continue
        report=get(v['id']+'/insights',metric='views')
        if not report['data']:continue
        views=int(report['data'][0]['values'][0]['value'])
        date=datetime.datetime.fromisoformat(v['timestamp'].replace('Z','+00:00')).astimezone().date().isoformat()
        rows.append(('ig-'+str(cid)+'-'+v['id'],cid,date,(v.get('caption') or 'Instagram video')[:200],views,v['permalink'] if v['permalink'].startswith('https://') else ''))
    c.execute('begin immediate')
    c.executemany('insert or replace into videos values(?,?,?,?,?,?)',rows)
    c.commit()
    return {'result':str(len(rows))+' videos refreshed from the latest 25 posts'}
