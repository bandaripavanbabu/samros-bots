"""Interactive sign-in helpers. Provider tokens do not enter the web view or jobs DB."""
import os,sys,json,subprocess,re,uuid,urllib.parse,urllib.request
from pathlib import Path
import runtime,sources
ROOT=Path.home()/'.samros'
SERVICE='si.samros.studio'
GOOGLE={'YouTube':'youtube.readonly','Gmail':'gmail.metadata','Google Drive':'drive.metadata.readonly','Google Calendar':'calendar.events.owned'}
def helper(op,d):
    py=runtime.PYTHON if runtime.installed() else sys.executable
    result=subprocess.run([py,'-B',str(Path(__file__).resolve()),op],input=json.dumps(d),text=True,capture_output=True,timeout=280)
    if result.returncode:raise ValueError('Authorization unavailable or cancelled. Check provider credentials and connector dependencies.')
    return json.loads(result.stdout.split('SAMROS_OK:')[-1])
def begin(c,d):
    name=d['service']
    if name=='ChatGPT':
        from providers import CODEX
        status=subprocess.run([CODEX,'login','status'],capture_output=True,timeout=10)
        if status.returncode==0:return {'result':'Already signed in through Codex.'}
        subprocess.run([CODEX,'login'],timeout=240,check=True,capture_output=True)
        return {'result':'Codex sign-in complete'}
    if name in GOOGLE:
        if not (ROOT/'google-client.json').is_file():raise ValueError('Google sign-in needs a registered Desktop OAuth client at ~/.samros/google-client.json. No account was connected.')
        account=helper('google',{'service':name})
    elif name=='Instagram':
        if not (ROOT/'instagram-client.json').is_file():raise ValueError('Instagram sign-in requires a registered Meta app and HTTPS redirect. No Instagram account was connected.')
        account=helper('instagram',{})
    elif name=='Gmail inbox':
        return helper('inbox',{})
    else:raise ValueError('Unsupported service')
    c.execute('begin immediate')
    c.execute('insert or replace into accounts values(?,?,?)',(name,account['id'],account['label']))
    if name in ('Instagram','YouTube'):
        sources.link(c,name,account['id'],account['label'],'authorized')
    c.commit()
    return {'result':name+' connected · '+account['label']}
def run(op,d):
    import keyring
    if op=='mailEvents':
        os.environ['SAMROS_ACCOUNT']='studio'
        import creator_tools
        mail=creator_tools.google('gmail','v1','gmail.metadata').users().messages()
        rows=mail.list(userId='me',labelIds=['INBOX'],maxResults=10).execute().get('messages',[])
        events={}
        for item in rows:
            headers=mail.get(userId='me',id=item['id'],format='metadata',metadataHeaders=['Subject','From']).execute()['payload']['headers']
            events[item['id']]=' · '.join(h['value'] for h in headers)
        return dict(events=events)
    if op=='inbox':
        os.environ['SAMROS_ACCOUNT']='studio'
        import creator_tools
        return {'mail':creator_tools.inbox_subjects()}
    if op=='google':
        from google_auth_oauthlib.flow import InstalledAppFlow
        name=d['service']
        scope=GOOGLE[name]
        flow=InstalledAppFlow.from_client_secrets_file(str(ROOT/'google-client.json'),['https://www.googleapis.com/auth/'+scope],autogenerate_code_verifier=True)
        grant=flow.run_local_server(host='127.0.0.1',port=0,access_type='offline',prompt='select_account consent',authorization_prompt_message=None,timeout_seconds=200)
        uid,label='studio','Studio'
        if name=='YouTube':
            from googleapiclient.discovery import build
            data=build('youtube','v3',credentials=grant,cache_discovery=False).channels().list(part='snippet',mine=True).execute()['items'][0]
            uid,label=data['id'],data['snippet']['title']
        keyring.set_password(SERVICE,uid+'-'+scope,grant.to_json())
        return {'id':uid,'label':label}
    if op=='readInstagram':
        return json.loads(keyring.get_password(SERVICE,'instagram-'+d['id']))
    if op=='instagram':
        import secrets,webbrowser,time
        from http.server import BaseHTTPRequestHandler,HTTPServer
        cfg=json.loads((ROOT/'instagram-client.json').read_text())
        if not cfg['redirect'].startswith('https://') or not re.fullmatch(r'v\d+\.\d+',cfg['version']):raise ValueError()
        state=secrets.token_urlsafe(36)
        codes=[]
        class Callback(BaseHTTPRequestHandler):
            def log_message(self,*args):pass
            def do_GET(self):
                q=urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
                if q.get('state')!=[state] or not q.get('code'):return self.send_error(400)
                codes.append(q['code'][0])
                self.send_response(200);self.send_header('Cache-Control','no-store');self.end_headers()
                self.wfile.write(b'Return to SAMROS to check the connection.')
        with HTTPServer(('127.0.0.1',43631),Callback) as http:
            http.timeout=2
            common=dict(client_id=cfg['id'],redirect_uri=cfg['redirect'])
            webbrowser.open('https://www.instagram.com/oauth/authorize?'+urllib.parse.urlencode(dict(**common,response_type='code',scope='instagram_business_basic,instagram_business_manage_insights',state=state,force_reauth='true')))
            end=time.monotonic()+190
            while not codes and time.monotonic()<end:http.handle_request()
        form=dict(**common,client_secret=cfg['secret'],grant_type='authorization_code',code=codes[0])
        with urllib.request.urlopen('https://api.instagram.com/oauth/access_token',urllib.parse.urlencode(form).encode(),timeout=16) as r:token=json.load(r)['access_token']
        req=urllib.request.Request('https://graph.instagram.com/'+cfg['version']+'/me?fields=user_id,username',headers={'Authorization':'Bearer '+token})
        with urllib.request.urlopen(req,timeout=16) as r:profile=json.load(r)
        uid=str(profile['user_id'])
        keyring.set_password(SERVICE,'instagram-'+uid,json.dumps(dict(token=token,version=cfg['version'])))
        return {'id':uid,'label':'@'+profile['username']}
if __name__=='__main__':print('SAMROS_OK:'+json.dumps(run(sys.argv[1],json.load(sys.stdin))))
