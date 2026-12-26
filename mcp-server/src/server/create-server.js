import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllTools } from '../mcp/tools-registry.js';
import { registerAllResources } from '../mcp/resources-registry.js';
import { registerAllPrompts } from '../mcp/prompts-registry.js';

export function createSlideBetaMcpInstance({ service, gateway, tx, transportName, getAuthContext, syncExternalBeforeRead, notifyMutation, link, openEditor, toolset }) {
  const server = new McpServer(
    {
      name: 'slidebeta-presentation-mcp',
      version: '0.0.1'
    },
    {
      capabilities: {
        tools: { listChanged: true },
        resources: { subscribe: true, listChanged: true },
        prompts: { listChanged: true },
        logging: {}
      },
      instructions:
        [
          'SlideBeta is a presentation editor. Slides are a 960×540 canvas; slide indexes start at 0 and most tools also take a slide_id.',
          'To make slides, call create_slides_from_json once with an outline instead of many single edits.',
          'If the user has SlideBeta open, these tools work on the deck they are looking at and changes appear at once. get_editor_status shows their current slide and selection; open_editor opens a window.',
          'After changing a design, use capture_slides to look at the result and fix anything that overlaps or is cut off.',
          'Anything without its own tool can be done with run_editor_command (every ribbon command), run_editor_action, or patch_presentation_json.',
          'Deleting tools need confirm: true. Ask the user before deleting something they made.'
        ].join('\n')
    }
  );

  let resourcesHandle = null;

  const toolNames = registerAllTools(server, {
    service,
    gateway,
    tx,
    transportName,
    getAuthContext,
    syncExternalBeforeRead,
    link,
    openEditor,
    toolset,
    notifyMutation: async (info) => {
      if (resourcesHandle) {
        await resourcesHandle.emitChanged('presentation://current');
      }
      if (typeof notifyMutation === 'function') {
        await notifyMutation(info);
      }
    }
  });

  resourcesHandle = registerAllResources(server, {
    service,
    gateway,
    getAuthContext,
    syncExternalBeforeRead,
    link
  });

  const promptNames = registerAllPrompts(server, {
    service,
    gateway
  });

  return {
    server,
    toolNames,
    resourceUris: resourcesHandle.uris,
    promptNames,
    emitResourcesChanged: resourcesHandle.emitChanged
  };
}
