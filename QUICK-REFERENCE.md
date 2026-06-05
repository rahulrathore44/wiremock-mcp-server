# WireMock MCP Server - Quick Reference

## Available Tools

| Tool | Purpose | Key Parameters |
|------|---------|----------------|
| `generate_basic_stub` | Basic HTTP stub | method, url, status, responseBody, headers |
| `generate_pattern_stub` | URL regex matching | method, urlPattern, status |
| `generate_json_response_stub` | JSON API responses | method, url, status, jsonResponse |
| `generate_delayed_stub` | Simulate latency | method, url, status, delayMs |
| `get_wiremock_examples` | Get doc examples | section, language |
| `list_wiremock_sections` | List all doc sections | (none) |

## Common Prompts

### Basic Stubs

```
Generate a stub for GET /api/users returning 200
```

```
Create a POST /api/login stub with status 201 and body "success"
```

### With Headers

```
Generate a stub for GET /api/data with Content-Type: application/json header
```

```
Create a stub that requires Authorization: Bearer token123 header
```

### Pattern Matching

```
Create a stub matching /api/items/.* with 200 status
```

```
Generate a pattern stub for /api/users/[0-9]+ returning 404
```

### JSON Responses

```
Generate a JSON stub for GET /api/user/123 returning {"id": 123, "name": "John"}
```

### With Delays

```
Create a delayed stub for GET /api/slow with 2 second delay
```

### Priority

```
Generate a high-priority stub (priority 1) for GET /api/override
```

### Documentation Exploration

```
Show me examples for "Request matching"
```

```
List all available WireMock sections
```

```
What examples are there for "Stub priority"?
```

## Output Formats

All generation tools support three output formats (use `format` parameter):

- `json` - Only JSON configuration
- `java` - Only Java code
- `both` - Both formats (default)

Example:
```
Generate a stub for GET /api/test in JSON format only
```

## HTTP Methods Supported

- GET
- POST
- PUT
- DELETE
- PATCH
- HEAD
- OPTIONS

## Generated Code Examples

### JSON Format
```json
{
  "request": {
    "method": "GET",
    "url": "/api/hello"
  },
  "response": {
    "status": 200,
    "body": "Hello, World!"
  }
}
```

### Java Format
```java
import static com.github.tomakehurst.wiremock.client.WireMock.*;

stubFor(get(urlEqualTo("/api/hello"))
    .willReturn(aResponse()
        .withStatus(200)
        .withBody("Hello, World!")
    )
);
```

## Tips

1. **Be specific** - Include method, URL, and status in your request
2. **Use natural language** - "Create a stub..." or "Generate a stub..."
3. **Explore docs** - Use `list_wiremock_sections` to see what's available
4. **Copy & paste** - Generated code is ready to use
5. **JSON placement** - Save JSON files to WireMock's `mappings/` directory
6. **Java placement** - Add Java code to your test setup

## Common Use Cases

### API Mocking for Tests
```
Generate stubs for:
- GET /api/products returning product list
- POST /api/orders returning 201
- GET /api/orders/123 returning order details
```

### Error Simulation
```
Create a stub for GET /api/error returning 500 status
Generate a 404 stub for any unknown API path
```

### Performance Testing
```
Create a delayed stub for GET /api/slow-service with 5 second delay
```

### Authentication Mocking
```
Generate a stub for POST /auth/login that checks Content-Type header and returns JWT token
```

## File Structure (for JSON stubs)

Save generated JSON to WireMock's mappings directory:

```
your-project/
└── src/test/resources/
    └── mappings/
        ├── get-users.json
        ├── post-order.json
        └── delayed-api.json
```

## Java Test Example

```java
@ExtendWith(WireMockExtension.class)
class MyApiTest {
    
    @BeforeEach
    void setup(WireMockRuntimeInfo wmInfo) {
        // Use generated stub code here
        stubFor(get(urlEqualTo("/api/test"))
            .willReturn(aResponse()
                .withStatus(200)
                .withBody("test")
            )
        );
    }
    
    @Test
    void testApiCall() {
        // Your test code
    }
}
```

## Documentation Sections Available

After the server parses the docs, you can access examples from sections like:

- Basic stubbing
- Stub priority
- Sending response headers
- Specifying the response body
- Request matching
- URL matching
- Header matching
- Query parameters
- And many more...

Use `list_wiremock_sections` to see the complete list for your documentation version.
