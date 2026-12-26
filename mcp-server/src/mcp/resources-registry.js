import { ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';

export const STATIC_RESOURCES = [
  { name: 'current-presentation', uri: 'presentation://current', title: 'Active Presentation', description: 'Complete structured view of the active SlideBeta presentation including slides, objects, theme, and metadata.' },
  { name: 'current-metadata', uri: 'presentation://current/metadata', title: 'Presentation Metadata', description: 'Deck metadata, schemaVersion, dimensions, sections, and slide index summary.' },
  { name: 'current-slides', uri: 'presentation://current/slides', title: 'All Slides', description: 'Ordered array of every slide and its parsed objects.' },
  { name: 'current-outline', uri: 'presentation://current/outline', title: 'Presentation Outline', description: 'Textual outline of headings and body points across all slides.' },
  { name: 'current-theme', uri: 'presentation://current/theme', title: 'Theme & Palette', description: 'Active theme, palette colors, overrides, and available built-in/custom themes.' },
  { name: 'current-objects', uri: 'presentation://current/objects', title: 'Slide Objects Graph', description: 'Structured inventory of all positioned shapes, text boxes, tables, charts, and images.' },
  { name: 'current-notes', uri: 'presentation://current/notes', title: 'Speaker Notes', description: 'Speaker notes mapped by slide index and slide_id.' },
  { name: 'current-health', uri: 'presentation://current/health', title: 'Deck Health & Quality Score', description: '0-100 presentation health audit covering word density, notes coverage, bounds, broken images, and titles.' },
  { name: 'current-history', uri: 'presentation://current/history', title: 'Server Undo/Redo History', description: 'Current undo/redo snapshot depth, labels, and revision metadata.' }
];

export function registerAllResources(server, ctx) {
  const { service, gateway, getAuthContext, syncExternalBeforeRead, link } = ctx;

  async function readSafe(uriStr, extra) {
    const authContext = typeof getAuthContext === 'function' ? getAuthContext(extra) : null;
    const authz = gateway.authorizeResourceRead({ uri: uriStr, authContext });
    if (!authz.ok) throw new Error(`${authz.code}: ${authz.message}`);
    if (link) await link.sync();
    if (typeof syncExternalBeforeRead === 'function') syncExternalBeforeRead();
    const data = service.readResourcePayload(uriStr);
    gateway.audit({ event: 'resource_read', uri: uriStr, client: authContext?.client || 'local' });
    return {
      contents: [{
        uri: uriStr,
        mimeType: 'application/json',
        text: JSON.stringify(data, null, 2)
      }]
    };
  }

  for (const res of STATIC_RESOURCES) {
    server.registerResource(
      res.name,
      res.uri,
      { title: res.title, description: res.description, mimeType: 'application/json' },
      async (uri, extra) => readSafe(uri.href, extra)
    );
  }

  const slideTemplate = new ResourceTemplate('presentation://current/slides/{slide_id}', {
    list: async () => {
      if (typeof syncExternalBeforeRead === 'function') syncExternalBeforeRead();
      const info = service.getPresentationInfo();
      return {
        resources: info.slides.map((s) => ({
          uri: `presentation://current/slides/${encodeURIComponent(s.id)}`,
          name: `slide-${s.index + 1}-${s.id}`,
          title: `Slide ${s.index + 1}: ${s.title}`,
          description: `Slide ${s.index + 1} (${s.layoutId})`,
          mimeType: 'application/json'
        }))
      };
    },
    complete: {
      slide_id: async (value) => {
        const ids = service.deck.slides.map((s) => s.id);
        return ids.filter((id) => id.startsWith(String(value || '')));
      }
    }
  });

  server.registerResource(
    'slide-by-id',
    slideTemplate,
    {
      title: 'Individual Slide Resource',
      description: 'Read structured objects, layout, notes, and text for a specific slide by slide_id or 0-based index.',
      mimeType: 'application/json'
    },
    async (uri, variables, extra) => {
      const idOrIdx = variables?.slide_id != null ? String(variables.slide_id) : uri.href.split('/').pop();
      return readSafe(`presentation://current/slides/${encodeURIComponent(idOrIdx)}`, extra);
    }
  );

  return {
    uris: [...STATIC_RESOURCES.map((r) => r.uri), 'presentation://current/slides/{slide_id}'],
    emitChanged: async (changedUri = 'presentation://current') => {
      try {
        if (!server.isConnected()) return;
        server.sendResourceListChanged();
        if (typeof server.server?.sendResourceUpdated === 'function') {
          await server.server.sendResourceUpdated({ uri: changedUri });
        }
      } catch {
        // client may not have subscribed; ignore cleanly
      }
    }
  };
}
