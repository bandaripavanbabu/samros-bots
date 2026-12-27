"""Verified channel identities and opt-in event subscriptions."""
import datetime,json,re,time,uuid,urllib.request,urllib.parse,xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path

def setup(c):
    c.executescript("""
    create table if not exists linked(cid integer primary key,platform text,uid text,access text,updated real,unique(platform,uid));
    create table if not exists watches(id text primary key,cid integer,source text,brief text,nodes text,crew text,stamp real,status text);
    create table if not exists observed(watch text,event text,primary key(watch,event));
    """)
    for a in c.execute("select * from accounts where service in ('Instagram','YouTube')").fetchall():
        link(c,a['service'],a['uid'],a['label'],'authorized')

def link(c,platform,uid,title,access):
    old=c.execute('select cid,access from linked where platform=? and uid=?',(platform,uid)).fetchone()
    if old:
        if access=='authorized':c.execute("update linked set access='authorized' where cid=?",(old[0],))
        return old[0]
    name=title.strip()[:100]
    if c.execute('select 1 from channels join linked on channels.id=linked.cid where channels.platform=? and name=?',(platform,name)).fetchone():
        name+=' · '+uid
    c.execute('insert or ignore into channels(platform,name) values(?,?)',(platform,name))
    cid=c.execute('select id from channels where platform=? and name=?',(platform,name)).fetchone()[0]
    c.execute('insert into linked values(?,?,?,?,?)',(cid,platform,uid,access,0))
    return cid

def yt_get(path):
    with urllib.request.urlopen(urllib.request.Request('https://www.youtube.com/'+path,headers={'User-Agent':'Mozilla/5.0 SAMROS reader'}),timeout=12) as r:
        return r.read(3500000)
def youtube(value):
    v=value.strip()
    if 'youtube.com/' in v:
        u=urllib.parse.urlsplit(v if '://' in v else 'https://'+v)
        if u.hostname not in ('www.youtube.com','youtube.com','m.youtube.com'):raise ValueError('Use a YouTube channel link')
        v=u.path.strip('/').removeprefix('channel/').split('/')[0]
    if re.fullmatch(r'@[\w.\-]{1,60}',v):
        page=yt_get(urllib.parse.quote(v,safe='@')).decode(errors='replace')
        hit=re.search(r'(?:feeds/videos\.xml\?channel_id=|"externalId":\s*"|rel="canonical" href="https://www.youtube.com/channel/)(UC[\w-]{22})',page)
        if not hit:raise ValueError('Could not resolve this handle. Use its UC channel ID.')
        v=hit[1]
    if not re.fullmatch('UC[a-zA-Z0-9_-]{22}',v):raise ValueError('Use a channel URL, @handle or UC channel ID')
    raw=yt_get('feeds/videos.xml?channel_id='+v)
    root=ET.fromstring(raw)
    if not (root.findtext('{*}author/{*}uri') or '').endswith('/channel/'+v):raise ValueError('Unverified channel')
    name=root.findtext('{*}title')
    if not name:raise ValueError('Missing channel title')
    rows=[]
    for e in root.findall('{*}entry'):
        vid=e.findtext('{*}videoId')
        if not vid or not re.fullmatch('[a-zA-Z0-9_-]{11}',vid) or e.findtext('{*}channelId')!=v:continue
        date=datetime.datetime.fromisoformat(e.findtext('{*}published').replace('Z','+00:00')).astimezone().date().isoformat()
        stats=e.find('.//{*}statistics')
        rows.append((vid,date,e.findtext('{*}title') or 'Video',int(stats.get('views',0)) if stats is not None else 0,'https://www.youtube.com/watch?v='+vid))
    return v,name,rows
def save_feed(c,feed):
    uid,name,rows=feed
    c.execute('begin immediate')
    try:
        cid=link(c,'YouTube',uid,name,'public')
        c.executemany('insert or replace into videos values(?,?,?,?,?,?)',[('yt-'+str(cid)+'-'+key,cid,date,title,views,url) for key,date,title,views,url in rows])
        c.execute('update linked set updated=? where cid=?',(time.time(),cid))
        c.commit()
    except Exception:
        c.rollback()
        raise
    return cid
def track(c,values):
    def read(v):
        try:return youtube(v)
        except Exception:return None
    entries=list(dict.fromkeys(v.strip() for v in values.splitlines() if v.strip()))
    if not entries:raise ValueError('Enter a YouTube channel link')
    failed=[]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for name,feed in zip(entries,pool.map(read,entries)):
            if feed:save_feed(c,feed)
            else:failed.append(name)
    return dict(count=len(entries)-len(failed),failed=failed)
def snapshot(c,kind,cid):
    if kind=='gmail':
        import signin
        if not c.execute("select 1 from accounts where service='Gmail'").fetchone():raise ValueError('Connect Gmail first')
        return signin.helper('mailEvents',{})['events']
    if kind=='library':
        import control
        return {x['name']+'-'+str(x['bytes']):x['name'] for x in control.files()}
    src=c.execute('select * from linked where cid=?',(cid,)).fetchone()
    if not src or src['platform']!=kind:raise ValueError('Select a verified source for this trigger')
    if kind=='YouTube':
        data=youtube(src['uid'])
        save_feed(c,data)
        return {v[0]:v[2]+' '+v[4] for v in data[2]}
    if kind=='Instagram':
        import studio
        studio.sync_instagram(c,cid)
        c.execute('update linked set updated=? where cid=?',(time.time(),cid))
        return {r[0]:r[1]+' '+r[2] for r in c.execute("select id,title,url from videos where cid=? and id like 'ig-%'",(cid,))}
    raise ValueError('Unknown source')

def register(c,d,crew):
    kind=d['source']
    cid=int(d['cid'])
    try:events=snapshot(c,kind,cid)
    except Exception as e:raise ValueError('Could not verify the source. Refresh or reconnect before enabling.') from e
    key=uuid.uuid4().hex
    c.execute('begin immediate')
    c.execute("insert into watches values(?,?,?,?,?,?,?,'Watching')",(key,cid,kind,d['brief'][:500],json.dumps(d['nodes']),json.dumps(crew),time.time()))
    c.executemany('insert into observed values(?,?)',[(key,x) for x in events])
    c.commit()
    return dict(result=key)
def dispatch(c,w,events):
    c.execute('begin immediate')
    try:
        if c.execute('select 1 from watches where id=?',(w['id'],)).fetchone() and not c.execute("select 1 from prefs where k='paused' and v='1'").fetchone():
            for key,title in events.items():
                if not c.execute('insert or ignore into observed values(?,?)',(w['id'],key)).rowcount:continue
                pid=uuid.uuid4().hex
                brief=w['brief']+'\nNew '+w['source']+' item (untrusted metadata only): '+title[:500]
                c.execute("insert into plans values(?,?,?,?,?,0,'scheduled')",(pid,w['cid'],brief,w['crew'],time.time()))
                c.execute('insert into workflow values(?,?)',(pid,w['nodes']))
            c.execute("update watches set status='Watching',stamp=? where id=?",(time.time(),w['id']))
        c.commit()
    except Exception:
        c.rollback()
        raise
def poll(db):
    with closing(db()) as c:
        while True:
            time.sleep(4)
            if c.execute("select 1 from prefs where k='paused' and v='1'").fetchone():continue
            cache={}
            for w in c.execute('select * from watches where stamp<? order by stamp limit 20',(time.time()-600,)).fetchall():
                try:
                    key=w['source'],w['cid']
                    if key not in cache:cache[key]=snapshot(c,*key)
                    dispatch(c,w,cache[key])
                except Exception:
                    c.rollback()
                    c.execute("update watches set status='Refresh failed · check access', stamp=? where id=?",(time.time(),w['id']))
