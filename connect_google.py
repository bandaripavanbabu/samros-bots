"""Explicit one-account, one-scope consent. Never store provider grants in the workspace database."""
import argparse
import keyring
from google_auth_oauthlib.flow import InstalledAppFlow

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    p.add_argument('config',help='Google Desktop OAuth client configuration outside the project')
    p.add_argument('scope',choices=['gmail.metadata','drive.metadata.readonly','calendar.events.owned','youtube.upload'])
    args=p.parse_args()
    flow=InstalledAppFlow.from_client_secrets_file(args.config,['https://www.googleapis.com/auth/'+args.scope],autogenerate_code_verifier=True)
    grant=flow.run_local_server(host='127.0.0.1',port=0,access_type='offline',prompt='consent',authorization_prompt_message=None)
    keyring.set_password('si.samros.studio',args.label+'-'+args.scope,grant.to_json())
