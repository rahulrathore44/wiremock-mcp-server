# WireMock Documentation

This directory contains bundled WireMock documentation HTML files used by the MCP server to provide comprehensive stub generation and examples.

## Documentation Files

The following WireMock documentation files are included:

### Core Functionality
- `stubbing.html` - WireMock stubbing and response configuration
- `request-matching.html` - Request matching patterns and strategies
- `response-templating.html` - Response templating and dynamic responses
- `verification.html` - Stub verification and testing utilities
- `verifying.html` - Advanced verification techniques

### Advanced Features
- `configuration.html` - WireMock configuration options
- `simulating-faults.html` - Simulating faults and failures
- `stateful-behaviour.html` - Stateful stub behavior and scenarios
- `transforming-responses.html` - Response transformation techniques

### Integration & Extensions
- `java-usage.html` - Java API and programmatic usage
- `junit-jupiter.html` - JUnit 5 integration
- `spring-boot-integration.html` - Spring Boot integration
- `extending-wiremock.html` - Custom extensions and plugins
- `custom-matching.html` - Custom request matchers

### Template & Data Processing
- `adding-template-model-data.html` - Adding custom template data
- `adding-template-helpers.html` - Custom template helpers
- `adding-mappings-loader.html` - Custom mappings loaders

### Security & Testing
- `handling-https.html` - HTTPS/TLS configuration
- `jwt.html` - JWT token handling
- `faker-extension.html` - Faker extension for test data generation

### Event Handling
- `listening-for-serve-events.html` - Request/response event listeners
- `listening-for-stub-changes.html` - Stub change events
- `listening-for-settings-changes.html` - Configuration change events

### Standalone Usage
- `standalone.html` - Running WireMock as a standalone service
- `filtering-modifying-requests.html` - Request filtering and modification

## Source

These files are from the official WireMock documentation:
- https://wiremock.org/docs/

## Usage

The MCP server automatically reads all HTML files in this directory to extract code examples and patterns.
No manual configuration is required. The server dynamically discovers and parses all `.html` files.

## Updating

To update the documentation:

1. Download the latest HTML files from WireMock's documentation site
2. Replace the files in this directory
3. Rebuild the project: `npm run build`

The server will automatically discover and parse all HTML files on startup.

## License

The WireMock documentation is subject to WireMock's license.
See: https://github.com/wiremock/wiremock
