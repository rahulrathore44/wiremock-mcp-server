#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { WireMockDocumentParser } from './documentParser.js';
import { WireMockStubGenerator } from './stubGenerator.js';
import { WireMockClient, WireMockClientError } from './wiremockClient.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdirSync } from 'fs';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Use bundled docs by default, allow override via environment variable
const WIREMOCK_DOC_PATH = process.env.WIREMOCK_DOC_PATH || join(__dirname, '..', 'docs');

class WireMockMCPServer {
  private server: Server;
  private stubGenerator: WireMockStubGenerator;
  private wiremockClient: WireMockClient;
  private parsers: Map<string, WireMockDocumentParser> = new Map();

  constructor() {
    this.server = new Server(
      {
        name: 'wiremock-mcp-server',
        version: '1.2.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.stubGenerator = new WireMockStubGenerator();
    this.wiremockClient = new WireMockClient({
      baseUrl: process.env.WIREMOCK_URL || 'http://localhost:8080',
      authType: (process.env.WIREMOCK_AUTH_TYPE as 'none' | 'basic') || 'none',
      username: process.env.WIREMOCK_USERNAME,
      password: process.env.WIREMOCK_PASSWORD,
    });
    this.setupHandlers();
    this.parseDocuments();
  }

  private parseDocuments(): void {
    try {
      const files = readdirSync(WIREMOCK_DOC_PATH).filter(f => f.endsWith('.html'));

      for (const file of files) {
        const filePath = join(WIREMOCK_DOC_PATH, file);
        const docName = file.replace('.html', '');

        try {
          const parser = new WireMockDocumentParser(filePath);
          parser.parse();
          this.parsers.set(docName, parser);
          console.error(`Parsed: ${docName}`);
        } catch (error) {
          console.error(`Failed to parse ${file}:`, error instanceof Error ? error.message : String(error));
        }
      }

      console.error(`WireMock documentation parsed successfully (${this.parsers.size} files)`);
    } catch (error) {
      console.error('Error reading documentation directory:', error instanceof Error ? error.message : String(error));
    }
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools: Tool[] = [
        {
          name: 'generate_basic_stub',
          description: 'Generate a basic WireMock stub with method, URL, status, and response body. Supports both Java and JSON output.',
          inputSchema: {
            type: 'object',
            properties: {
              method: {
                type: 'string',
                description: 'HTTP method (GET, POST, PUT, DELETE, etc.)',
                enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              },
              url: {
                type: 'string',
                description: 'Exact URL path to match',
              },
              status: {
                type: 'number',
                description: 'HTTP response status code',
                default: 200,
              },
              responseBody: {
                type: 'string',
                description: 'Response body content (optional)',
              },
              responseHeaders: {
                type: 'object',
                description: 'Response headers as key-value pairs (optional)',
              },
              requestHeaders: {
                type: 'object',
                description: 'Request headers to match as key-value pairs (optional)',
              },
              priority: {
                type: 'number',
                description: 'Stub priority (lower number = higher priority) (optional)',
              },
              format: {
                type: 'string',
                description: 'Output format',
                enum: ['java', 'json', 'both'],
                default: 'both',
              },
            },
            required: ['method', 'url', 'status'],
          },
        },
        {
          name: 'generate_pattern_stub',
          description: 'Generate a WireMock stub with URL pattern matching (regex). Useful for matching multiple URLs with a single stub.',
          inputSchema: {
            type: 'object',
            properties: {
              method: {
                type: 'string',
                description: 'HTTP method',
                enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              },
              urlPattern: {
                type: 'string',
                description: 'URL regex pattern to match',
              },
              status: {
                type: 'number',
                description: 'HTTP response status code',
              },
              responseBody: {
                type: 'string',
                description: 'Response body content (optional)',
              },
              format: {
                type: 'string',
                enum: ['java', 'json', 'both'],
                default: 'both',
              },
            },
            required: ['method', 'urlPattern', 'status'],
          },
        },
        {
          name: 'generate_json_response_stub',
          description: 'Generate a WireMock stub that returns a JSON response with proper Content-Type header.',
          inputSchema: {
            type: 'object',
            properties: {
              method: {
                type: 'string',
                description: 'HTTP method',
                enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              },
              url: {
                type: 'string',
                description: 'Exact URL path to match',
              },
              status: {
                type: 'number',
                description: 'HTTP response status code',
              },
              jsonResponse: {
                type: 'object',
                description: 'JSON object to return as response',
              },
              format: {
                type: 'string',
                enum: ['java', 'json', 'both'],
                default: 'both',
              },
            },
            required: ['method', 'url', 'status', 'jsonResponse'],
          },
        },
        {
          name: 'generate_delayed_stub',
          description: 'Generate a WireMock stub with a fixed delay to simulate slow responses or network latency.',
          inputSchema: {
            type: 'object',
            properties: {
              method: {
                type: 'string',
                description: 'HTTP method',
                enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              },
              url: {
                type: 'string',
                description: 'Exact URL path to match',
              },
              status: {
                type: 'number',
                description: 'HTTP response status code',
              },
              delayMs: {
                type: 'number',
                description: 'Delay in milliseconds before responding',
              },
              responseBody: {
                type: 'string',
                description: 'Response body content (optional)',
              },
              format: {
                type: 'string',
                enum: ['java', 'json', 'both'],
                default: 'both',
              },
            },
            required: ['method', 'url', 'status', 'delayMs'],
          },
        },
        {
          name: 'get_wiremock_examples',
          description: 'Get example code from the WireMock documentation for a specific section or topic.',
          inputSchema: {
            type: 'object',
            properties: {
              section: {
                type: 'string',
                description: 'Section name or topic (e.g., "Basic stubbing", "Stub priority", "Request matching")',
              },
              language: {
                type: 'string',
                description: 'Preferred language for examples',
                enum: ['java', 'json', 'both'],
                default: 'both',
              },
            },
            required: ['section'],
          },
        },
        {
          name: 'list_wiremock_sections',
          description: 'List all available sections from the WireMock documentation that can be used with get_wiremock_examples.',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'deploy_stub_to_wiremock',
          description: 'Deploy a stub JSON to a running WireMock instance via Admin API. Requires WIREMOCK_URL environment variable to be set.',
          inputSchema: {
            type: 'object',
            properties: {
              stubJson: {
                type: 'string',
                description: 'JSON string of the stub mapping to deploy',
              },
              name: {
                type: 'string',
                description: 'Optional human-readable name for the stub',
              },
            },
            required: ['stubJson'],
          },
        },
        {
          name: 'list_wiremock_stubs',
          description: 'List all stub mappings currently deployed on the WireMock instance.',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'delete_stub_from_wiremock',
          description: 'Delete a specific stub mapping from WireMock by UUID.',
          inputSchema: {
            type: 'object',
            properties: {
              stubId: {
                type: 'string',
                description: 'UUID of the stub mapping to delete',
              },
            },
            required: ['stubId'],
          },
        },
        {
          name: 'delete_all_wiremock_stubs',
          description: 'Delete all stub mappings from WireMock instance. Use with caution!',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'check_wiremock_connection',
          description: 'Test connection to WireMock instance and display status.',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
      ];

      return { tools };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'generate_basic_stub':
            return this.handleGenerateBasicStub(args);

          case 'generate_pattern_stub':
            return this.handleGeneratePatternStub(args);

          case 'generate_json_response_stub':
            return this.handleGenerateJSONResponseStub(args);

          case 'generate_delayed_stub':
            return this.handleGenerateDelayedStub(args);

          case 'get_wiremock_examples':
            return this.handleGetExamples(args);

          case 'list_wiremock_sections':
            return this.handleListSections();

          case 'deploy_stub_to_wiremock':
            return this.handleDeployStub(args);

          case 'list_wiremock_stubs':
            return this.handleListWireMockStubs();

          case 'delete_stub_from_wiremock':
            return this.handleDeleteStub(args);

          case 'delete_all_wiremock_stubs':
            return this.handleDeleteAllStubs();

          case 'check_wiremock_connection':
            return this.handleCheckConnection();

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${errorMessage}`,
            },
          ],
        };
      }
    });
  }

  private handleGenerateBasicStub(args: any) {
    const format = args.format || 'both';
    const results: string[] = [];

    if (format === 'json' || format === 'both') {
      const json = this.stubGenerator.generateJSON(args);
      results.push('### JSON Configuration\n\n```json\n' + json + '\n```');
    }

    if (format === 'java' || format === 'both') {
      const java = this.stubGenerator.generateJava(args);
      results.push('### Java Code\n\n```java\n' + java + '\n```');
    }

    return {
      content: [
        {
          type: 'text',
          text: results.join('\n\n'),
        },
      ],
    };
  }

  private handleGeneratePatternStub(args: any) {
    const format = args.format || 'both';
    const results: string[] = [];

    if (format === 'json' || format === 'both') {
      const json = this.stubGenerator.generatePatternStubJSON(args);
      results.push('### JSON Configuration\n\n```json\n' + json + '\n```');
    }

    if (format === 'java' || format === 'both') {
      const java = this.stubGenerator.generatePatternStubJava(args);
      results.push('### Java Code\n\n```java\n' + java + '\n```');
    }

    return {
      content: [
        {
          type: 'text',
          text: results.join('\n\n'),
        },
      ],
    };
  }

  private handleGenerateJSONResponseStub(args: any) {
    const format = args.format || 'both';
    const results: string[] = [];

    if (format === 'json' || format === 'both') {
      const json = this.stubGenerator.generateJSONResponseStubJSON(args);
      results.push('### JSON Configuration\n\n```json\n' + json + '\n```');
    }

    if (format === 'java' || format === 'both') {
      const java = this.stubGenerator.generateJSONResponseStubJava(args);
      results.push('### Java Code\n\n```java\n' + java + '\n```');
    }

    return {
      content: [
        {
          type: 'text',
          text: results.join('\n\n'),
        },
      ],
    };
  }

  private handleGenerateDelayedStub(args: any) {
    const format = args.format || 'both';
    const results: string[] = [];

    if (format === 'json' || format === 'both') {
      const json = this.stubGenerator.generateDelayedStubJSON(args);
      results.push('### JSON Configuration\n\n```json\n' + json + '\n```');
    }

    if (format === 'java' || format === 'both') {
      const java = this.stubGenerator.generateDelayedStubJava(args);
      results.push('### Java Code\n\n```java\n' + java + '\n```');
    }

    return {
      content: [
        {
          type: 'text',
          text: results.join('\n\n'),
        },
      ],
    };
  }

  private handleGetExamples(args: any) {
    const section = args.section.toLowerCase();
    const language = args.language || 'both';
    const results: string[] = [];

    for (const parser of this.parsers.values()) {
      const examples = parser.getExamples();
      const matching = examples.filter(ex =>
        ex.section.toLowerCase().includes(section)
      );

      for (const example of matching) {
        if (language === 'both' || language === example.language) {
          results.push(`### ${example.section} (${example.language.toUpperCase()})\n\n\`\`\`${example.language}\n${example.code}\n\`\`\``);
        }
      }
    }

    if (results.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No examples found for section: ${args.section}. Use list_wiremock_sections to see available sections.`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: results.join('\n\n'),
        },
      ],
    };
  }

  private handleListSections() {
    const sections = new Set<string>();

    for (const parser of this.parsers.values()) {
      const examples = parser.getExamples();
      examples.forEach(ex => sections.add(ex.section));
    }

    const sectionList = Array.from(sections).sort();

    return {
      content: [
        {
          type: 'text',
          text: '### Available WireMock Documentation Sections\n\n' +
                sectionList.map(s => `- ${s}`).join('\n'),
        },
      ],
    };
  }

  private async handleDeployStub(args: any) {
    try {
      const stubJson = args.stubJson;
      const name = args.name;

      let stub;
      try {
        stub = JSON.parse(stubJson);
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ Invalid JSON format\n\nError: ${error instanceof Error ? error.message : String(error)}\n\nMake sure the stub is valid JSON.`,
            },
          ],
        };
      }

      if (name) {
        stub.name = name;
      }

      const response = await this.wiremockClient.createStubMapping(stub);

      return {
        content: [
          {
            type: 'text',
            text: `✅ Stub deployed successfully to WireMock!\n\nUUID: ${response.uuid}\n${
              name ? `Name: ${name}\n` : ''
            }Endpoint: ${stub.request.method || 'ANY'} ${stub.request.url || stub.request.urlPath || stub.request.urlPattern}\nStatus: ${stub.response.status}\n\nTo update: Use delete_stub_from_wiremock and redeploy\nTo delete: Use delete_stub_from_wiremock with this UUID`,
          },
        ],
      };
    } catch (error) {
      if (error instanceof WireMockClientError) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ Failed to deploy stub to WireMock\n\nError: ${error.message}\n\nTroubleshooting:\n1. Check if WireMock is running\n2. Verify WIREMOCK_URL is set correctly\n3. If using auth, check WIREMOCK_USERNAME and WIREMOCK_PASSWORD\n4. Use check_wiremock_connection tool to test connectivity`,
            },
          ],
        };
      }
      throw error;
    }
  }

  private async handleListWireMockStubs() {
    try {
      const stubs = await this.wiremockClient.getAllStubMappings();

      if (stubs.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: '📋 No stubs deployed on WireMock',
            },
          ],
        };
      }

      const stubList = stubs.map((stub, i) => {
        const method = stub.request.method || 'ANY';
        const url = stub.request.url || stub.request.urlPath || stub.request.urlPattern || '*';
        const status = stub.response.status || '?';
        const name = stub.name ? `${stub.name}` : '';

        return `${i + 1}. UUID: ${stub.uuid}\n   ${name ? `Name: ${name}\n   ` : ''}Request: ${method} ${url}\n   Response: ${status}`;
      }).join('\n\n');

      return {
        content: [
          {
            type: 'text',
            text: `📋 Active Stubs on WireMock (${stubs.length} total)\n\n${stubList}`,
          },
        ],
      };
    } catch (error) {
      if (error instanceof WireMockClientError) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ Failed to list stubs\n\nError: ${error.message}\n\nTroubleshooting:\n1. Check if WireMock is running\n2. Verify WIREMOCK_URL is set correctly\n3. Use check_wiremock_connection tool to test connectivity`,
            },
          ],
        };
      }
      throw error;
    }
  }

  private async handleDeleteStub(args: any) {
    try {
      const stubId = args.stubId;

      if (!stubId) {
        return {
          content: [
            {
              type: 'text',
              text: '❌ Stub UUID is required',
            },
          ],
        };
      }

      await this.wiremockClient.deleteStubMapping(stubId);

      return {
        content: [
          {
            type: 'text',
            text: `✅ Stub ${stubId} deleted successfully from WireMock`,
          },
        ],
      };
    } catch (error) {
      if (error instanceof WireMockClientError) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ Failed to delete stub\n\nError: ${error.message}`,
            },
          ],
        };
      }
      throw error;
    }
  }

  private async handleDeleteAllStubs() {
    try {
      await this.wiremockClient.deleteAllStubMappings();

      return {
        content: [
          {
            type: 'text',
            text: '✅ All stubs deleted from WireMock',
          },
        ],
      };
    } catch (error) {
      if (error instanceof WireMockClientError) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ Failed to delete all stubs\n\nError: ${error.message}`,
            },
          ],
        };
      }
      throw error;
    }
  }

  private async handleCheckConnection() {
    try {
      const isHealthy = await this.wiremockClient.healthCheck();

      if (isHealthy) {
        const baseUrl = process.env.WIREMOCK_URL || 'http://localhost:8080';
        return {
          content: [
            {
              type: 'text',
              text: `✅ Connected to WireMock successfully!\n\nURL: ${baseUrl}\nStatus: Running`,
            },
          ],
        };
      } else {
        throw new WireMockClientError('Health check failed');
      }
    } catch (error) {
      const baseUrl = process.env.WIREMOCK_URL || 'http://localhost:8080';
      const errorMessage = error instanceof Error ? error.message : String(error);

      return {
        content: [
          {
            type: 'text',
            text: `❌ Cannot connect to WireMock\n\nURL: ${baseUrl}\nError: ${errorMessage}\n\nTroubleshooting:\n1. Check if WireMock is running\n2. Verify WIREMOCK_URL environment variable is set correctly\n3. Check network/firewall settings\n4. If using auth, verify WIREMOCK_USERNAME and WIREMOCK_PASSWORD\n\nTo start WireMock:\njava -jar wiremock-standalone.jar --port 8080`,
          },
        ],
      };
    }
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('WireMock MCP Server running on stdio');
  }
}

const server = new WireMockMCPServer();
server.run().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
