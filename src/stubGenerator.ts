export interface StubRequest {
  method?: string;
  url?: string;
  urlPattern?: string;
  urlPath?: string;
  urlPathPattern?: string;
  headers?: Record<string, string>;
  queryParameters?: Record<string, string>;
  bodyPatterns?: Array<{ equalTo?: string; matches?: string; contains?: string }>;
}

export interface StubResponse {
  status: number;
  statusMessage?: string;
  body?: string;
  jsonBody?: any;
  headers?: Record<string, string>;
  fixedDelayMilliseconds?: number;
  bodyFileName?: string;
}

export interface StubMapping {
  request: StubRequest;
  response: StubResponse;
  priority?: number;
  uuid?: string;
  name?: string;
}

export class WireMockStubGenerator {
  /**
   * Generate a JSON stub configuration
   */
  generateJSON(params: {
    method: string;
    url: string;
    status: number;
    responseBody?: string;
    responseHeaders?: Record<string, string>;
    requestHeaders?: Record<string, string>;
    priority?: number;
  }): string {
    const stub: StubMapping = {
      request: {
        method: params.method.toUpperCase(),
        url: params.url,
      },
      response: {
        status: params.status,
      },
    };

    if (params.requestHeaders && Object.keys(params.requestHeaders).length > 0) {
      stub.request.headers = params.requestHeaders;
    }

    if (params.responseBody) {
      stub.response.body = params.responseBody;
    }

    if (params.responseHeaders && Object.keys(params.responseHeaders).length > 0) {
      stub.response.headers = params.responseHeaders;
    }

    if (params.priority !== undefined) {
      stub.priority = params.priority;
    }

    return JSON.stringify(stub, null, 2);
  }

  /**
   * Generate Java code for a stub
   */
  generateJava(params: {
    method: string;
    url: string;
    status: number;
    responseBody?: string;
    responseHeaders?: Record<string, string>;
    requestHeaders?: Record<string, string>;
    priority?: number;
  }): string {
    const lines: string[] = [];

    // Import statements
    lines.push('import static com.github.tomakehurst.wiremock.client.WireMock.*;');
    lines.push('');

    // Start stub
    const methodLower = params.method.toLowerCase();
    lines.push(`stubFor(${methodLower}(urlEqualTo("${params.url}"))`);

    // Add request headers if present
    if (params.requestHeaders) {
      for (const [key, value] of Object.entries(params.requestHeaders)) {
        lines.push(`    .withHeader("${key}", equalTo("${value}"))`);
      }
    }

    // Start response
    lines.push('    .willReturn(aResponse()');
    lines.push(`        .withStatus(${params.status})`);

    // Add response headers
    if (params.responseHeaders) {
      for (const [key, value] of Object.entries(params.responseHeaders)) {
        lines.push(`        .withHeader("${key}", "${value}")`);
      }
    }

    // Add response body
    if (params.responseBody) {
      const escapedBody = params.responseBody.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      lines.push(`        .withBody("${escapedBody}")`);
    }

    lines.push('    )');

    // Add priority
    if (params.priority !== undefined) {
      lines.push(`    .atPriority(${params.priority})`);
    }

    lines.push(');');

    return lines.join('\n');
  }

  /**
   * Generate stub with URL pattern matching
   */
  generatePatternStubJSON(params: {
    method: string;
    urlPattern: string;
    status: number;
    responseBody?: string;
  }): string {
    const stub: StubMapping = {
      request: {
        method: params.method.toUpperCase(),
        urlPattern: params.urlPattern,
      },
      response: {
        status: params.status,
      },
    };

    if (params.responseBody) {
      stub.response.body = params.responseBody;
    }

    return JSON.stringify(stub, null, 2);
  }

  generatePatternStubJava(params: {
    method: string;
    urlPattern: string;
    status: number;
    responseBody?: string;
  }): string {
    const lines: string[] = [];
    lines.push('import static com.github.tomakehurst.wiremock.client.WireMock.*;');
    lines.push('');

    const methodLower = params.method.toLowerCase();
    lines.push(`stubFor(${methodLower}(urlMatching("${params.urlPattern}"))`);
    lines.push('    .willReturn(aResponse()');
    lines.push(`        .withStatus(${params.status})`);

    if (params.responseBody) {
      const escapedBody = params.responseBody.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      lines.push(`        .withBody("${escapedBody}")`);
    }

    lines.push('    )');
    lines.push(');');

    return lines.join('\n');
  }

  /**
   * Generate stub with JSON response
   */
  generateJSONResponseStubJSON(params: {
    method: string;
    url: string;
    status: number;
    jsonResponse: any;
  }): string {
    const stub: StubMapping = {
      request: {
        method: params.method.toUpperCase(),
        url: params.url,
      },
      response: {
        status: params.status,
        jsonBody: params.jsonResponse,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    };

    return JSON.stringify(stub, null, 2);
  }

  generateJSONResponseStubJava(params: {
    method: string;
    url: string;
    status: number;
    jsonResponse: any;
  }): string {
    const lines: string[] = [];
    lines.push('import static com.github.tomakehurst.wiremock.client.WireMock.*;');
    lines.push('');

    const methodLower = params.method.toLowerCase();
    const jsonStr = JSON.stringify(params.jsonResponse);
    const escapedJson = jsonStr.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

    lines.push(`stubFor(${methodLower}(urlEqualTo("${params.url}"))`);
    lines.push('    .willReturn(aResponse()');
    lines.push(`        .withStatus(${params.status})`);
    lines.push('        .withHeader("Content-Type", "application/json")');
    lines.push(`        .withBody("${escapedJson}")`);
    lines.push('    )');
    lines.push(');');

    return lines.join('\n');
  }

  /**
   * Generate stub with delay
   */
  generateDelayedStubJSON(params: {
    method: string;
    url: string;
    status: number;
    delayMs: number;
    responseBody?: string;
  }): string {
    const stub: StubMapping = {
      request: {
        method: params.method.toUpperCase(),
        url: params.url,
      },
      response: {
        status: params.status,
        fixedDelayMilliseconds: params.delayMs,
      },
    };

    if (params.responseBody) {
      stub.response.body = params.responseBody;
    }

    return JSON.stringify(stub, null, 2);
  }

  generateDelayedStubJava(params: {
    method: string;
    url: string;
    status: number;
    delayMs: number;
    responseBody?: string;
  }): string {
    const lines: string[] = [];
    lines.push('import static com.github.tomakehurst.wiremock.client.WireMock.*;');
    lines.push('');

    const methodLower = params.method.toLowerCase();
    lines.push(`stubFor(${methodLower}(urlEqualTo("${params.url}"))`);
    lines.push('    .willReturn(aResponse()');
    lines.push(`        .withStatus(${params.status})`);
    lines.push(`        .withFixedDelay(${params.delayMs})`);

    if (params.responseBody) {
      const escapedBody = params.responseBody.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      lines.push(`        .withBody("${escapedBody}")`);
    }

    lines.push('    )');
    lines.push(');');

    return lines.join('\n');
  }
}
