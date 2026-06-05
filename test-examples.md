# Test Examples for WireMock MCP Server

Use these prompts with Claude to test the MCP server:

## 1. Basic Stub Generation

```
Generate a WireMock stub for:
- Method: GET
- URL: /api/products
- Status: 200
- Response: {"products": [{"id": 1, "name": "Widget"}]}
- Format: both Java and JSON
```

## 2. Pattern-Based Stub

```
Create a WireMock stub that matches any URL like /api/users/[number] and returns a 404 status
```

## 3. Delayed Response

```
Generate a stub for POST /api/slow-endpoint with a 3 second delay and status 201
```

## 4. Stub with Headers

```
Create a stub for GET /api/auth that requires an Authorization header and returns 200 with a custom header
```

## 5. High Priority Stub

```
Generate a high-priority stub (priority 1) for GET /api/override returning "overridden response"
```

## 6. Explore Documentation

```
Show me examples from the WireMock documentation about "Stub priority"
```

## 7. List Sections

```
List all available sections from the WireMock documentation
```

## 8. Complex JSON Response

```
Generate a stub for GET /api/user/profile returning:
{
  "user": {
    "id": 42,
    "name": "Alice Smith",
    "email": "alice@example.com",
    "roles": ["admin", "user"]
  }
}
```

## 9. Multiple Response Headers

```
Create a stub for GET /api/cors-endpoint with these response headers:
- Access-Control-Allow-Origin: *
- Access-Control-Allow-Methods: GET, POST
- Content-Type: application/json
```

## 10. Request Matching with Headers

```
Generate a stub that only matches POST /api/webhook when the Content-Type header is application/json
```

## Expected Results

Each request should return:
1. **Java code** using WireMock's fluent API
2. **JSON configuration** that can be saved to the mappings directory
3. Proper formatting and syntax
4. Import statements for Java examples
5. Appropriate headers and status codes
