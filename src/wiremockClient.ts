export interface WireMockConfig {
  baseUrl: string;
  authType: 'none' | 'basic';
  username?: string;
  password?: string;
}

export interface StubRequest {
  method: string;
  url?: string;
  urlPath?: string;
  urlPattern?: string;
  headers?: Record<string, any>;
  queryParameters?: Record<string, any>;
  bodyPatterns?: any[];
}

export interface StubResponse {
  status: number;
  body?: string;
  jsonBody?: any;
  bodyFileName?: string;
  headers?: Record<string, string>;
  fixedDelayMilliseconds?: number;
  transformers?: string[];
}

export interface StubMapping {
  id?: string;
  uuid?: string;
  request: StubRequest;
  response: StubResponse;
  priority?: number;
  name?: string;
  persistent?: boolean;
  metadata?: Record<string, any>;
}

export interface StubMappingResponse extends StubMapping {
  id: string;
  uuid: string;
}

export class WireMockClientError extends Error {
  constructor(
    message: string,
    public status?: number,
    public responseBody?: string
  ) {
    super(message);
    this.name = 'WireMockClientError';
  }
}

export class WireMockClient {
  private config: WireMockConfig;
  private timeout = 5000;

  constructor(config: WireMockConfig) {
    this.config = {
      ...config,
      baseUrl: config.baseUrl.replace(/\/$/, ''), // Remove trailing slash
    };
  }

  private getAuthHeader(): string | undefined {
    if (this.config.authType === 'basic' && this.config.username && this.config.password) {
      const credentials = `${this.config.username}:${this.config.password}`;
      const encoded = Buffer.from(credentials).toString('base64');
      return `Basic ${encoded}`;
    }
    return undefined;
  }

  private async makeRequest<T>(
    method: string,
    endpoint: string,
    body?: any
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const authHeader = this.getAuthHeader();
    if (authHeader) {
      headers['Authorization'] = authHeader;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type');
      let responseText = '';

      if (contentType?.includes('application/json')) {
        responseText = await response.text();
      }

      if (!response.ok) {
        const errorMessage = this.buildErrorMessage(method, endpoint, response.status, responseText);
        throw new WireMockClientError(errorMessage, response.status, responseText);
      }

      if (!responseText) {
        return {} as T;
      }

      return JSON.parse(responseText) as T;
    } catch (error) {
      if (error instanceof WireMockClientError) {
        throw error;
      }

      if (error instanceof TypeError) {
        if (error.message.includes('signal')) {
          throw new WireMockClientError(
            `Request timeout after ${this.timeout}ms. WireMock may not be responding.`
          );
        }
        throw new WireMockClientError(
          `Connection failed: ${error.message}. Check that WIREMOCK_URL is correct and WireMock is running.`
        );
      }

      throw new WireMockClientError(
        `Unexpected error: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private buildErrorMessage(
    method: string,
    endpoint: string,
    status: number,
    responseBody: string
  ): string {
    let message = `WireMock API error: ${method} ${endpoint} returned ${status}`;

    if (status === 401) {
      message += ' (Unauthorized). Check WIREMOCK_USERNAME and WIREMOCK_PASSWORD.';
    } else if (status === 400) {
      message += ' (Bad Request). Stub format may be invalid.';
      if (responseBody) {
        const parsed = this.tryParseError(responseBody);
        if (parsed) {
          message += ` Details: ${parsed}`;
        }
      }
    } else if (status === 404) {
      message += ' (Not Found). Stub mapping does not exist.';
    } else if (status === 409) {
      message += ' (Conflict). Duplicate or conflicting stub mapping.';
    } else if (status === 500) {
      message += ' (Internal Server Error). WireMock encountered an error.';
    }

    return message;
  }

  private tryParseError(body: string): string | null {
    try {
      const parsed = JSON.parse(body);
      if (parsed.message) {
        return parsed.message;
      }
      if (parsed.errors) {
        return Array.isArray(parsed.errors) ? parsed.errors.join(', ') : parsed.errors;
      }
      return JSON.stringify(parsed).substring(0, 200);
    } catch {
      return body.substring(0, 200);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.makeRequest('GET', '/__admin/health');
      return true;
    } catch {
      return false;
    }
  }

  async createStubMapping(stub: StubMapping): Promise<StubMappingResponse> {
    const response = await this.makeRequest<StubMappingResponse>(
      'POST',
      '/__admin/mappings',
      stub
    );
    return response;
  }

  async getAllStubMappings(limit?: number, offset?: number): Promise<StubMappingResponse[]> {
    let endpoint = '/__admin/mappings';
    const params: string[] = [];
    if (limit !== undefined) params.push(`limit=${limit}`);
    if (offset !== undefined) params.push(`offset=${offset}`);
    if (params.length > 0) {
      endpoint += '?' + params.join('&');
    }

    const response = await this.makeRequest<{ mappings?: StubMappingResponse[] }>(
      'GET',
      endpoint
    );
    return response.mappings || [];
  }

  async getStubMapping(id: string): Promise<StubMappingResponse> {
    const response = await this.makeRequest<StubMappingResponse>(
      'GET',
      `/__admin/mappings/${id}`
    );
    return response;
  }

  async updateStubMapping(id: string, stub: StubMapping): Promise<StubMappingResponse> {
    const response = await this.makeRequest<StubMappingResponse>(
      'PUT',
      `/__admin/mappings/${id}`,
      stub
    );
    return response;
  }

  async deleteStubMapping(id: string): Promise<void> {
    await this.makeRequest('DELETE', `/__admin/mappings/${id}`);
  }

  async deleteAllStubMappings(): Promise<void> {
    await this.makeRequest('DELETE', '/__admin/mappings');
  }
}
