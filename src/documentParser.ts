import * as cheerio from 'cheerio';
import { readFileSync } from 'fs';

export interface WireMockExample {
  section: string;
  language: 'java' | 'json';
  code: string;
  description?: string;
}

export interface WireMockTool {
  name: string;
  description: string;
  section: string;
  javaExample?: string;
  jsonExample?: string;
}

export class WireMockDocumentParser {
  private $: cheerio.CheerioAPI | null = null;
  private examples: WireMockExample[] = [];
  private tools: WireMockTool[] = [];

  constructor(private documentPath: string) {}

  parse(): void {
    const html = readFileSync(this.documentPath, 'utf-8');
    this.$ = cheerio.load(html);
    this.extractExamples();
    this.buildTools();
  }

  private extractExamples(): void {
    if (!this.$) return;

    const $ = this.$;
    let currentSection = 'Overview';

    // Find all headings and code blocks
    $('h2, h3, pre').each((_, elem) => {
      const tagName = elem.tagName.toLowerCase();

      if (tagName === 'h2' || tagName === 'h3') {
        currentSection = $(elem).text().trim();
      } else if (tagName === 'pre') {
        const codeElem = $(elem).find('code');
        if (codeElem.length > 0) {
          const code = codeElem.text().trim();
          const language = this.detectLanguage(code);

          if (language === 'java' || language === 'json') {
            this.examples.push({
              section: currentSection,
              language,
              code,
            });
          }
        }
      }
    });

    console.error(`Extracted ${this.examples.length} examples from ${this.documentPath}`);
  }

  private detectLanguage(code: string): 'java' | 'json' | 'other' {
    // Detect JSON
    if (code.includes('"request"') && code.includes('"response"')) {
      return 'json';
    }

    // Detect Java
    if (code.includes('stubFor') ||
        code.includes('willReturn') ||
        code.includes('import com.github.tomakehurst.wiremock') ||
        code.includes('urlEqualTo') ||
        code.includes('aResponse()')) {
      return 'java';
    }

    return 'other';
  }

  private buildTools(): void {
    // Group examples by section
    const sectionMap = new Map<string, { java?: string; json?: string }>();

    for (const example of this.examples) {
      if (!sectionMap.has(example.section)) {
        sectionMap.set(example.section, {});
      }

      const section = sectionMap.get(example.section)!;
      if (example.language === 'java' && !section.java) {
        section.java = example.code;
      } else if (example.language === 'json' && !section.json) {
        section.json = example.code;
      }
    }

    // Create tools from sections
    for (const [section, examples] of sectionMap.entries()) {
      if (examples.java || examples.json) {
        const toolName = this.sectionToToolName(section);
        this.tools.push({
          name: toolName,
          description: `Generate WireMock stub for: ${section}`,
          section,
          javaExample: examples.java,
          jsonExample: examples.json,
        });
      }
    }

    console.error(`Built ${this.tools.length} tools from documentation`);
  }

  private sectionToToolName(section: string): string {
    return 'generate_' + section
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  getTools(): WireMockTool[] {
    return this.tools;
  }

  getExamples(): WireMockExample[] {
    return this.examples;
  }
}
