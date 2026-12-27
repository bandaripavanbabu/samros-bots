"""Read-only bundled MCP example for the SAMROS media directory."""
try:
    from mcp.server.mcpserver import MCPServer as FastMCP
except ImportError:
    from mcp.server.fastmcp import FastMCP
from control import files
server=FastMCP('samros-library')

@server.tool()
def list_media() -> list[dict]:
    """List local media names and sizes. No file contents are transmitted."""
    return files()

if __name__=='__main__':
    server.run(transport='stdio')
