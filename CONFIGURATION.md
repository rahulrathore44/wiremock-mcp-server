# WireMock MCP Server - Configuration Guide

## Overview

The WireMock MCP Server is configured through Claude's MCP server settings. This guide covers all configuration options and common setups.

## Basic Configuration

### Minimal Setup (Recommended)

The simplest configuration uses bundled documentation (no environment variables needed):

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

**Important:** Replace `/absolute/path/to/` with the actual path to your installation.

### Finding Your Installation Path

```bash
# If you cloned the repo
cd wiremock-mcp-server
pwd
# Use the output + "/dist/index.js" in your config

# Example output: /home/username/projects/wiremock-mcp-server
# Config args: ["/home/username/projects/wiremock-mcp-server/dist/index.js"]
```

## Configuration File Locations

### Claude Desktop

**Linux:**
```
~/.config/claude/claude_desktop_config.json
```

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

### Claude Code CLI

```
~/.claude/settings.json
```

## Advanced Configuration

### WireMock Deployment Configuration

To enable deployment of generated stubs to a running WireMock instance, add environment variables:

```json
{
  "mcpServers": {
    "wiremock": {
      "command": "node",
      "args": ["/absolute/path/to/wiremock-mcp-server/dist/index.js"],
      "env": {
        "WIREMOCK_URL": "http://localhost:8080"
      }
    }
  }
}
```

With basic authentication:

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

## Environment Variables

### WireMock Deployment Configuration

#### WIREMOCK_URL

- **Type:** String (URL)
- **Default:** `http://localhost:8080`
- **Description:** Base URL of the WireMock instance for deployment

**Example:**
```json
{
  "env": {
    "WIREMOCK_URL": "http://localhost:8080"
  }
}
```

**Note:** This variable is optional. If not set, deployment tools will not work but generation tools will continue to work normally.

#### WIREMOCK_AUTH_TYPE

- **Type:** String (`none` or `basic`)
- **Default:** `none`
- **Description:** Authentication type for WireMock instance

**Example:**
```json
{
  "env": {
    "WIREMOCK_AUTH_TYPE": "basic"
  }
}
```

#### WIREMOCK_USERNAME

- **Type:** String
- **Default:** Not set
- **Description:** Username for basic authentication (required if `WIREMOCK_AUTH_TYPE=basic`)

**Example:**
```json
{
  "env": {
    "WIREMOCK_USERNAME": "admin"
  }
}
```

#### WIREMOCK_PASSWORD

- **Type:** String
- **Default:** Not set
- **Description:** Password for basic authentication (required if `WIREMOCK_AUTH_TYPE=basic`)

**Example:**
```json
{
  "env": {
    "WIREMOCK_PASSWORD": "admin"
  }
}
```

### Other Configuration

#### NODE_ENV (Optional)

- **Type:** String
- **Default:** Not set
- **Description:** Can be used for debugging or logging purposes

**Example:**
```json
{
  "env": {
    "NODE_ENV": "development"
  }
}
```