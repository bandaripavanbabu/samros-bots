"""Only server tools and executable paths explicitly configured by the device owner can run."""
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path
import runtime

BASE=Path(__file__).resolve().parent
CONFIG=Path.home()/'.samros'/'connectors.json'

def call(d):
    if d['op']=='bundled':
        role=d.get('role')
        if role:
            roles=json.loads((BASE/'kit/roles.json').read_text())
            if role not in roles:
                raise ValueError('Unknown agent')
            folder=BASE/'kit/agents'/role
            guides=sorted((folder/'references').glob('*.md'))
            return {'entries':[{'name':'samros-'+role,'body':(folder/'skills'/('samros-'+role)/'SKILL.md').read_text()}]+
                    [{'name':f.stem,'body':f.read_text()[:30000]} for f in guides]}
        return {'entries':[{'name':f.parent.name,'body':f.read_text()[:30000]}
                 for f in sorted((BASE/'kit').glob('**/skills/samros-*/SKILL.md'))]}
    if d['op']=='catalog':
        with urllib.request.urlopen('https://bandaripavanbabu.github.io/samros-bots/bots/catalog.json',timeout=15) as response:
            catalog=json.loads(response.read(900000))
        return {'entries':[{'name':e['name'][:100],'body':e['body'][:30000]} for e in catalog[:150]]}
    if not CONFIG.exists():
        return {'tools':[]} if d['op']=='mcp' else {'error':'No connector configured'}
    exe=runtime.PYTHON if runtime.installed() else sys.executable
    result=subprocess.run([exe,BASE/'mcp_runner.py'],input=json.dumps(d),text=True,capture_output=True,timeout=150,check=True)
    return json.loads(result.stdout)
