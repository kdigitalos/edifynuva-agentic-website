const apiBase = 'https://api.notion.com/v1';

export class NotionCmsClient {
  constructor({ token, version = '2025-09-03' }) {
    if (!token) throw new Error('NOTION_TOKEN is required for CMS synchronization.');
    this.token = token;
    this.version = version;
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${apiBase}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Notion-Version': this.version,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Notion API ${response.status} for ${endpoint}: ${body.slice(0, 1000)}`);
    }
    return response.json();
  }

  async queryDataSource(dataSourceId) {
    const records = [];
    let cursor;
    do {
      const payload = await this.request(`/data_sources/${dataSourceId}/query`, {
        method: 'POST',
        body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) })
      });
      records.push(...payload.results);
      cursor = payload.has_more ? payload.next_cursor : null;
    } while (cursor);
    return records;
  }

  async blockChildren(blockId) {
    const blocks = [];
    let cursor;
    do {
      const query = new URLSearchParams({ page_size: '100', ...(cursor ? { start_cursor: cursor } : {}) });
      const payload = await this.request(`/blocks/${blockId}/children?${query}`);
      blocks.push(...payload.results);
      cursor = payload.has_more ? payload.next_cursor : null;
    } while (cursor);
    return blocks;
  }
}
