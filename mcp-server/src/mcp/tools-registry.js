import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { TOOL_PERMISSIONS, PERMISSIONS } from '../gateway/security.js';
import { registerLiveTools } from './live-tools.js';
import { ANIMATION_EFFECTS, TRANSITION_EFFECTS } from '../services/deck-catalogs.js';
import { CHART_TYPES } from '../services/presentation-service.js';
import { TABLE_STYLES } from '../services/table-edit.js';
import { shapeNames, flowNames } from '../live/shapes.js';

const slideRefSchema = z.union([z.number().int().min(0), z.string().min(1)]).describe('0-based slide index or slide_id');
const objectId = z.string().min(1).describe('id from get_slide_objects');
const color = z.string().optional();
const numOpt = z.number().optional();
const boolOpt = z.boolean().optional();
const textFormat = z.enum(['plain', 'bullets', 'numbers', 'markdown']).optional().describe('How to read the text: one item per line for bullets and numbers (two spaces indent a level); markdown knows **bold**, *italic*, `code`, [links](https://…), # headings and lists');
const headKind = z.enum(['none', 'arrow', 'open', 'dot', 'diamond']).optional();
const side = z.enum(['top', 'right', 'bottom', 'left', 'center']).optional();
const lineLook = { lineType: z.enum(['straight', 'elbow', 'curved']).optional(), color, width: z.number().min(0.5).max(40).optional(), dash: z.enum(['solid', 'dashed', 'dotted']).optional(), startArrow: headKind, endArrow: headKind };
const chartLook = {
  seriesColors: z.array(z.string()).max(12).optional().describe('One colour per series; [] for the theme colours'), pointColors: z.array(z.string()).max(60).optional().describe('One colour per bar or slice'),
  legend: boolOpt, gridlines: boolOpt, dataTable: boolOpt, dataLabels: boolOpt, xAxisTitle: z.string().max(60).optional(), yAxisTitle: z.string().max(60).optional(), secondAxis: boolOpt.describe('Put series 2 on its own axis'), errorBars: z.string().optional().describe('One number, or one per label joined with |')
};
const tableStyleField = z.string().optional().describe(`Code or name: ${Object.entries(TABLE_STYLES).map(([c, n]) => `${c} ${n}`).join(', ')}`);
const opIdField = z.string().max(128).optional().describe('Optional idempotency operationId to safely retry without duplicating mutations');
const confirmField = z.boolean().optional().describe('Explicit destructive authorization flag when required by policy');

function okResult(data) {
  if (data && data.__content) return { content: data.__content };
  return {
    content: [{ type: 'text', text: JSON.stringify(data) }]
  };
}

/* The tools listed with --tools core. Everything else stays reachable through find_tools and batch_execute,
   which keeps the list short for clients that load every tool description into each conversation. */
export const CORE_TOOLS = new Set([
  'find_tools', 'batch_execute', 'get_presentation_info', 'create_presentation', 'open_presentation', 'save_presentation', 'list_presentations', 'set_presentation_properties',
  'create_slides_from_json', 'get_presentation_json', 'patch_presentation_json', 'validate_presentation_json', 'get_json_schema',
  'get_slide', 'get_slide_objects', 'update_slide', 'delete_slide', 'move_slide', 'update_text', 'format_text', 'add_text_box', 'add_shape', 'style_object', 'add_connector', 'insert_icon', 'group_objects', 'align_objects', 'delete_object', 'move_object', 'resize_object', 'insert_image', 'create_chart', 'format_chart', 'create_table', 'update_cell', 'apply_theme', 'set_slide_background', 'add_animation', 'add_transition', 'find_and_replace', 'get_deck_health', 'undo_last_change',
  'get_editor_status', 'open_editor', 'show_slide', 'capture_slides', 'control_slideshow', 'undo_in_editor', 'list_editor_commands', 'run_editor_command', 'read_editor_window', 'fill_editor_dialog', 'list_editor_actions', 'run_editor_action', 'search_media', 'insert_media', 'export_from_editor', 'open_presentation_file', 'save_presentation_file'
]);

function errResult(code, message) {
  return {
    isError: true,
    content: [{ type: 'text', text: JSON.stringify({ error: code, message }) }]
  };
}

export function registerAllTools(server, ctx) {
  const { service, gateway, tx, transportName, getAuthContext, syncExternalBeforeRead, notifyMutation, link, openEditor, toolset } = ctx;
  const registeredNames = [];
  const catalog = new Map();
  const handlersByName = new Map();

  /* what is on screen first, then anything another agent wrote to disk */
  async function refresh() {
    if (link) await link.sync();
    if (typeof syncExternalBeforeRead === 'function') syncExternalBeforeRead();
  }

  const reg = (name, description, inputShape, handler) => define(name, description, inputShape, handler, false);
  /* live tools act on the open window, which keeps its own undo history, so the server's rollback does not apply */
  const live = (name, description, inputShape, handler) => define(name, description, inputShape, handler, true);

  function define(name, description, inputShape, handler, isLive) {
    catalog.set(name, { description, inputShape });
    if (!isLive) handlersByName.set(name, handler);
    if (toolset === 'core' && !CORE_TOOLS.has(name)) return;
    registeredNames.push(name);
    const perm = TOOL_PERMISSIONS[name] || PERMISSIONS.EDIT;
    const annotations = {
      readOnlyHint: perm === PERMISSIONS.READ,
      destructiveHint: perm === PERMISSIONS.DELETE,
      idempotentHint: perm === PERMISSIONS.READ
    };

    server.registerTool(name, { description, inputSchema: inputShape, annotations }, async (args = {}, extra = {}) => {
      const authContext = typeof getAuthContext === 'function' ? getAuthContext(extra) : null;
      const rateKey = (extra && extra.sessionId) || (authContext && authContext.tokenId) || transportName;
      const rate = gateway.checkRateLimit(rateKey);
      if (!rate.ok) {
        return errResult('RATE_LIMITED', `Rate limit (${rate.limit}/min) exceeded; retry in ${Math.ceil(rate.retryAfterMs / 1000)}s`);
      }

      const authz = gateway.authorizeToolCall({ toolName: name, args, authContext, transport: transportName });
      if (!authz.ok) {
        return errResult(authz.code, authz.message);
      }

      try {
        await refresh();
        const isMutation = !isLive && perm !== PERMISSIONS.READ && perm !== PERMISSIONS.EXPORT;
        const result = isLive ? await handler(args, { client: clientLabel(authContext) }) : isMutation
          ? await tx.execute(service, { toolName: name, operationId: args.operationId, fn: () => handler(args) })
          : await handler(args);

        if (isLive && perm !== PERMISSIONS.READ) await refresh();

        gateway.audit({
          event: 'tool_executed',
          tool: name,
          permission: perm,
          transport: transportName,
          client: authContext?.client || 'local',
          revision: service.revision
        });

        if (isMutation && typeof notifyMutation === 'function') {
          await notifyMutation({ toolName: name, revision: service.revision, client: clientLabel(authContext) });
        }
        return okResult(result);
      } catch (err) {
        gateway.audit({
          event: 'tool_error',
          tool: name,
          transport: transportName,
          message: err?.message || String(err)
        });
        return errResult('TOOL_EXECUTION_ERROR', err?.message || String(err));
      }
    });
  }

  // ==================== MODULE A: PRESENTATION MANAGEMENT ====================
  reg('create_presentation', 'Create a new blank SlideBeta presentation and set it active.', {
    name: z.string().min(1).max(120).optional(),
    theme: z.string().optional(),
    author: z.string().optional(),
    description: z.string().optional(),
    operationId: opIdField
  }, (a) => service.createPresentation(a));

  reg('open_presentation', 'Open an existing presentation from the library by deckId.', {
    deckId: z.string().min(1)
  }, (a) => service.openPresentation(a));

  reg('save_presentation', 'Save the active presentation atomically to the presentation library.', {
    fileName: z.string().optional(),
    operationId: opIdField
  }, (a) => service.savePresentation(a));

  reg('close_presentation', 'Close current presentation and reset workspace to a clean untitled deck.', {
    operationId: opIdField
  }, () => service.closePresentation());

  reg('get_presentation_info', 'Get active presentation metadata, slide index summary, and revision.', {}, () => service.getPresentationInfo());

  reg('list_presentations', 'List presentations saved inside the sandboxed library.', {}, () => service.listPresentations());

  reg('duplicate_presentation', 'Duplicate the current presentation under a new name/deckId.', {
    newName: z.string().optional(),
    newId: z.string().optional(),
    operationId: opIdField
  }, (a) => service.duplicatePresentation(a));

  reg('export_presentation', 'Export active presentation as pptx, pdf, svg, or json.', {
    format: z.enum(['pptx', 'pdf', 'svg', 'image', 'png', 'json']).default('pptx'),
    slideIndex: z.number().int().min(0).optional(),
    includeBase64: z.boolean().optional()
  }, (a) => service.exportPresentation(a));

  reg('import_presentation', 'Import a presentation from JSON, Markdown outline, or PPTX base64 payload.', {
    format: z.enum(['json', 'slidebeta', 'markdown', 'pptx']).default('json'),
    content: z.string().optional(),
    dataBase64: z.string().optional(),
    name: z.string().optional(),
    operationId: opIdField
  }, (a) => service.importPresentation(a));

  // ==================== MODULE B: SLIDE MANAGEMENT ====================
  reg('create_slide', 'Create a slide with an optional layout, title, body, notes and background. Layouts are in get_slide_layouts; to build whole slides with charts, tables and cards use create_slides_from_json.', {
    title: z.string().optional(),
    body: z.string().optional().describe('One line is a paragraph, several lines are bullets. In column layouts put a line with only --- between the columns'),
    layout: z.string().optional(),
    notes: z.string().optional(),
    insertAt: z.number().int().min(0).optional(),
    background: z.string().optional(),
    operationId: opIdField
  }, (a) => service.createSlide(a));

  reg('delete_slide', 'Delete a slide by index or slide_id (requires destructive authorization policy).', {
    slideRef: slideRefSchema,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteSlide(a));

  reg('duplicate_slide', 'Duplicate an existing slide and insert directly after it.', {
    slideRef: slideRefSchema,
    operationId: opIdField
  }, (a) => service.duplicateSlide(a));

  reg('move_slide', 'Move a slide to a target 0-based index.', {
    slideRef: slideRefSchema,
    toIndex: z.number().int().min(0),
    operationId: opIdField
  }, (a) => service.moveSlide(a));

  reg('reorder_slides', 'Reorder all slides according to an ordered list of slide indices or IDs.', {
    order: z.array(slideRefSchema).min(1),
    operationId: opIdField
  }, (a) => service.reorderSlides(a));

  reg('get_slide', 'Retrieve structured objects, text, background, notes, and layout for a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.getSlide(a));

  reg('get_all_slides', 'Retrieve structured data for every slide in the presentation.', {}, () => service.getAllSlides());

  reg('update_slide', 'Change a slide: title, speaker notes, hidden or shown, its own theme (empty for the deck theme), transition, or background.', {
    slideRef: slideRefSchema,
    title: z.string().optional(),
    notes: z.string().optional(),
    hidden: z.boolean().optional(),
    themeOverride: z.string().optional(),
    transition: z.string().optional().describe('Code or name from list_effects'),
    background: z.string().optional().describe('Colour, gradient, picture address, or "none"'),
    operationId: opIdField
  }, (a) => service.updateSlide(a));

  reg('change_slide_layout', 'Move the title and content boxes of a slide into the places of another layout. Nothing is removed.', {
    slideRef: slideRefSchema,
    layout: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeSlideLayout(a));

  reg('set_slide_background', 'Set the background of one slide or all slides: a colour (#0b1e3d), a gradient (linear-gradient(135deg,#0b1e3d,#2d5bff)), a picture address, or "none" for the theme background.', {
    slideRef: slideRefSchema.optional(),
    background: z.string().min(1),
    applyToAll: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.setSlideBackground({ slideRef: a.slideRef ?? 0, background: a.background, applyToAll: !!a.applyToAll }));

  reg('add_slide_section', 'Add a named presentation section starting at a given slide index.', {
    title: z.string().min(1),
    startSlideIndex: z.number().int().min(0).default(0),
    operationId: opIdField
  }, (a) => service.addSlideSection(a));

  reg('get_slide_sections', 'List presentation sections.', {}, () => service.getSlideSections());

  reg('update_slide_section', 'Rename or remove a section. Its slides stay.', {
    sectionId: z.string().min(1).describe('id or title from get_slide_sections'), title: z.string().optional(), remove: boolOpt, operationId: opIdField
  }, (a) => service.updateSlideSection(a));

  reg('add_comment', 'Add a review comment to a slide, on a spot if x and y are given.', {
    slideRef: slideRefSchema, text: z.string().min(1).max(1000), author: z.string().max(30).optional(), x: numOpt, y: numOpt, operationId: opIdField
  }, (a) => service.addComment(a));

  reg('list_comments', 'List review comments with their replies, on one slide or all.', { slideRef: slideRefSchema.optional(), includeResolved: boolOpt }, (a) => service.listComments(a));

  reg('update_comment', 'Reply to a comment, resolve or reopen it, or remove it.', {
    commentId: z.string().min(3), reply: z.string().max(1000).optional(), resolved: boolOpt, remove: boolOpt, author: z.string().max(30).optional(), operationId: opIdField
  }, (a) => service.updateComment(a));

  // ==================== MODULE C: TEXT MANAGEMENT ====================
  reg('add_text_box', 'Add a text box. Positions are in pixels on a 960 x 540 slide. Lists and Markdown work through format.', {
    slideRef: slideRefSchema,
    text: z.string(),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    fontSize: z.number().min(8).max(120).optional(),
    fontFamily: z.string().optional(),
    color: z.string().optional(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    align: z.enum(['left', 'center', 'right', 'justify']).optional(),
    isHeading: z.boolean().optional(),
    format: textFormat,
    operationId: opIdField
  }, (a) => service.addTextBox(a));

  reg('update_text', 'Replace the words of any text on a slide, including template headings and lists. Size, colours and list style stay. Several texts in one object take one line each.', {
    slideRef: slideRefSchema,
    objectId,
    text: z.string(),
    format: textFormat,
    operationId: opIdField
  }, (a) => service.updateText(a));

  reg('delete_text', 'Delete a text box object from a slide.', {
    slideRef: slideRefSchema,
    objectId,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteText(a));

  reg('format_text', 'Format a text object, or only the words in match: bold, italic, underline, strikethrough, font, size, colour, highlight, alignment, spacing and capitals.', {
    slideRef: slideRefSchema,
    objectId,
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    strikethrough: z.boolean().optional(),
    fontFamily: z.string().optional(),
    fontSize: z.number().min(8).max(120).optional(),
    color: z.string().optional(),
    highlight: z.string().optional(),
    align: z.enum(['left', 'center', 'right', 'justify']).optional(),
    verticalAlign: z.enum(['top', 'middle', 'bottom']).optional(),
    lineHeight: z.number().min(0.5).max(5).optional(),
    letterSpacing: z.string().optional(),
    textTransform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']).optional(),
    match: z.string().optional().describe('Format only these words'),
    operationId: opIdField
  }, (a) => service.formatText(a));

  reg('change_font', 'Change font family on a text object.', {
    slideRef: slideRefSchema,
    objectId,
    fontFamily: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeFont(a));

  reg('change_font_size', 'Change font size (px) on a text object.', {
    slideRef: slideRefSchema,
    objectId,
    fontSize: z.number().min(8).max(120),
    operationId: opIdField
  }, (a) => service.changeFontSize(a));

  reg('change_text_color', 'Change font color (hex/css) on a text object.', {
    slideRef: slideRefSchema,
    objectId,
    color: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeTextColor(a));

  reg('set_text_alignment', 'Set horizontal text alignment.', {
    slideRef: slideRefSchema,
    objectId,
    align: z.enum(['left', 'center', 'right', 'justify']),
    operationId: opIdField
  }, (a) => service.setTextAlignment(a));

  reg('set_paragraph_spacing', 'Set line-height and paragraph bottom spacing.', {
    slideRef: slideRefSchema,
    objectId,
    lineHeight: z.number().min(0.8).max(4).optional(),
    marginBottomPx: z.number().min(0).max(80).optional(),
    operationId: opIdField
  }, (a) => service.setParagraphSpacing(a));

  reg('add_hyperlink', 'Link an object, or words in its text, to a web page, email (mailto:), phone (tel:) or slide (#slide-3; slides count from 1 here, #back returns).', {
    slideRef: slideRefSchema,
    objectId,
    url: z.string().optional(),
    label: z.string().optional().describe('Replace the text with this linked text'),
    match: z.string().optional().describe('Link only these words'),
    remove: boolOpt,
    operationId: opIdField
  }, (a) => service.addHyperlink(a));

  reg('get_slide_text', 'Extract all text and text blocks from a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.getSlideText(a));

  // ==================== MODULE D: OBJECT & SHAPE MANAGEMENT ====================
  reg('add_shape', 'Add one of 140 shapes by gallery name (Heart, Cube, Star, Gear, Flow: decision …) or a common or PowerPoint name (circle, arrow, rightArrow, flowChartDecision). Names are in list_shapes.', {
    slideRef: slideRefSchema,
    shapeType: z.string().default('Rectangle'),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    fill: z.string().optional(),
    stroke: z.string().optional(),
    strokeWidth: z.number().min(0).max(60).optional(),
    text: z.string().optional(),
    format: textFormat,
    color: z.string().optional().describe('Text colour'),
    fontSize: z.number().min(6).max(200).optional(),
    radius: z.number().min(0).max(270).optional(),
    operationId: opIdField
  }, (a) => service.addShape(a));

  reg('update_shape', 'Update fill, stroke, corner radius, or text inside a shape.', {
    slideRef: slideRefSchema,
    objectId,
    fill: z.string().optional(),
    stroke: z.string().optional(),
    strokeWidth: z.number().min(0).max(60).optional(),
    radius: z.number().min(0).max(270).optional(),
    text: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateShape(a));

  reg('list_shapes', 'List the names of the shapes add_shape can draw.', { query: z.string().optional() }, (a) => { const q = String(a.query || '').toLowerCase(), L = shapeNames.filter((n) => n.toLowerCase().includes(q)); const alias = Object.fromEntries(Object.entries(flowNames).filter(([n]) => n.toLowerCase().includes(q))); return { total: L.length, shapes: L, ...(Object.keys(alias).length ? { alsoAccepted: alias } : {}) }; });

  reg('style_object', 'Set the look of one or more objects of any kind: fill (colour, gradient or none), outline, corners, transparency, shadow, glow, soft edges, flip, name, alt text, hidden.', {
    slideRef: slideRefSchema, objectId: objectId.optional(), objectIds: z.array(z.string().min(1)).max(100).optional(),
    fill: color, stroke: z.string().optional().describe('Outline colour, or none'), strokeWidth: z.number().min(0).max(60).optional(), strokeDash: z.enum(['solid', 'dashed', 'dotted']).optional(),
    cornerRadius: z.number().min(0).max(270).optional(), opacity: z.number().min(0).max(1).optional(),
    shadow: z.union([z.boolean(), z.object({ distance: z.number().min(0).max(80), blur: z.number().min(0).max(120), angle: numOpt, color, opacity: z.number().min(0).max(1) }).partial()]).optional().describe('true for a soft shadow, false for none'),
    glow: z.object({ color, size: z.number().min(1).max(120).optional() }).nullable().optional(), softEdge: z.number().min(0).max(80).optional(),
    flipHorizontal: boolOpt, flipVertical: boolOpt, name: z.string().max(80).optional(), altText: z.string().max(1000).optional(), hidden: boolOpt, operationId: opIdField
  }, (a) => service.styleObject(omit(a)));

  reg('add_connector', 'Draw a line or arrow between two objects (from, to) or two points (start, end). Attached ends follow their object when it moves.', {
    slideRef: slideRefSchema, from: z.string().optional().describe('objectId'), to: z.string().optional().describe('objectId'), start: z.object({ x: z.number(), y: z.number() }).optional(), end: z.object({ x: z.number(), y: z.number() }).optional(), fromSide: side, toSide: side, ...lineLook, operationId: opIdField
  }, (a) => service.addConnector(omit(a)));

  reg('style_connector', 'Change the kind, colour, width, dashes or arrowheads of a line.', { slideRef: slideRefSchema, objectId, ...lineLook, operationId: opIdField }, (a) => service.styleConnector(omit(a)));

  reg('list_icons', 'Search the built-in icon library.', { query: z.string().optional(), limit: z.number().int().min(1).max(200).optional() }, (a) => service.searchIcons(a));

  reg('insert_icon', 'Add an icon from the built-in library (list_icons). It takes any colour.', { slideRef: slideRefSchema, name: z.string().min(1), x: numOpt, y: numOpt, size: z.number().min(8).max(540).optional(), color, operationId: opIdField }, (a) => service.insertIcon(a));

  reg('insert_media_file', 'Add a video or sound from a file on this computer (stored in the deck) or an https:// address.', {
    slideRef: slideRefSchema, path: z.string().optional().describe('Full path of an .mp4, .webm, .mov, .mp3, .wav, .m4a or .ogg file'), src: z.string().optional(), kind: z.enum(['video', 'audio']).optional(), x: numOpt, y: numOpt, w: z.number().min(40).optional(), autoplay: boolOpt, loop: boolOpt, muted: boolOpt, operationId: opIdField
  }, (a) => service.insertMediaFile(a));

  reg('delete_object', 'Delete any object from a slide.', {
    slideRef: slideRefSchema,
    objectId,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteObject(a));

  reg('move_object', 'Move an object so its top-left corner is at x, y (slide is 960 x 540 unless resized). Attached connectors follow.', {
    slideRef: slideRefSchema,
    objectId,
    x: z.number(),
    y: z.number(),
    operationId: opIdField
  }, (a) => service.moveObject(a));

  reg('resize_object', 'Resize width and height of an object.', {
    slideRef: slideRefSchema,
    objectId,
    w: z.number().min(8),
    h: z.number().min(8),
    x: z.number().optional(),
    y: z.number().optional(),
    operationId: opIdField
  }, (a) => service.resizeObject(a));

  reg('rotate_object', 'Rotate an object by degrees (0-360).', {
    slideRef: slideRefSchema,
    objectId,
    degrees: z.number(),
    operationId: opIdField
  }, (a) => service.rotateObject(a));

  reg('duplicate_object', 'Duplicate an object on a slide.', {
    slideRef: slideRefSchema,
    objectId,
    offsetX: z.number().optional(),
    offsetY: z.number().optional(),
    operationId: opIdField
  }, (a) => service.duplicateObject(a));

  reg('group_objects', 'Group objects so they move and resize together, the same as Group in the editor.', {
    slideRef: slideRefSchema,
    objectIds: z.array(z.string().min(1)).min(2),
    operationId: opIdField
  }, (a) => service.groupObjects(a));

  reg('ungroup_objects', 'Ungroup grouped objects.', {
    slideRef: slideRefSchema,
    groupId: z.string().optional(),
    objectIds: z.array(z.string().min(1)).optional(),
    operationId: opIdField
  }, (a) => service.ungroupObjects(a));

  reg('align_objects', 'Line up objects with each other, or with the slide. One object alone is aligned with the slide.', {
    slideRef: slideRefSchema,
    objectIds: z.array(z.string()).optional(),
    alignment: z.enum(['left', 'center', 'right', 'top', 'middle', 'bottom']),
    relativeTo: z.enum(['selection', 'slide']).optional(),
    operationId: opIdField
  }, (a) => service.alignObjects(a));

  reg('distribute_objects', 'Evenly distribute 3+ objects horizontally or vertically.', {
    slideRef: slideRefSchema,
    objectIds: z.array(z.string()).optional(),
    axis: z.enum(['horizontal', 'vertical']).default('horizontal'),
    operationId: opIdField
  }, (a) => service.distributeObjects(a));

  reg('reorder_objects', 'Bring an object to the front, send it to the back, or move it one step.', {
    slideRef: slideRefSchema,
    objectId,
    to: z.enum(['front', 'back', 'forward', 'backward']).optional(),
    zIndex: z.number().int().optional().describe('Set a z-index in place of a move'),
    operationId: opIdField
  }, (a) => service.reorderObjects(a));

  reg('get_slide_objects', 'List every object on a slide with its id, kind, place, text and look: text, shapes, pictures, tables, charts, lines, icons, media, groups and what is inside them. inFlow marks template text, which has no position of its own.', {
    slideRef: slideRefSchema
  }, (a) => service.getSlideObjects(a));

  reg('lock_object', 'Lock an object against accidental moves/resizes.', {
    slideRef: slideRefSchema,
    objectId,
    operationId: opIdField
  }, (a) => service.lockObject(a));

  reg('unlock_object', 'Unlock a locked object.', {
    slideRef: slideRefSchema,
    objectId,
    operationId: opIdField
  }, (a) => service.unlockObject(a));

  // ==================== MODULE E: IMAGE MANAGEMENT ====================
  reg('insert_image', 'Add a picture from a file on this computer (path), an https:// address or a data: address.', {
    slideRef: slideRefSchema,
    path: z.string().optional().describe('Full path of a .png, .jpg, .gif, .webp or .svg file'),
    src: z.string().optional(),
    alt: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    fit: z.enum(['contain', 'cover']).optional(),
    operationId: opIdField
  }, (a) => service.insertImage(a));

  reg('replace_image', 'Replace the image source on an existing image object.', {
    slideRef: slideRefSchema,
    objectId,
    path: z.string().optional().describe('Full path of a .png, .jpg, .gif, .webp or .svg file'),
    src: z.string().optional(),
    alt: z.string().optional(),
    operationId: opIdField
  }, (a) => service.replaceImage(a));

  reg('crop_image', 'Crop a picture: percent cut from each side of the whole picture. The frame shrinks to what is kept. All zero removes the crop.', {
    slideRef: slideRefSchema,
    objectId,
    top: z.number().min(0).max(90).optional(),
    right: z.number().min(0).max(90).optional(),
    bottom: z.number().min(0).max(90).optional(),
    left: z.number().min(0).max(90).optional(),
    operationId: opIdField
  }, (a) => service.cropImage(a));

  reg('adjust_image', 'Adjust a picture: brightness, contrast, saturation and opacity in percent (100 is unchanged), grayscale and sepia 0 to 100, blur in pixels, fit, zoom and which part shows.', {
    slideRef: slideRefSchema, objectId, brightness: z.number().min(0).max(300).optional(), contrast: z.number().min(0).max(300).optional(), saturation: z.number().min(0).max(300).optional(), grayscale: z.number().min(0).max(100).optional(), sepia: z.number().min(0).max(100).optional(), blur: z.number().min(0).max(40).optional(), opacity: z.number().min(0).max(100).optional(), fit: z.enum(['contain', 'cover', 'fill']).optional(), zoom: z.number().min(100).max(400).optional(), panX: z.number().min(0).max(100).optional(), panY: z.number().min(0).max(100).optional(), operationId: opIdField
  }, (a) => service.adjustImage(a));

  reg('resize_image', 'Resize an image object.', {
    slideRef: slideRefSchema,
    objectId,
    w: z.number().min(8),
    h: z.number().min(8),
    operationId: opIdField
  }, (a) => service.resizeImage(a));

  reg('move_image', 'Move an image object to X, Y.', {
    slideRef: slideRefSchema,
    objectId,
    x: z.number(),
    y: z.number(),
    operationId: opIdField
  }, (a) => service.moveImage(a));

  reg('delete_image', 'Delete an image object from a slide.', {
    slideRef: slideRefSchema,
    objectId,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteImage(a));

  reg('get_image_metadata', 'Get image alt text, size, embedded status, and bounds.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1)
  }, (a) => service.getImageMetadata(a));

  // ==================== MODULE F: TABLES ====================
  reg('create_table', 'Create an editable table on a slide from a 2D array of strings.', {
    slideRef: slideRefSchema,
    rows: z.array(z.array(z.string())).min(1),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    tableStyle: tableStyleField,
    operationId: opIdField
  }, (a) => service.createTable(a));

  reg('update_table', 'Replace the text of a table. The look of cells that stay is kept; rows and columns are added or removed to fit.', {
    slideRef: slideRefSchema,
    objectId,
    rows: z.array(z.array(z.string())).min(1),
    tableStyle: tableStyleField,
    operationId: opIdField
  }, (a) => service.updateTable(a));

  reg('add_table_row', 'Append or insert a row into a table.', {
    slideRef: slideRefSchema,
    objectId,
    values: z.array(z.string()).optional(),
    atIndex: z.number().int().min(0).optional(),
    operationId: opIdField
  }, (a) => service.addTableRow(a));

  reg('delete_table_row', 'Delete a row from a table.', {
    slideRef: slideRefSchema,
    objectId,
    rowIndex: z.number().int().min(0),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteTableRow(a));

  reg('add_table_column', 'Add a column at the end or at atIndex.', {
    slideRef: slideRefSchema,
    objectId,
    header: z.string().optional(),
    values: z.array(z.string()).optional(),
    atIndex: z.number().int().min(0).optional(),
    operationId: opIdField
  }, (a) => service.addTableColumn(a));

  reg('delete_table_column', 'Delete a column from a table.', {
    slideRef: slideRefSchema,
    objectId,
    colIndex: z.number().int().min(0),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteTableColumn(a));

  reg('merge_table_cells', 'Merge a block of cells into one, or split a merged cell (split: true with startRow and startCol). Rows and columns count from 0.', {
    slideRef: slideRefSchema,
    objectId,
    startRow: z.number().int().min(0),
    startCol: z.number().int().min(0),
    endRow: z.number().int().min(0).optional(),
    endCol: z.number().int().min(0).optional(),
    split: boolOpt,
    operationId: opIdField
  }, (a) => service.mergeTableCells(a));

  reg('update_cell', 'Change one table cell: its text, fill, text colour, bold, italic, alignment or size. Rows and columns count from 0.', {
    slideRef: slideRefSchema,
    objectId,
    rowIndex: z.number().int().min(0),
    colIndex: z.number().int().min(0),
    value: z.string().optional(),
    fill: color, color, bold: boolOpt, italic: boolOpt, align: z.enum(['left', 'center', 'right']).optional(), fontSize: z.number().min(6).max(120).optional(),
    operationId: opIdField
  }, (a) => service.updateCell(a));

  reg('format_table', 'Set the style of a table: preset, header row, banded rows, total row, first and last column, banded columns, borders, header colours, text size and column widths.', {
    slideRef: slideRefSchema,
    objectId,
    tableStyle: tableStyleField,
    headerRow: boolOpt, bandedRows: boolOpt, totalRow: boolOpt, firstColumn: boolOpt, lastColumn: boolOpt, bandedColumns: boolOpt,
    borderColor: z.string().optional(), borderWidth: z.number().min(0).max(12).optional(),
    headerBg: z.string().optional(), headerColor: z.string().optional(), fontSize: z.number().min(6).max(80).optional(),
    columnWidths: z.array(z.number().positive()).optional().describe('One number per column; only their proportions matter'),
    operationId: opIdField
  }, (a) => service.formatTable(a));

  // ==================== MODULE G: CHARTS ====================
  reg('create_chart', 'Add an editable chart. moreSeries adds series 3 to 12 for bar, hbar, line and area.', {
    slideRef: slideRefSchema,
    chartType: z.enum(CHART_TYPES).default('bar'),
    title: z.string().optional(),
    labels: z.array(z.string()).min(1),
    values: z.array(z.number()).min(1),
    series2: z.array(z.number()).nullable().optional(),
    moreSeries: z.array(z.array(z.number())).max(10).optional().describe('Series 3 to 12, one list of numbers each (bar, hbar, line, area)'),
    stacking: z.enum(['none', 'stacked', 'percent']).optional(),
    seriesNames: z.array(z.string()).optional(),
    numberFormat: z.enum(['', 'num', 'usd', 'pct', 'compact', 'sci']).optional(),
    trendline: z.enum(['', 'linear']).optional(),
    yLog: z.boolean().optional(),
    ...chartLook,
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    operationId: opIdField
  }, (a) => service.createChart(a));

  reg('update_chart', 'Update properties, type, or dataset of an existing chart.', {
    slideRef: slideRefSchema,
    objectId,
    title: z.string().optional(),
    chartType: z.enum(CHART_TYPES).optional(),
    labels: z.array(z.string()).optional(),
    values: z.array(z.number()).optional(),
    series2: z.array(z.number()).nullable().optional(),
    moreSeries: z.array(z.array(z.number())).max(10).optional().describe('Series 3 to 12, one list of numbers each (bar, hbar, line, area)'),
    stacking: z.enum(['none', 'stacked', 'percent']).optional(),
    seriesNames: z.array(z.string()).optional(),
    numberFormat: z.enum(['', 'num', 'usd', 'pct', 'compact', 'sci']).optional(),
    trendline: z.enum(['', 'linear']).optional(),
    yLog: z.boolean().optional(),
    ...chartLook,
    operationId: opIdField
  }, (a) => service.updateChart(a));

  reg('delete_chart', 'Delete a chart object from a slide.', {
    slideRef: slideRefSchema,
    objectId,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteChart(a));

  reg('update_chart_data', 'Update labels and numeric series values on an existing chart.', {
    slideRef: slideRefSchema,
    objectId,
    labels: z.array(z.string()).min(1),
    values: z.array(z.number()).min(1),
    series2: z.array(z.number()).nullable().optional(),
    moreSeries: z.array(z.array(z.number())).max(10).optional().describe('Series 3 to 12, one list of numbers each (bar, hbar, line, area)'),
    seriesNames: z.array(z.string()).optional(),
    operationId: opIdField
  }, (a) => service.updateChartData(a));

  reg('change_chart_type', 'Switch chart type while preserving underlying data.', {
    slideRef: slideRefSchema,
    objectId,
    chartType: z.enum(CHART_TYPES),
    operationId: opIdField
  }, (a) => service.changeChartType(a));

  reg('format_chart', 'Change how a chart looks: title, number format, colours, legend, gridlines, labels, axis titles, stacking, second axis, trendline, log axis, data table, error bars.', {
    slideRef: slideRefSchema,
    objectId,
    title: z.string().optional(),
    numberFormat: z.enum(['', 'num', 'usd', 'pct', 'compact', 'sci']).optional(),
    trendline: z.enum(['', 'linear']).optional(),
    yLog: z.boolean().optional(),
    stacking: z.enum(['none', 'stacked', 'percent']).optional(),
    ...chartLook,
    operationId: opIdField
  }, (a) => service.formatChart(a));

  reg('get_chart_data', 'Inspect underlying chart dataset, type, and options.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1)
  }, (a) => service.getChartData(a));

  // ==================== MODULE H: DESIGN & THEMES ====================
  reg('list_themes', 'List the 73 built-in themes with their colours, the themes made in this deck, and the colours and fonts in use.', {}, () => service.listThemes());

  reg('apply_theme', 'Use a theme for the whole deck, by id or name from list_themes, or one made with create_theme.', {
    themeId: z.string().min(1),
    clearSlideThemes: boolOpt.describe('Also remove themes set on single slides'),
    operationId: opIdField
  }, (a) => service.applyTheme(a));

  reg('create_theme', 'Make a theme from four colours: background (or a gradient), text and two accents. apply: true uses it at once.', {
    id: z.string().optional(),
    name: z.string().min(1),
    bg: z.string().optional(),
    fg: z.string().optional(),
    ac: z.string().optional(),
    ac2: z.string().optional(),
    apply: boolOpt,
    operationId: opIdField
  }, (a) => service.createTheme(a));

  reg('update_theme', 'Change a theme made with create_theme.', {
    themeId: z.string().min(1),
    name: z.string().optional(),
    bg: z.string().optional(),
    fg: z.string().optional(),
    ac: z.string().optional(),
    ac2: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateTheme(a));

  reg('set_theme_colors', 'Change the colours of this deck: accents (ac, ac2), text (fg), background (bg).', {
    ac: z.string().optional(),
    ac2: z.string().optional(),
    fg: z.string().optional(),
    bg: z.string().optional(),
    operationId: opIdField
  }, (a) => service.setThemeColors(a));

  reg('set_theme_fonts', 'Set the heading and body fonts of the whole deck. Any font on the computer works, for example Avenir Next.', {
    headingFont: z.string().optional(),
    bodyFont: z.string().optional(),
    operationId: opIdField
  }, (a) => service.setThemeFonts(a));

  reg('get_slide_layouts', 'List available Slide Master layouts and placeholder bounding boxes.', {}, () => service.getSlideLayouts());

  reg('apply_slide_layout', 'Apply a master layout preset to a slide.', {
    slideRef: slideRefSchema,
    layout: z.string().min(1),
    operationId: opIdField
  }, (a) => service.applySlideLayout(a));

  // ==================== MODULE I: ANIMATIONS & TRANSITIONS ====================
  reg('add_animation', 'Animate an object, by code or name from list_effects: 86 entrance, emphasis, exit and motion effects such as Fade, Fly in, Zoom, Wipe, Pulse.', {
    slideRef: slideRefSchema,
    objectId,
    effect: z.string().default('fd'),
    trigger: z.enum(['click', 'with', 'after']).default('click'),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.addAnimation(a));

  reg('update_animation', 'Update animation effect or timing on an animated object.', {
    slideRef: slideRefSchema,
    objectId,
    effect: z.string().optional(),
    trigger: z.enum(['click', 'with', 'after']).optional(),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateAnimation(a));

  reg('delete_animation', 'Remove animation from an object.', {
    slideRef: slideRefSchema,
    objectId,
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteAnimation(a));

  reg('reorder_animations', 'Reorder animation sequence steps across animated objects on a slide.', {
    slideRef: slideRefSchema,
    objectOrder: z.array(z.string().min(1)).min(1),
    operationId: opIdField
  }, (a) => service.reorderAnimations(a));

  reg('set_animation_timing', 'Configure animation trigger mode, delay, duration, and repeat count.', {
    slideRef: slideRefSchema,
    objectId,
    trigger: z.enum(['click', 'with', 'after']).optional(),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.setAnimationTiming(a));

  reg('add_transition', 'Set how a slide, or every slide, comes in, by code or name from list_effects: 61 transitions such as Fade, Push, Morph, none.', {
    slideRef: slideRefSchema.optional(),
    transition: z.string().default('fd'),
    duration: z.number().min(0.1).max(5).optional(),
    applyToAll: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.addTransition({ slideRef: a.slideRef ?? 0, transition: a.transition, duration: a.duration, applyToAll: !!a.applyToAll }));

  reg('update_transition', 'Update slide transition effect and duration.', {
    slideRef: slideRefSchema.optional(),
    transition: z.string().min(1),
    duration: z.number().min(0.1).max(5).optional(),
    applyToAll: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.updateTransition({ slideRef: a.slideRef ?? 0, transition: a.transition, duration: a.duration, applyToAll: !!a.applyToAll }));

  reg('preview_animation', 'Compute deterministic animation timeline execution schedule for a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.previewAnimation(a));

  reg('get_animation_sequence', 'Inspect ordered animation timeline cues on a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.getAnimationSequence(a));

  reg('list_effects', 'List animation effects and slide transitions with their codes and names.', { kind: z.enum(['animations', 'transitions']).optional(), query: z.string().optional() }, (a) => {
    const q = String(a.query || '').toLowerCase(), hit = (t) => t.toLowerCase().includes(q);
    return { ...(a.kind !== 'transitions' ? { animations: Object.entries(ANIMATION_EFFECTS).filter(([c, v]) => hit(`${c} ${v.label} ${v.category}`)).map(([code, v]) => ({ code, ...v })) } : {}), ...(a.kind !== 'animations' ? { transitions: Object.entries(TRANSITION_EFFECTS).filter(([c, n]) => hit(`${c} ${n}`)).map(([code, label]) => ({ code, label })) } : {}) };
  });

  // ==================== MODULE J: EXPORT & VALIDATION ====================
  reg('export_to_pptx', 'Make a simple editable .pptx without a window. When SlideBeta is open use export_from_editor, which keeps fonts, effects, icons, media and exact layout.', {
    includeBase64: z.boolean().optional(),
    fileName: z.string().optional()
  }, (a) => service.exportToPptx(a));

  reg('export_to_pdf', 'Make a simple PDF without a window (basic text and shapes). When SlideBeta is open use export_from_editor for exact pages.', {
    includeBase64: z.boolean().optional(),
    fileName: z.string().optional()
  }, (a) => service.exportToPdf(a));

  reg('export_slide_to_image', 'Draw one slide as a simple SVG without a window. When SlideBeta is open use capture_slides for the real look.', {
    slideRef: slideRefSchema.default(0),
    format: z.enum(['svg', 'png', 'image']).default('svg'),
    includeBase64: z.boolean().optional()
  }, (a) => service.exportSlideToImage(a));

  reg('validate_presentation', 'Run Schema V3 structural, canvas bounds, and broken-asset validation.', {}, () => service.validatePresentation());

  reg('inspect_presentation', 'Perform full inspection: metadata, slide counts, notes coverage, object totals, and validation issues.', {}, () => service.inspectPresentation());

  reg('get_export_status', 'Retrieve latest export job metadata and status.', {}, () => service.getExportStatus());

  reg('export_deck_markdown', 'Export presentation outline, text, and optional speaker notes as clean Markdown.', {
    includeNotes: z.boolean().optional()
  }, (a) => service.exportDeckMarkdown(a));

  // ==================== MODULE K: BATCH, SEARCH, HEALTH & UNDO/REDO ====================
  reg('batch_execute', 'Execute multiple SlideBeta MCP tool calls atomically in one transaction (rolls back the entire deck if any step fails).', {
    steps: z.array(z.object({
      tool: z.string().min(1),
      args: z.record(z.any()).optional(),
      arguments: z.record(z.any()).optional().describe('Same as args')
    }).strict()).min(1).max(40),
    operationId: opIdField
  }, async (a) => {
    const results = [];
    for (let i = 0; i < a.steps.length; i++) {
      const step = { tool: a.steps[i].tool, args: a.steps[i].args || a.steps[i].arguments };
      if (step.tool === 'batch_execute') throw new Error('Nested batch_execute is not permitted');
      const fn = handlersByName.get(step.tool);
      if (!fn) throw new Error(catalog.has(step.tool) ? `Step ${i}: "${step.tool}" acts on the open window, so call it on its own` : `Step ${i}: unknown tool "${step.tool}"`);
      const checked = z.object(catalog.get(step.tool).inputShape).safeParse(step.args || {});
      if (!checked.success) throw new Error(`Step ${i} (${step.tool}): ${checked.error.issues.map((x) => `${x.path.join('.') || 'arguments'} ${x.message}`).join('; ')}`);
      const auth = gateway.authorizeToolCall({ toolName: step.tool, args: step.args || {}, transport: transportName });
      if (!auth.ok) throw new Error(`Step ${i} (${step.tool}): ${auth.code} - ${auth.message}`);
      const r = await fn(checked.data);
      results.push({ step: i, tool: step.tool, ok: true, result: r });
    }
    return { executed: results.length, revision: service.revision, slideCount: service.deck.slides.length, results };
  });

  reg('find_and_replace', 'Search and replace text across all slides and speaker notes (supports dryRun preview and matchCase/wholeWord).', {
    find: z.string().min(1),
    replace: z.string().default(''),
    matchCase: z.boolean().optional(),
    wholeWord: z.boolean().optional(),
    includeNotes: z.boolean().optional(),
    dryRun: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.findAndReplace(a));

  reg('get_deck_health', 'Compute a 0-100 presentation health score (density, missing titles/notes, bounds, broken images) with actionable issues.', {}, () => service.getDeckHealth());

  reg('get_change_history', 'Inspect server-side undo/redo history depth and recent snapshots.', {}, () => service.getChangeHistory());

  reg('undo_last_change', 'Undo the most recent MCP mutation using the server snapshot stack.', {
    operationId: opIdField
  }, () => service.undoLastChange());

  reg('redo_last_change', 'Redo the most recently undone MCP mutation.', {
    operationId: opIdField
  }, () => service.redoLastChange());

  reg('clone_object_to_slide', 'Clone any existing object (text, shape, chart, table, image) to another slide with optional offset.', {
    sourceSlideRef: slideRefSchema,
    objectId,
    targetSlideRef: slideRefSchema,
    dx: z.number().optional(),
    dy: z.number().optional(),
    operationId: opIdField
  }, (a) => service.cloneObjectToSlide(a));

  registerLiveTools({ reg, live, service, link, openEditor });

  reg('find_tools', 'Search every SlideBeta tool by name or purpose and get its input schema. Run what you find with batch_execute if it is not in your tool list.', { query: z.string().optional(), limit: z.number().int().min(1).max(50).default(10) }, (a) => {
    const words = String(a.query || '').toLowerCase().split(/\W+/).filter(Boolean);
    const hits = [...catalog].map(([name, t]) => ({ name, t, score: words.reduce((n, w) => n + (name.includes(w) ? 3 : 0) + (t.description.toLowerCase().includes(w) ? 1 : 0), 0) }))
      .filter((h) => !words.length || h.score).sort((x, y) => y.score - x.score);
    return { total: hits.length, tools: hits.slice(0, a.limit).map(({ name, t }) => ({ name, description: t.description, inputSchema: zodToJsonSchema(z.object(t.inputShape), { $refStrategy: 'none' }) })) };
  });

  return registeredNames;
}

const omit = ({ operationId, ...rest }) => rest;

function clientLabel(auth) {
  const c = (auth && auth.client) || '';
  return { 'claude-code': 'Claude Code', codex: 'Codex', opencode: 'OpenCode' }[c] || (c && c !== 'custom' && c !== 'default' && c !== 'stdio' ? c : 'An agent');
}
