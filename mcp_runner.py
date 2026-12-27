"""Run allowlisted MCP tools with the official Python SDK in a separate process."""
import asyncio
import json
import os
import sys
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    d=json.load(sys.stdin)
    config=json.loads((Path.home()/'.samros'/'connectors.json').read_text())
    tools=[]
    for name,spec in config.items():
        if d['op']=='call' and name!=d.get('server'):
            continue
        if not Path(spec['command']).is_absolute():
            raise ValueError('Use an absolute path')
        server=StdioServerParameters(command=spec['command'],args=spec.get('args',[]),
                env={k:os.environ[k] for k in spec.get('env_keys',[]) if k in os.environ})
        async with stdio_client(server) as streams,ClientSession(*streams) as session:
            await session.initialize()
            allowed=[t for t in (await session.list_tools()).tools if t.name in spec['allow']]
            if d['op']=='call':
                if d['name'] not in [t.name for t in allowed]:
                    raise ValueError('Tool not approved')
                r=await session.call_tool(d['name'],d['args'])
                return {'result':'\n'.join(getattr(t,'text','') for t in r.content)[:30000] or 'Completed. No text returned.'}
            tools.extend(dict(server=name,name=t.name,description=t.description,schema=getattr(t,'input_schema',None) or getattr(t,'inputSchema',{})) for t in allowed)
    return {'tools':tools} if d['op']=='mcp' else {'error':'No matching connector'}

if __name__=='__main__':
    print(json.dumps(asyncio.run(main())))
