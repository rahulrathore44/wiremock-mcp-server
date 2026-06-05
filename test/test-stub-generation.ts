import { WireMockStubGenerator } from '../src/stubGenerator.js';

const generator = new WireMockStubGenerator();

console.log('=== Test 1: Basic Stub ===');
const basicJSON = generator.generateJSON({
  method: 'GET',
  url: '/api/hello',
  status: 200,
  responseBody: 'Hello, World!',
  responseHeaders: {
    'Content-Type': 'text/plain'
  }
});
console.log('JSON:\n', basicJSON);

const basicJava = generator.generateJava({
  method: 'GET',
  url: '/api/hello',
  status: 200,
  responseBody: 'Hello, World!',
  responseHeaders: {
    'Content-Type': 'text/plain'
  }
});
console.log('\nJava:\n', basicJava);

console.log('\n\n=== Test 2: JSON Response Stub ===');
const jsonResponseJSON = generator.generateJSONResponseStubJSON({
  method: 'GET',
  url: '/api/user/123',
  status: 200,
  jsonResponse: {
    id: 123,
    name: 'John Doe',
    email: 'john@example.com'
  }
});
console.log('JSON:\n', jsonResponseJSON);

const jsonResponseJava = generator.generateJSONResponseStubJava({
  method: 'GET',
  url: '/api/user/123',
  status: 200,
  jsonResponse: {
    id: 123,
    name: 'John Doe',
    email: 'john@example.com'
  }
});
console.log('\nJava:\n', jsonResponseJava);

console.log('\n\n=== Test 3: Pattern Stub ===');
const patternJSON = generator.generatePatternStubJSON({
  method: 'GET',
  urlPattern: '/api/users/[0-9]+',
  status: 200,
  responseBody: '{"status": "ok"}'
});
console.log('JSON:\n', patternJSON);

const patternJava = generator.generatePatternStubJava({
  method: 'GET',
  urlPattern: '/api/users/[0-9]+',
  status: 200,
  responseBody: '{"status": "ok"}'
});
console.log('\nJava:\n', patternJava);

console.log('\n\n=== Test 4: Delayed Stub ===');
const delayedJSON = generator.generateDelayedStubJSON({
  method: 'POST',
  url: '/api/slow',
  status: 201,
  delayMs: 2000,
  responseBody: 'Created after delay'
});
console.log('JSON:\n', delayedJSON);

const delayedJava = generator.generateDelayedStubJava({
  method: 'POST',
  url: '/api/slow',
  status: 201,
  delayMs: 2000,
  responseBody: 'Created after delay'
});
console.log('\nJava:\n', delayedJava);

console.log('\n\n✅ All tests completed successfully!');
