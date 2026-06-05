# WireMock MCP Server - Setup Guide

## Quick Start

### 1. Prerequisites

Ensure you have:
- Node.js 18.20.0 or higher
- npm 10.5.0 or higher

**Note:** WireMock documentation is now bundled - no external files needed!

### 2. Installation

```bash
cd /absolute/path/to/wiremock-mcp-server
npm install
npm run build
```

### 3. Verify Installation

Test that the server starts and parses documentation:

```bash
timeout 2 npm start 2>&1 || true
```

You should see output like:
```
Extracted X examples from .../docs/stubbing.html
Built X tools from documentation
Extracted X examples from .../docs/request-matching.html
Built X tools from documentation
WireMock documentation parsed successfully
WireMock MCP Server running on stdio
```

### 4. Configure Claude Desktop

#### Option A: Using Claude Desktop App

Add to your Claude Desktop configuration file (usually `~/.config/claude/claude_desktop_config.json` on Linux or `~/Library/Application Support/Claude/claude_desktop_config.json` on Mac):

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

**Note:** Replace `/absolute/path/to/` with your actual installation path.

#### Option B: Using Claude Code CLI

Add to your Claude Code settings file (`~/.claude/settings.json`):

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

**Note:** Replace `/absolute/path/to/` with your actual installation path.

### 5. Restart Claude

After adding the configuration, restart Claude Desktop or Claude Code CLI to load the MCP server.

### 6. Verify It's Working

In Claude, try asking:

```
List all available WireMock documentation sections
```

or

```
Generate a basic WireMock stub for GET /api/test returning status 200
```

You should see formatted responses with both Java and JSON code.

## Updating Bundled Documentation

The WireMock documentation is bundled in the `docs/` directory. To update it:

1. Visit https://wiremock.org/docs/stubbing/
2. Save the page as `stubbing.html`
3. Visit https://wiremock.org/docs/request-matching/
4. Save the page as `request-matching.html`
5. Replace the files in the `docs/` directory
6. Rebuild: `npm run build`

## Development

### Making Changes

1. Edit TypeScript files in `src/`
2. Rebuild: `npm run build`
3. Restart the MCP server (restart Claude)

### Adding New Tools

To add new stub generation tools:

1. Add the generation method to `src/stubGenerator.ts`
2. Add the tool definition to `src/index.ts` in the `ListToolsRequestSchema` handler
3. Add the tool handler in the `CallToolRequestSchema` handler
4. Rebuild and test

### Project Structure

```
wiremock-mcp-server/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── documentParser.ts     # HTML documentation parser
│   └── stubGenerator.ts      # Stub generation logic
├── dist/                     # Compiled JavaScript (generated)
├── docs/                     # Bundled WireMock documentation
│   ├── stubbing.html
│   ├── request-matching.html
│   └── README.md
├── test/                     # Test files
├── package.json
├── tsconfig.json
├── README.md
├── SETUP.md                  # This file
├── COMPATIBILITY.md          # Version compatibility guide
└── test-examples.md          # Example prompts
```
