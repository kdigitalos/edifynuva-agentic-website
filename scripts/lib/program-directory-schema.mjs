// Keep both schema generators tied to approved programs and visible directory order.
export function programDirectorySchema(catalog, html) {
  const programs = catalog.programs.filter(program => program.status === 'active');
  const byRoute = new Map(programs.map(program => [program.route, program]));
  const directory = [...html.matchAll(/<article class="r-card">[\s\S]*?<a class="r-card-link" href="([^"]+)"/g)].map(match => {
    const route = '/' + match[1].replace(/^\//, '').replace(/\.html$/, '');
    const program = byRoute.get(route);
    if (!program) throw new Error(`Programs directory contains an unapproved route: ${route}`);
    return program;
  });
  if (directory.length !== programs.length || new Set(directory.map(program => program.route)).size !== programs.length) {
    throw new Error('Programs directory must contain each approved program exactly once before generating schema.');
  }
  return {
    description: `Compare all ${programs.length} Edify Nuva programs across ServiceNow, Salesforce, Workday, SAP, AI and data, and the application stack, with practical project-based learning.`,
    numberOfItems: directory.length,
    itemListOrder: 'https://schema.org/ItemListUnordered',
    itemListElement: directory.map((program, index) => ({
      '@type': 'ListItem', position: index + 1, name: program.name,
      url: `https://www.edifynuva.com${program.route}`
    }))
  };
}
