import json
from unittest.mock import patch
from test_desk import Desk as _Base
import studio,control,os
class StudioChecks(_Base):
    def check_reply_mode(self, **kwargs):
        room=self.call('room',name='Panel',crew=['sam','pax'])['id']
        self.call('message',room=room,brief='Compare the two hooks',**kwargs)
        control.tick(self.c)
        self.c.execute("update jobs set state='done',result='UNIQUE_FIRST_OPINION'")
        control.tick(self.c)
        row=self.c.execute("select * from jobs where role='pax'").fetchone()
        draft=control.enrich(self.c,dict(row))
        self.assertIn('Compare the two hooks',draft['brief'])
        self.assertEqual('UNIQUE_FIRST_OPINION' in draft['brief'], kwargs.get('handoff',False))
        self.c.execute("update jobs set state='done',result='SECOND_OPINION' where role='pax'")
        control.tick(self.c)
        self.call('message',room=room,brief='Summarize the previous round')
        control.tick(self.c)
        later=control.enrich(self.c,dict(self.c.execute("select * from jobs where state='queued'").fetchone()))
        self.assertIn('UNIQUE_FIRST_OPINION',later['brief'])
        self.assertIn('SECOND_OPINION',later['brief'])

    def test_independent_by_default(self):
        self.check_reply_mode()

    def test_explicit_handoff(self):
        self.check_reply_mode(handoff=True)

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

class ModelWorkflows(_Base):
    def test_workflow_carries_model_and_keeps_guides_local(self):
        import flows
        self.call('install',role='sam',name='style',body='private test phrase')
        data=dict(cid=1,brief='Intro',due=1,repeat=1,nodes=[dict(kind='draft',role='sam',task='Short summary',model='codex')])
        key=flows.create(self.c,data,studio_roles(),{'codex':'ChatGPT'})['result']
        control.tick(self.c)
        job=control.enrich(self.c,dict(self.c.execute('select * from jobs').fetchone()))
        self.assertEqual(job['engine'],'codex')
        self.assertNotIn('private test phrase',job['brief'])
        self.c.execute("update jobs set state='done'")
        control.tick(self.c)
        other=self.c.execute("select id from plans where state='scheduled'").fetchone()[0]
        self.assertNotEqual(key,other)
        self.assertEqual(flows.config(self.c,other,0)['task'],'Short summary')
    def test_paused_schedule_allows_chat(self):
        self.call('pause',value=True)
        self.call('message',room='sam',brief='Hello')
        control.tick(self.c)
        self.assertEqual(self.call('thread',room='sam')['messages'][0]['state'],'queued')

def studio_roles():
    import serve
    return serve.ROLES
del _Base
