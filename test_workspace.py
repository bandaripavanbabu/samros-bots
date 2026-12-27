"""Local checks using an isolated temporary database. No credentials or model required."""
from contextlib import closing
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch,MagicMock
from io import BytesIO
import bridge
import serve


class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        directory=tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        stub=patch.object(serve,'DB',Path(directory.name)/'test.db')
        stub.start()
        self.addCleanup(stub.stop)
        with closing(serve.db()) as c:
            c.execute('create table jobs(id text primary key,created real,role text,brief text,source text,external text,guide text,chat integer,state text,result text,unique(source,external))')

    def test_chat_scope(self):
        for role,brief,chat in [('sam','unrelated',2),('sam','travel',2),('rhea','edit',2)]:
            serve.submit(role,brief,chat=chat)
        with closing(serve.db()) as c:
            c.execute("update jobs set state='done',result='ok'")
        for mode in (1,2,0):
            model=MagicMock()
            model.getresponse.return_value=BytesIO(json.dumps({'message':{'content':'{"deliverable":["ok"]}'}}).encode())
            with patch.object(serve,'HTTPConnection',return_value=model):
                result=serve.generate(dict(brief='next',role='sam',source='web',created=1e11,chat=mode))
            self.assertEqual(result,'ok')
            messages=json.loads(model.request.call_args.args[2])['messages']
            self.assertEqual([m['content'] for m in messages[1:]],['travel','ok','next'] if mode==1 else ['next'])

    def test_bridges(self):
        for channel in ('telegram','whatsapp','discord'):
            self.assertFalse(bridge.accept(channel,'2','1','a','hello'))
            jid=bridge.accept(channel,'1','1','a','echo caption')
            self.assertTrue(jid)
            self.assertFalse(bridge.accept(channel,'1','1','a','echo caption'))
            with closing(serve.db()) as c:
                row=c.execute('select * from jobs where id=?',(jid,)).fetchone()
                self.assertEqual(row['role'],'echo')
                self.assertEqual(row['chat'],0)


if __name__ == '__main__':
    unittest.main()
