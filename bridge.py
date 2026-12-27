"""Opt-in private chat connectors. Only the configured owner can submit text-only AI jobs."""
import asyncio
import hashlib
import hmac
import json
import os
import sys
import threading
import time
from contextlib import closing
from http.client import HTTPSConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
from serve import ROLES, db, submit


def accept(platform: str, sender: str, expected: str, event: str, text: str) -> str:
    """Reject untrusted senders. Ignore repeated deliveries, including after restart."""
    if not expected or not hmac.compare_digest(str(sender), expected) or not event or not text.strip():
        return ''
    first, _, rest = text.strip().partition(' ')
    role = first.lower().lstrip('/@').rstrip(':')
    if role in ROLES and rest.strip():
        text = rest
    else:
        role = 'sam'
    source = platform+'-'+hashlib.sha256(expected.encode()).hexdigest()[:12]
    return submit(role,text[:5000],source,event,chat=False)


def wait_for(jid: str) -> str:
    """One response per newly accepted message."""
    with closing(db()) as c:
        for _ in range(300):
            row=c.execute('select state,result from jobs where id=?',(jid,)).fetchone()
            if not row:
                return ''
            if row['state'] in ('done','failed'):
                return row['result'][:1850]
            time.sleep(1)
    return 'Still working. Check Task history on your computer.'


def api(host: str, path: str, data: dict, token: str = '') -> dict:
    """No redirects or tokens in error logs."""
    conn = HTTPSConnection(host, timeout=45)
    headers={'Content-Type':'application/json'}
    if token:
        headers['Authorization']='Bearer '+token
    try:
        conn.request('POST',path,json.dumps(data),headers)
        response=conn.getresponse()
        if response.status != 200:
            raise RuntimeError('Messaging service returned '+str(response.status))
        return json.load(response)
    finally:
        conn.close()


def telegram() -> None:
    owner=os.environ['TELEGRAM_USER_ID']
    endpoint='/bot'+os.environ['TELEGRAM_BOT_TOKEN']+'/'
    offset=0
    while True:
        updates=api('api.telegram.org',endpoint+'getUpdates',{'offset':offset,'timeout':25,'allowed_updates':['message']})
        for update in updates['result']:
            offset=update['update_id']+1
            m=update.get('message',{})
            if m.get('chat',{}).get('type')!='private':
                continue
            jid=accept('telegram',str(m['from']['id']),owner,str(update['update_id']),m.get('text',''))
            if jid and (reply:=wait_for(jid)):
                api('api.telegram.org',endpoint+'sendMessage',{'chat_id':owner,'text':reply})


def discord_dm() -> None:
    import discord
    owner=os.environ['DISCORD_USER_ID']
    intents=discord.Intents.none()
    intents.dm_messages=True
    client=discord.Client(intents=intents,allowed_mentions=discord.AllowedMentions.none())

    @client.event
    async def on_message(message):
        if message.author.bot or not isinstance(message.channel,discord.DMChannel):
            return
        jid=accept('discord',str(message.author.id),owner,str(message.id),message.content)
        if jid and (reply:=await asyncio.to_thread(wait_for,jid)):
            await message.channel.send(reply)
    client.run(os.environ['DISCORD_BOT_TOKEN'],log_handler=None)


def whatsapp() -> None:
    owner=os.environ['WA_OWNER']
    secret=os.environ['WA_APP_SECRET'].encode()
    verification=os.environ['WA_VERIFY_TOKEN']
    phone=os.environ['WA_PHONE_ID']
    version=os.environ['WA_GRAPH_VERSION']
    token=os.environ['WA_TOKEN']
    if not all((owner,secret,verification,phone,version,token)):
        raise ValueError('Missing WhatsApp configuration')

    def deliver(jid: str) -> None:
        if reply:=wait_for(jid):
            api('graph.facebook.com',f'/{version}/{phone}/messages',
                {'messaging_product':'whatsapp','to':owner,'type':'text','text':{'body':reply}},token)

    class Hook(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def do_GET(self):
            url=urlsplit(self.path)
            q=parse_qs(url.query)
            if (url.path!='/whatsapp' or q.get('hub.mode')!=['subscribe'] or
                    not hmac.compare_digest(q.get('hub.verify_token',[''])[0],verification)):
                return self.send_error(403)
            self.send_response(200)
            self.send_header('Content-Type','text/plain')
            self.end_headers()
            self.wfile.write(q.get('hub.challenge',[''])[0].encode())

        def do_POST(self):
            if self.path!='/whatsapp':
                return self.send_error(404)
            length=int(self.headers.get('Content-Length',0))
            if not 0 < length <= 500000:
                return self.send_error(413)
            data=self.rfile.read(length)
            signature='sha256='+hmac.new(secret,data,hashlib.sha256).hexdigest()
            if not hmac.compare_digest(signature,self.headers.get('X-Hub-Signature-256','')):
                return self.send_error(403)
            for entry in json.loads(data).get('entry',[]):
                for change in entry.get('changes',[]):
                    value=change.get('value',{})
                    if value.get('metadata',{}).get('phone_number_id')!=phone:
                        continue
                    for m in value.get('messages',[]):
                        if m.get('type')=='text':
                            jid=accept('whatsapp',m['from'],owner,m['id'],m['text']['body'])
                            if jid:
                                threading.Thread(target=deliver,args=(jid,),daemon=True).start()
            self.send_response(200)
            self.end_headers()
    ThreadingHTTPServer(('127.0.0.1',8767),Hook).serve_forever()


if __name__=='__main__':
    try:
        {'telegram':telegram,'discord':discord_dm,'whatsapp':whatsapp}[sys.argv[1]]()
    except Exception as exc:
        sys.exit('Bridge stopped. Check setup and connectivity. '+type(exc).__name__)
