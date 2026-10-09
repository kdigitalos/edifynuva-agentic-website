import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createEdifyNuvaMcpServer } from '../mcp/server.js';

const mcpHandler = createMcpHandler(createEdifyNuvaMcpServer, {
  legacy: 'stateless',
  responseMode: 'json',
  onerror(error) {
    console.error('Edify Nuva MCP error:', error.message);
  }
});

const nodeHandler = toNodeHandler(mcpHandler, {
  onerror(error) {
    console.error('Edify Nuva MCP adapter error:', error.message);
  }
});

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  if (request.body !== undefined) {
    const serializedBody = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
    if (Buffer.byteLength(serializedBody, 'utf8') > 64 * 1024) {
      response.status(413).json({
        jsonrpc: '2.0',
        error: { code: -32000, message: 'Request body is too large.' },
        id: null
      });
      return;
    }
  }

  await nodeHandler(request, response, request.body);
}
