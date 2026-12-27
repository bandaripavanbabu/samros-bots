import sqlite3, unittest, json
from unittest.mock import patch
import sources, flows

class SourceTests(unittest.TestCase):
    def setUp(self):
        c=sqlite3.connect(':memory:',isolation_level=None)
        c.row_factory=sqlite3.Row
        self.c=c
        self.addCleanup(c.close)
        c.executescript("""
            create table channels(id integer primary key,platform text,name text,unique(platform,name));
            insert into channels(platform,name) values('Other','Studio');
            create table prefs(k text primary key,v text);
            create table videos(id text primary key,cid integer,day text,title text,views integer,url text);
            create table plans(id text primary key,cid integer,brief text,crew text,due real,repeat_days integer,state text);
        """)
        flows.setup(c)
    def test_bulk_verified(self):
        c=self.c
        for i in range(1000):
            sources.save_feed(c,('UC'+str(i).zfill(22),'Channel '+str(i),[]))
        self.assertEqual(c.execute('select count(*) from linked').fetchone()[0],1000)
        self.assertEqual(c.execute("select count(*) from linked where access='authorized'").fetchone()[0],0)
    def test_distinct_accounts(self):
        c=self.c
        old=sources.link(c,'YouTube','one','Same','public')
        other=sources.link(c,'YouTube','two','Same','authorized')
        self.assertNotEqual(old,other)
        self.assertEqual(old,sources.link(c,'YouTube','one','Changed','authorized'))
        self.assertEqual(old,sources.link(c,'YouTube','one','Changed','public'))
        self.assertEqual(c.execute("select count(*) from linked where access='authorized'").fetchone()[0],2)
    def test_unverified_never_appears(self):
        with patch('sources.yt_get',return_value=b'<feed></feed>'):
            result=sources.track(self.c,'UC'+'x'*22+'\nhttps://notyoutube.com/channel/UC'+'x'*22)
        self.assertEqual(result['count'],0)
        self.assertEqual(self.c.execute('select count(*) from linked').fetchone()[0],0)
    def test_event_dedupe_and_pause(self):
        c=self.c
        with patch('sources.snapshot',return_value={'before':'Old'}):
            sources.register(c,dict(cid=1,source='library',brief='Draft',nodes=[dict(kind='draft')]),['sam'])
        w=c.execute('select * from watches').fetchone()
        c.execute("insert into prefs values('paused','1')")
        events={'before':'Old','after':'New'}
        sources.dispatch(c,w,events)
        self.assertEqual(c.execute('select count(*) from plans').fetchone()[0],0)
        c.execute('delete from prefs')
        for _ in range(2):sources.dispatch(c,w,events)
        rows=c.execute('select * from plans').fetchall()
        self.assertEqual(len(rows),1)
        self.assertIn('New',rows[0]['brief'])
        self.assertEqual(flows.config(c,rows[0]['id'],0)['kind'],'draft')
