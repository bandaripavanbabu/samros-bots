"""Exercise channel boundaries, idempotent ingestion, sequential work and scheduling."""
from contextlib import closing
import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch
import serve,control

class Desk(unittest.TestCase):
    def setUp(self):
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        for mod,name,location in ((serve,'DB','db'),(control,'LIB','Library')):
            change=patch.object(mod,name,Path(folder.name)/location)
            change.start()
            self.addCleanup(change.stop)
        self.c=serve.db()
        self.addCleanup(self.c.close)
        self.c.execute('create table jobs(id text primary key,created real,role text,brief text,source text,external text,guide text,chat integer,state text,result text,unique(source,external))')
        control.setup(self.c)
    def call(self,op,**args):
        return control.handle(self.c,dict(op=op,**args),serve.ROLES)
    def test_batch(self):
        for _ in range(2):
            self.call('channels',names='\n'.join('Test '+str(i) for i in range(1000)),platform='YouTube')
        self.assertEqual(len(self.call('state')['channels']),1001)
        self.call('batch',cid=2,channels=list(range(2,1002)),brief='Draft only',crew=['lyra'])
        self.assertEqual(self.call('state')['waiting'],1000)
        self.call('pause',value=True)
        control.tick(self.c)
        self.assertEqual(self.call('state')['waiting'],1000)
        self.call('pause',value=False)
        control.tick(self.c)
        self.assertEqual(self.call('state')['waiting'],999)
    def test_isolation(self):
        self.call('channels',names='Other',platform='Instagram')
        self.call('style',cid=2,value='Channel two only')
        self.call('plan',cid=1,crew=['sam','echo'],brief='test',repeat=7)
        control.tick(self.c)
        self.c.execute("update jobs set state='done',result='approved source'")
        control.tick(self.c)
        second=dict(self.c.execute("select * from jobs where role='echo'").fetchone())
        prompt=control.enrich(self.c,second)['brief']
        self.assertNotIn('Channel two only',prompt)
        self.assertIn('approved source',prompt)
        self.assertEqual(self.call('state',cid=2)['jobs'],[])
        self.c.execute("update jobs set state='done'")
        control.tick(self.c)
        control.tick(self.c)
        self.assertEqual(self.call('state')['waiting'],1)
    def test_files(self):
        with self.assertRaises(ValueError):
            control.file('../other.txt')
    def test_roster(self):
        self.assertEqual(len(serve.ROLES),14)
        self.assertIn('basso',serve.ROLES)
