# WireMock MCP Server

An MCP (Model Context Protocol) server that generates WireMock stub configurations in both Java and JSON formats based on the official WireMock documentation.

## Features

- **Generate WireMock stubs** in Java or JSON format
- **Deploy stubs to WireMock** - Automatically apply generated stubs to a running WireMock instance
- **Parse WireMock documentation** to extract examples and patterns
- **Multiple stub types supported**:
  - Basic stubs with exact URL matching
  - Pattern-based stubs with regex URL matching
  - JSON response stubs with proper Content-Type
  - Delayed response stubs for simulating latency
- **Documentation explorer** to view examples from official WireMock docs
- **Stub management** - List, delete, and manage deployed stubs

## Prerequisites

- Node.js 18.20.0 or higher
- npm 10.5.0 or higher

**Note:** WireMock documentation is now bundled with the server - no external documentation files needed!

## Installation

1. Verify you have the required Node.js and npm versions:

```bash
node --version  # Should be >= 18.20.0
npm --version   # Should be >= 10.5.0
```

If you use `nvm`, you can use the included `.nvmrc` file:

```bash
nvm use
```

**Note:** To enforce strict engine version checking during `npm install`, you can enable it globally:

```bash
npm config set engine-strict true
```

2. Install dependencies:

```bash
cd wiremock-mcp-server
npm install
```

3. Build the TypeScript code:

```bash
npm run build
```

## Configuration

### WireMock Deployment (Optional)

To enable automatic deployment of generated stubs to a WireMock instance, set the following environment variables:

```bash
export WIREMOCK_URL=http://localhost:8080           # Default URL if not set
export WIREMOCK_AUTH_TYPE=none                      # 'none' or 'basic' (default: 'none')
export WIREMOCK_USERNAME=admin                      # If auth_type=basic
export WIREMOCK_PASSWORD=admin                      # If auth_type=basic
```

**Note:** WireMock deployment is optional. The server works fine without these variables set. When not configured, deployment tools will show a helpful error message.

## Running the Server

### Standalone

```bash
npm start
```

### With Claude Desktop

Add to your Claude Desktop configuration (`~/.config/claude/claude_desktop_config.json`):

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

**Optional:** Enable WireMock deployment:

```json
{
  "mcpServers": {
    "wiremock": {
      "command": "node",
      "args": ["/absolute/path/to/wiremock-mcp-server/dist/index.js"],
      "env": {
        "WIREMOCK_URL": "http://localhost:8080",
        "WIREMOCK_AUTH_TYPE": "none"
      }
    }
  }
}
```

**Optional:** With authentication:

```json
{
  "mcpServers": {
    "wiremock": {
      "command": "node",
      "args": ["/absolute/path/to/wiremock-mcp-server/dist/index.js"],
      "env": {
        "WIREMOCK_URL": "http://localhost:8080",
        "WIREMOCK_AUTH_TYPE": "basic",
        "WIREMOCK_USERNAME": "admin",
        "WIREMOCK_PASSWORD": "admin"
      }
    }
  }
}
```

## Need More Help?

- [SETUP.md](SETUP.md) - Detailed setup guide.
- [CONFIGURATION.md](CONFIGURATION.md) - All config options.
- [QUICK-START.md](QUICK-START.md) - Quick Stater guide.
- [QUICK-REFERENCE.md](QUICK-REFERENCE.md) - Quick Reference guide.
- [PROJECT-SUMMARY.md](PROJECT-SUMMARY.md) - Project Summary guide.
- [TEST-EXAMPLES](test-examples.md) - List of examples.

## Available Tools

### 1. `generate_basic_stub`

Generate a basic WireMock stub with method, URL, status, and optional response body/headers.

**Parameters:**
- `method` (required): HTTP method (GET, POST, PUT, DELETE, etc.)
- `url` (required): Exact URL path to match
- `status` (required): HTTP response status code
- `responseBody` (optional): Response body content
- `responseHeaders` (optional): Response headers as key-value pairs
- `requestHeaders` (optional): Request headers to match
- `priority` (optional): Stub priority (lower = higher priority)
- `format` (optional): Output format - `java`, `json`, or `both` (default: `both`)

**Example:**
```
Generate a basic stub for GET /api/users returning 200 with JSON response
```

### 2. `generate_pattern_stub`

Generate a stub with URL pattern matching using regex.

**Parameters:**
- `method` (required): HTTP method
- `urlPattern` (required): URL regex pattern
- `status` (required): HTTP response status code
- `responseBody` (optional): Response body content
- `format` (optional): Output format

**Example:**
```
Generate a pattern stub matching /api/users/.* with status 200
```

### 3. `generate_json_response_stub`

Generate a stub that returns a JSON response with proper Content-Type header.

**Parameters:**
- `method` (required): HTTP method
- `url` (required): Exact URL path
- `status` (required): HTTP response status code
- `jsonResponse` (required): JSON object to return
- `format` (optional): Output format

**Example:**
```
Generate a JSON response stub for GET /api/user/123 returning {"id": 123, "name": "John"}
```

### 4. `generate_delayed_stub`

Generate a stub with fixed delay to simulate network latency.

**Parameters:**
- `method` (required): HTTP method
- `url` (required): Exact URL path
- `status` (required): HTTP response status code
- `delayMs` (required): Delay in milliseconds
- `responseBody` (optional): Response body content
- `format` (optional): Output format

**Example:**
```
Generate a delayed stub for GET /api/slow with 2000ms delay
```

### 5. `get_wiremock_examples`

Get example code from WireMock documentation for a specific section.

**Parameters:**
- `section` (required): Section name or topic (e.g., "Basic stubbing", "Stub priority")
- `language` (optional): Preferred language - `java`, `json`, or `both` (default: `both`)

**Example:**
```
Show me examples for "Request matching" from the documentation
```

### 6. `list_wiremock_sections`

List all available sections from the WireMock documentation.

**Example:**
```
List all available WireMock documentation sections
```

## Deployment Tools (Optional)

These tools allow you to deploy generated stubs directly to a running WireMock instance. Requires `WIREMOCK_URL` environment variable to be configured.

### 7. `deploy_stub_to_wiremock`

Deploy a stub JSON to a running WireMock instance.

**Parameters:**
- `stubJson` (required): JSON string of the stub mapping to deploy
- `name` (optional): Human-readable name for the stub

**Example:**
```
Deploy this stub to WireMock: {"request": {"method": "GET", "url": "/api/test"}, "response": {"status": 200}}
```

### 8. `list_wiremock_stubs`

List all stub mappings currently deployed on the WireMock instance.

**Example:**
```
Show me all stubs deployed on WireMock
```

### 9. `delete_stub_from_wiremock`

Delete a specific stub mapping from WireMock by UUID.

**Parameters:**
- `stubId` (required): UUID of the stub to delete

**Example:**
```
Delete stub 12345678-1234-1234-1234-123456789abc from WireMock
```

### 10. `delete_all_wiremock_stubs`

Delete all stub mappings from WireMock instance.

**Example:**
```
Delete all stubs from WireMock
```

### 11. `check_wiremock_connection`

Test connection to WireMock instance and display status.

**Example:**
```
Check if I can connect to WireMock
```

## Deployment Workflows

### Workflow 1: Generate and Deploy

```
User: Generate and deploy a stub for GET /api/users returning 200 with JSON response
Claude: Calls generate_basic_stub to create stub
Claude: Calls deploy_stub_to_wiremock to deploy to WireMock
Result: Shows generated JSON and deployment confirmation with UUID
```

### Workflow 2: Deploy Existing Stub

```
User: Deploy this stub JSON to WireMock: {JSON}
Claude: Calls deploy_stub_to_wiremock with the JSON
Result: Shows deployment confirmation with UUID
```

### Workflow 3: Manage Deployed Stubs

```
User: Show me all stubs on WireMock
Claude: Calls list_wiremock_stubs
Result: Lists all deployed stubs with UUIDs and details

User: Delete stub <UUID>
Claude: Calls delete_stub_from_wiremock
Result: Confirms deletion
```

