import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createEdifyNuvaMcpServer } from '../mcp/server.js';

serveStdio(createEdifyNuvaMcpServer, {
  onerror(error) {
    console.error('Edify Nuva MCP error:', error.message);
  }
});
