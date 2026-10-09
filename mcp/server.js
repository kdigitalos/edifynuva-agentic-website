import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import {
  fetchDocument,
  getProgram,
  getSiteFacts,
  listPrograms,
  searchCorpus
} from './corpus.js';

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
};

function toolResult(value) {
  return {
    structuredContent: value,
    content: [{ type: 'text', text: JSON.stringify(value) }]
  };
}

function toolError(message) {
  return {
    isError: true,
    content: [{ type: 'text', text: message }]
  };
}

export function createEdifyNuvaMcpServer() {
  const server = new McpServer(
    {
      name: 'edifynuva-website',
      version: '1.0.0'
    },
    {
      instructions: 'Use this read-only server for approved public Edify Nuva website knowledge. Search before fetching a page. Prefer list_programs and get_program for catalog questions, and get_site_facts for institutional facts. Do not infer pricing, duration, guarantees, learner records, or unpublished CMS content because this server intentionally does not expose them.'
    }
  );

  server.registerTool(
    'search',
    {
      title: 'Search Edify Nuva',
      description: 'Search approved, public Edify Nuva website content and return citation-ready page references.',
      inputSchema: z.object({
        query: z.string().min(1).describe('Natural-language search query'),
        limit: z.number().int().min(1).max(20).optional().describe('Maximum results; defaults to 8')
      }),
      outputSchema: z.object({
        results: z.array(z.object({
          id: z.string(),
          title: z.string(),
          url: z.string().url()
        }))
      }),
      annotations: readOnlyAnnotations
    },
    async ({ query, limit }) => toolResult({ results: searchCorpus(query, limit) })
  );

  server.registerTool(
    'fetch',
    {
      title: 'Fetch Edify Nuva page',
      description: 'Fetch the approved public text and metadata for a Edify Nuva page returned by search.',
      inputSchema: z.object({
        id: z.string().min(1).describe('Page ID returned by the search tool')
      }),
      outputSchema: z.object({
        id: z.string(),
        title: z.string(),
        text: z.string(),
        url: z.string().url(),
        metadata: z.record(z.string(), z.string())
      }),
      annotations: readOnlyAnnotations
    },
    async ({ id }) => {
      const document = fetchDocument(id);
      if (!document) return toolError(`No public Edify Nuva page was found for ID: ${id}`);
      return toolResult({
        id: document.id,
        title: document.title,
        text: document.text,
        url: document.url,
        metadata: document.metadata
      });
    }
  );

  server.registerTool(
    'list_programs',
    {
      title: 'List Edify Nuva programs',
      description: 'List active programs from the approved Edify Nuva catalog. Pricing is intentionally excluded.',
      inputSchema: z.object({
        category: z.string().optional().describe('Optional category ID or name'),
        query: z.string().optional().describe('Optional program-name search'),
        limit: z.number().int().min(1).max(100).optional()
      }),
      outputSchema: z.object({
        programs: z.array(z.object({
          id: z.string(),
          name: z.string(),
          category: z.string(),
          url: z.string().url()
        }))
      }),
      annotations: readOnlyAnnotations
    },
    async input => toolResult({ programs: listPrograms(input) })
  );

  server.registerTool(
    'get_program',
    {
      title: 'Get Edify Nuva program',
      description: 'Get public website content for one active Edify Nuva program by catalog ID or URL slug.',
      inputSchema: z.object({
        id_or_slug: z.string().min(1).describe('Catalog ID, route, or full Edify Nuva URL')
      }),
      outputSchema: z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        url: z.string().url(),
        description: z.string(),
        content: z.string()
      }),
      annotations: readOnlyAnnotations
    },
    async ({ id_or_slug: idOrSlug }) => {
      const program = getProgram(idOrSlug);
      return program ? toolResult(program) : toolError(`No active program was found for: ${idOrSlug}`);
    }
  );

  server.registerTool(
    'get_site_facts',
    {
      title: 'Get Edify Nuva facts',
      description: 'Return approved public Edify Nuva facts and catalog counts from repository-owned sources.',
      inputSchema: z.object({}),
      outputSchema: z.object({
        website: z.string(),
        canonicalUrl: z.string().url(),
        activeProgramCount: z.number().int(),
        establishedYear: z.number().int(),
        categories: z.array(z.object({
          id: z.string(),
          name: z.string(),
          activeProgramCount: z.number().int()
        })),
        factsPage: z.string().url(),
        facts: z.string()
      }),
      annotations: readOnlyAnnotations
    },
    async () => toolResult(getSiteFacts())
  );

  return server;
}
