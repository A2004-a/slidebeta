import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllTools } from '../mcp/tools-registry.js';
import { registerAllResources } from '../mcp/resources-registry.js';
import { registerAllPrompts } from '../mcp/prompts-registry.js';

export function createSlideBetaMcpInstance({ service, gateway, tx, transportName, getAuthContext, syncExternalBeforeRead, notifyMutation }) {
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
        'SlideBeta v0.0.1 Presentation Studio MCP Server. Use tools to create, edit, format, chart, animate, validate, audit health, undo/redo, batch-edit, and export presentations (960x540 canvas). Read presentation://current resources before modifying existing decks.'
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
    syncExternalBeforeRead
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
