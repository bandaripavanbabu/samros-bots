"""Optional local MCP tools for a single authorized account. One instance per account."""
from pathlib import Path
import os
import re
import json
import urllib.request
from urllib.parse import urlencode
from datetime import datetime
from control import file
try:
    from mcp.server.mcpserver import MCPServer
except ImportError:
    from mcp.server.fastmcp import FastMCP as MCPServer

server=MCPServer('creator-tools')
def google(service, version, scope):
    from googleapiclient.discovery import build
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    import keyring
    account=os.environ['SAMROS_ACCOUNT']
    key=account+'-'+scope
    value=keyring.get_password('si.samros.studio',key)
    scopes=['https://www.googleapis.com/auth/'+scope]
    if not value:
        raise ValueError('Authorize this account with connect_google.py first')
    creds=Credentials.from_authorized_user_info(json.loads(value),scopes)
    if not creds.valid:
        creds.refresh(Request())
        keyring.set_password('si.samros.studio',key,creds.to_json())
    return build(service,version,credentials=creds,cache_discovery=False)

@server.tool()
def inbox_subjects() -> list[dict]:
    """Read headers for up to 10 inbox messages, without reading the bodies."""
    messages=google('gmail','v1','gmail.metadata').users().messages()
    rows=messages.list(userId='me',labelIds=['INBOX'],maxResults=10).execute()
    return [{h['name']:h['value'] for h in messages.get(userId='me',id=m['id'],format='metadata',
            metadataHeaders=['Subject','From','Date']).execute()['payload']['headers']} for m in rows.get('messages',[])]

@server.tool()
def drive_files() -> list[dict]:
    """List up to 25 authorized Drive files."""
    return google('drive','v3','drive.metadata.readonly').files().list(pageSize=25,fields='files(id,name,mimeType)').execute().get('files',[])

@server.tool()
def schedule_event(title:str, start:str, end:str) -> str:
    """Create a primary Google Calendar event with offset-aware ISO timestamps and no invitees."""
    a,b=datetime.fromisoformat(start),datetime.fromisoformat(end)
    if not a.tzinfo or not b.tzinfo or b<=a:
        raise ValueError('Invalid dates')
    event={'summary':title[:200],'start':{'dateTime':a.isoformat()},'end':{'dateTime':b.isoformat()}}
    return google('calendar','v3','calendar.events.owned').events().insert(calendarId='primary',body=event,sendUpdates='none').execute()['htmlLink']

@server.tool()
def youtube_private_upload(filename:str,title:str,description:str) -> str:
    """Upload an authorized MP4 from the local Library as a private YouTube video."""
    from googleapiclient.http import MediaFileUpload
    p=file(filename)
    if p.suffix.lower()!='.mp4' or not title.strip() or len(title)>100:
        raise ValueError('Choose MP4 and a valid title')
    body={'snippet':{'title':title,'description':description},'status':{'privacyStatus':'private'}}
    response=google('youtube','v3','youtube.upload').videos().insert(part='snippet,status',body=body,
        media_body=MediaFileUpload(str(p),chunksize=8388608,mimetype='video/mp4',resumable=True)).execute()
    return response['id']

def meta(target,fields,post=False):
    version=os.environ['IG_GRAPH_VERSION']
    if not re.fullmatch(r'v\d+\.\d+',version) or not re.fullmatch(r'\d+(/media|/media_publish)?',target):
        raise ValueError('Invalid Instagram configuration')
    address='https://graph.instagram.com/'+version+'/'+target
    encoded=urlencode(fields)
    request=urllib.request.Request(address if post else address+'?'+encoded,
             data=encoded.encode() if post else None,headers={'Authorization':'Bearer '+os.environ['IG_TOKEN']})
    with urllib.request.urlopen(request,timeout=35) as r:
        return json.load(r)

@server.tool()
def instagram_prepare_reel(video_url:str,caption:str) -> str:
    """Ask Instagram to ingest an authorized public HTTPS video. This does not publish it."""
    if not video_url.startswith('https://'):
        raise ValueError('Use a public HTTPS video URL')
    return meta(os.environ['IG_USER_ID']+'/media',{'media_type':'REELS','video_url':video_url,'caption':caption},True)['id']

@server.tool()
def instagram_status(container_id:str) -> str:
    """Check whether a reel is finished processing."""
    return meta(container_id,{'fields':'status_code'})['status_code']

@server.tool()
def instagram_publish_reel(container_id:str,confirm_account_id:str) -> str:
    """Publish the specified ready container to the explicitly confirmed professional account."""
    if confirm_account_id!=os.environ['IG_USER_ID'] or instagram_status(container_id)!='FINISHED':
        raise ValueError('Account mismatch or video still processing')
    return meta(confirm_account_id+'/media_publish',{'creation_id':container_id},True)['id']

if __name__=='__main__':
    server.run(transport='stdio')
