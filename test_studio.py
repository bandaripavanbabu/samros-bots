import json
from unittest.mock import patch
from test_desk import Desk as _Base
import studio,control,os
class StudioChecks(_Base):
    def test_rooms(self):
        room=self.call('room',name='Team',crew=['sam','pax'])['id']
        self.call('message',room=room,brief='sample')
        self.call('message',room=room,brief='follow-up')
        control.tick(self.c)
        self.assertEqual(self.call('state')['waiting'],1)
        self.c.execute("update jobs set state='done',result='Sam first'")
        control.tick(self.c)
        self.assertEqual([r['role'] for r in self.call('thread',room=room)['messages']],['sam','pax',None])
        self.assertFalse(self.call('thread',room='sam')['messages'])
        self.assertEqual(len(self.call('state')['alerts']),1)
        self.call('seen',ids=[self.call('state')['alerts'][0]['id']])
        self.assertFalse(self.call('state')['alerts'])
    def test_sync(self):
        self.call('channels',platform='Instagram',names='@studio')
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def read(self):return json.dumps(next(records))
        batch=[dict(username='studio'),dict(data=[dict(id='99',media_type='VIDEO',timestamp='2026-12-27T15:00:00+0000',permalink='https://instagram.com/')]),dict(data=[dict(values=[dict(value=600)])])]
        records=iter(batch+batch)
        with patch.dict(os.environ,dict(SAMROS_IG_2_ID='123',SAMROS_IG_2_TOKEN='dummy',IG_GRAPH_VERSION='v1.0')),patch('urllib.request.urlopen',return_value=Response()):
            for _ in range(2):self.call('syncInstagram',cid=2)
        self.assertEqual([r['views'] for r in self.call('state',cid=2)['videos']],[600])
        self.assertFalse(self.call('state',cid=1)['videos'])
del _Base
