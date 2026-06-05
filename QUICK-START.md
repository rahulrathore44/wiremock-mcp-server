# WireMock MCP Server - Quick Start

Get up and running in 5 minutes!

## 1. Install Dependencies

```bash
cd wiremock-mcp-server
npm install
```

## 2. Build

```bash
npm run build
```

## 3. Configure Claude

Add to your Claude configuration file:

### Claude Desktop
Edit `~/.config/claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "wiremock": {
      "command": "node",
      "args": ["/absolute/path/to/wiremock-mcp-server/dist/index.js"]
    }
  }
}
```

### Claude Code CLI
Edit `~/.claude/settings.json` (same format as above)

**Replace `/absolute/path/to/`** with your actual installation path!

## 4. Restart Claude

Completely restart Claude Desktop or Claude Code CLI.

## 5. Test It!

In Claude, try:

```
List all available WireMock documentation sections
```

or

```
Generate a basic stub for GET /api/hello returning status 200
```

## That's It!

No external documentation needed - everything is bundled!

---

## Tools Available

1. **generate_basic_stub** - Basic HTTP stubs
2. **generate_pattern_stub** - URL pattern matching
3. **generate_json_response_stub** - JSON responses
4. **generate_delayed_stub** - Stubs with latency
5. **get_wiremock_examples** - Documentation examples
6. **list_wiremock_sections** - Available sections

## Common Issues

**"Cannot find module"**
- Run `npm install` in the project directory

**"node: command not found"**
- Install Node.js 18.20.0 or higher

**Server not appearing**
- Check JSON syntax in config file
- Use absolute paths (not relative)
- Restart Claude completely

## Version Requirements

- Node.js: >= 18.20.0
- npm: >= 10.5.0

Check versions: `node --version && npm --version`
