import { z } from 'zod';
import { TOOL_PERMISSIONS, PERMISSIONS } from '../gateway/security.js';

const slideRefSchema = z.union([z.number().int().min(0), z.string().min(1)]).describe('0-based slide index or slide_id');
const opIdField = z.string().max(128).optional().describe('Optional idempotency operationId to safely retry without duplicating mutations');
const confirmField = z.boolean().optional().describe('Explicit destructive authorization flag when required by policy');

function okResult(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
  };
}

function errResult(code, message) {
  return {
    isError: true,
    content: [{ type: 'text', text: JSON.stringify({ error: code, message }) }]
  };
}

export function registerAllTools(server, ctx) {
  const { service, gateway, tx, transportName, getAuthContext, syncExternalBeforeRead, notifyMutation } = ctx;
  const registeredNames = [];
  const handlersByName = new Map();

  function reg(name, description, inputShape, handler) {
    registeredNames.push(name);
    handlersByName.set(name, handler);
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
        if (typeof syncExternalBeforeRead === 'function') syncExternalBeforeRead();
        const isMutation = perm !== PERMISSIONS.READ && perm !== PERMISSIONS.EXPORT;
        const result = isMutation
          ? await tx.execute(service, { toolName: name, operationId: args.operationId, fn: () => handler(args) })
          : await handler(args);

        gateway.audit({
          event: 'tool_executed',
          tool: name,
          permission: perm,
          transport: transportName,
          client: authContext?.client || 'local',
          revision: service.revision
        });

        if (isMutation && typeof notifyMutation === 'function') {
          notifyMutation({ toolName: name, revision: service.revision });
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
  reg('create_slide', 'Create a new slide with optional layout, title, body content, and notes.', {
    title: z.string().optional(),
    body: z.string().optional(),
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

  reg('update_slide', 'Update slide title, speaker notes, visibility, theme override, or background.', {
    slideRef: slideRefSchema,
    title: z.string().optional(),
    notes: z.string().optional(),
    hidden: z.boolean().optional(),
    themeOverride: z.string().optional(),
    background: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateSlide(a));

  reg('change_slide_layout', 'Change slide layout template.', {
    slideRef: slideRefSchema,
    layout: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeSlideLayout(a));

  reg('set_slide_background', 'Set solid color or gradient background on one slide or all slides.', {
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

  // ==================== MODULE C: TEXT MANAGEMENT ====================
  reg('add_text_box', 'Insert an editable text box onto a slide.', {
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
    operationId: opIdField
  }, (a) => service.addTextBox(a));

  reg('update_text', 'Update text content inside a text object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    text: z.string(),
    operationId: opIdField
  }, (a) => service.updateText(a));

  reg('delete_text', 'Delete a text box object from a slide.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteText(a));

  reg('format_text', 'Apply rich text formatting (bold, italic, underline, strikethrough, font, size, color, highlight, alignment).', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    strikethrough: z.boolean().optional(),
    fontFamily: z.string().optional(),
    fontSize: z.number().min(8).max(120).optional(),
    color: z.string().optional(),
    highlight: z.string().optional(),
    align: z.enum(['left', 'center', 'right', 'justify']).optional(),
    lineHeight: z.number().optional(),
    letterSpacing: z.string().optional(),
    operationId: opIdField
  }, (a) => service.formatText(a));

  reg('change_font', 'Change font family on a text object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    fontFamily: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeFont(a));

  reg('change_font_size', 'Change font size (px) on a text object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    fontSize: z.number().min(8).max(120),
    operationId: opIdField
  }, (a) => service.changeFontSize(a));

  reg('change_text_color', 'Change font color (hex/css) on a text object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    color: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeTextColor(a));

  reg('set_text_alignment', 'Set horizontal text alignment.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    align: z.enum(['left', 'center', 'right', 'justify']),
    operationId: opIdField
  }, (a) => service.setTextAlignment(a));

  reg('set_paragraph_spacing', 'Set line-height and paragraph bottom spacing.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    lineHeight: z.number().min(0.8).max(4).optional(),
    marginBottomPx: z.number().min(0).max(80).optional(),
    operationId: opIdField
  }, (a) => service.setParagraphSpacing(a));

  reg('add_hyperlink', 'Attach a validated safe URL or internal #slide-N link to a text box.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    url: z.string().min(1),
    label: z.string().optional(),
    operationId: opIdField
  }, (a) => service.addHyperlink(a));

  reg('get_slide_text', 'Extract all text and text blocks from a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.getSlideText(a));

  // ==================== MODULE D: OBJECT & SHAPE MANAGEMENT ====================
  reg('add_shape', 'Add an editable shape (rect, circle, ellipse, diamond, card, pill, etc.) to a slide.', {
    slideRef: slideRefSchema,
    shapeType: z.string().default('rect'),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    fill: z.string().optional(),
    stroke: z.string().optional(),
    text: z.string().optional(),
    radius: z.number().optional(),
    operationId: opIdField
  }, (a) => service.addShape(a));

  reg('update_shape', 'Update fill, stroke, corner radius, or text inside a shape.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    fill: z.string().optional(),
    stroke: z.string().optional(),
    radius: z.number().optional(),
    text: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateShape(a));

  reg('delete_object', 'Delete any object from a slide.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteObject(a));

  reg('move_object', 'Move an object to absolute X, Y coordinates inside the 960x540 canvas.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    x: z.number(),
    y: z.number(),
    operationId: opIdField
  }, (a) => service.moveObject(a));

  reg('resize_object', 'Resize width and height of an object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    w: z.number().min(20),
    h: z.number().min(20),
    x: z.number().optional(),
    y: z.number().optional(),
    operationId: opIdField
  }, (a) => service.resizeObject(a));

  reg('rotate_object', 'Rotate an object by degrees (0-360).', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    degrees: z.number(),
    operationId: opIdField
  }, (a) => service.rotateObject(a));

  reg('duplicate_object', 'Duplicate an object on a slide.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    offsetX: z.number().optional(),
    offsetY: z.number().optional(),
    operationId: opIdField
  }, (a) => service.duplicateObject(a));

  reg('group_objects', 'Group multiple objects under a shared groupId.', {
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

  reg('align_objects', 'Align objects (left, center, right, top, middle, bottom).', {
    slideRef: slideRefSchema,
    objectIds: z.array(z.string()).optional(),
    alignment: z.enum(['left', 'center', 'right', 'top', 'middle', 'bottom']),
    operationId: opIdField
  }, (a) => service.alignObjects(a));

  reg('distribute_objects', 'Evenly distribute 3+ objects horizontally or vertically.', {
    slideRef: slideRefSchema,
    objectIds: z.array(z.string()).optional(),
    axis: z.enum(['horizontal', 'vertical']).default('horizontal'),
    operationId: opIdField
  }, (a) => service.distributeObjects(a));

  reg('reorder_objects', 'Set explicit z-index layer order on an object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    zIndex: z.number().int(),
    operationId: opIdField
  }, (a) => service.reorderObjects(a));

  reg('get_slide_objects', 'List all objects and geometry descriptors on a slide.', {
    slideRef: slideRefSchema
  }, (a) => service.getSlideObjects(a));

  reg('lock_object', 'Lock an object against accidental moves/resizes.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    operationId: opIdField
  }, (a) => service.lockObject(a));

  reg('unlock_object', 'Unlock a locked object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    operationId: opIdField
  }, (a) => service.unlockObject(a));

  // ==================== MODULE E: IMAGE MANAGEMENT ====================
  reg('insert_image', 'Insert an image (safe data:image/* URI or https:// URL) onto a slide.', {
    slideRef: slideRefSchema,
    src: z.string().min(1),
    alt: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    operationId: opIdField
  }, (a) => service.insertImage(a));

  reg('replace_image', 'Replace the image source on an existing image object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    src: z.string().min(1),
    alt: z.string().optional(),
    operationId: opIdField
  }, (a) => service.replaceImage(a));

  reg('crop_image', 'Apply CSS percentage inset crop bounds to an image object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    top: z.number().min(0).max(45).optional(),
    right: z.number().min(0).max(45).optional(),
    bottom: z.number().min(0).max(45).optional(),
    left: z.number().min(0).max(45).optional(),
    operationId: opIdField
  }, (a) => service.cropImage(a));

  reg('resize_image', 'Resize an image object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    w: z.number().min(20),
    h: z.number().min(20),
    operationId: opIdField
  }, (a) => service.resizeImage(a));

  reg('move_image', 'Move an image object to X, Y.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    x: z.number(),
    y: z.number(),
    operationId: opIdField
  }, (a) => service.moveImage(a));

  reg('delete_image', 'Delete an image object from a slide.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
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
    tableStyle: z.string().optional(),
    operationId: opIdField
  }, (a) => service.createTable(a));

  reg('update_table', 'Replace all rows/cells of an existing table.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    rows: z.array(z.array(z.string())).min(1),
    tableStyle: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateTable(a));

  reg('add_table_row', 'Append or insert a row into a table.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    values: z.array(z.string()).optional(),
    atIndex: z.number().int().min(0).optional(),
    operationId: opIdField
  }, (a) => service.addTableRow(a));

  reg('delete_table_row', 'Delete a row from a table.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    rowIndex: z.number().int().min(0),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteTableRow(a));

  reg('add_table_column', 'Append a column to a table.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    header: z.string().optional(),
    values: z.array(z.string()).optional(),
    operationId: opIdField
  }, (a) => service.addTableColumn(a));

  reg('delete_table_column', 'Delete a column from a table.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    colIndex: z.number().int().min(0),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteTableColumn(a));

  reg('merge_table_cells', 'Record merged cell span metadata for a rectangular cell range.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    startRow: z.number().int().min(0),
    startCol: z.number().int().min(0),
    endRow: z.number().int().min(0),
    endCol: z.number().int().min(0),
    operationId: opIdField
  }, (a) => service.mergeTableCells(a));

  reg('update_cell', 'Update text value of a specific table cell.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    rowIndex: z.number().int().min(0),
    colIndex: z.number().int().min(0),
    value: z.string(),
    operationId: opIdField
  }, (a) => service.updateCell(a));

  reg('format_table', 'Apply preset table style and colors.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    tableStyle: z.string().optional(),
    borderColor: z.string().optional(),
    headerBg: z.string().optional(),
    operationId: opIdField
  }, (a) => service.formatTable(a));

  // ==================== MODULE G: CHARTS ====================
  reg('create_chart', 'Insert an editable chart (bar, hbar, line, area, pie, donut, scatter, bubble, histogram, waterfall, combo, heatmap) with optional regression trendline and log scale.', {
    slideRef: slideRefSchema,
    chartType: z.enum(['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'gauge', 'radar', 'funnel', 'scatter', 'bubble', 'histogram', 'waterfall', 'combo', 'heatmap']).default('bar'),
    title: z.string().optional(),
    labels: z.array(z.string()).min(1),
    values: z.array(z.number()).min(1),
    series2: z.array(z.number()).nullable().optional(),
    seriesNames: z.array(z.string()).optional(),
    numberFormat: z.enum(['', 'num', 'usd', 'pct', 'compact', 'sci']).optional(),
    trendline: z.enum(['', 'linear']).optional(),
    yLog: z.boolean().optional(),
    errorBars: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    w: z.number().optional(),
    h: z.number().optional(),
    operationId: opIdField
  }, (a) => service.createChart(a));

  reg('update_chart', 'Update properties, type, or dataset of an existing chart.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    title: z.string().optional(),
    chartType: z.string().optional(),
    labels: z.array(z.string()).optional(),
    values: z.array(z.number()).optional(),
    series2: z.array(z.number()).nullable().optional(),
    numberFormat: z.string().optional(),
    trendline: z.string().optional(),
    yLog: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.updateChart(a));

  reg('delete_chart', 'Delete a chart object from a slide.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    confirm: confirmField,
    operationId: opIdField
  }, (a) => service.deleteChart(a));

  reg('update_chart_data', 'Update labels and numeric series values on an existing chart.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    labels: z.array(z.string()).min(1),
    values: z.array(z.number()).min(1),
    series2: z.array(z.number()).nullable().optional(),
    operationId: opIdField
  }, (a) => service.updateChartData(a));

  reg('change_chart_type', 'Switch chart type while preserving underlying data.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    chartType: z.string().min(1),
    operationId: opIdField
  }, (a) => service.changeChartType(a));

  reg('format_chart', 'Configure chart title, number format, regression trendline, or log axis.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    title: z.string().optional(),
    numberFormat: z.string().optional(),
    trendline: z.string().optional(),
    yLog: z.boolean().optional(),
    operationId: opIdField
  }, (a) => service.formatChart(a));

  reg('get_chart_data', 'Inspect underlying chart dataset, type, and options.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1)
  }, (a) => service.getChartData(a));

  // ==================== MODULE H: DESIGN & THEMES ====================
  reg('list_themes', 'List all 28 built-in themes plus custom themes.', {}, () => service.listThemes());

  reg('apply_theme', 'Apply a theme by themeId across the presentation.', {
    themeId: z.string().min(1),
    operationId: opIdField
  }, (a) => service.applyTheme(a));

  reg('create_theme', 'Create a custom presentation theme.', {
    id: z.string().optional(),
    name: z.string().min(1),
    bg: z.string().optional(),
    fg: z.string().optional(),
    ac: z.string().optional(),
    ac2: z.string().optional(),
    operationId: opIdField
  }, (a) => service.createTheme(a));

  reg('update_theme', 'Update properties on an existing custom theme or override built-in theme copy.', {
    themeId: z.string().min(1),
    name: z.string().optional(),
    bg: z.string().optional(),
    fg: z.string().optional(),
    ac: z.string().optional(),
    ac2: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateTheme(a));

  reg('set_theme_colors', 'Set theme color overrides (accent1, accent2, foreground, background).', {
    ac: z.string().optional(),
    ac2: z.string().optional(),
    fg: z.string().optional(),
    bg: z.string().optional(),
    operationId: opIdField
  }, (a) => service.setThemeColors(a));

  reg('set_theme_fonts', 'Set theme heading & body font pairing.', {
    headingFont: z.string().min(1),
    bodyFont: z.string().min(1),
    operationId: opIdField
  }, (a) => service.setThemeFonts(a));

  reg('get_slide_layouts', 'List available Slide Master layouts and placeholder bounding boxes.', {}, () => service.getSlideLayouts());

  reg('apply_slide_layout', 'Apply a master layout preset to a slide.', {
    slideRef: slideRefSchema,
    layout: z.string().min(1),
    operationId: opIdField
  }, (a) => service.applySlideLayout(a));

  // ==================== MODULE I: ANIMATIONS & TRANSITIONS ====================
  reg('add_animation', 'Attach an actual supported animation effect (fd/fl/zm/bn/wp/sp/rl/epl/espn/egs/ettr/etr/ecl/eul/xds/xfd/xfl/xft/xzm/xsh) to an object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    effect: z.string().default('fd'),
    trigger: z.enum(['click', 'with', 'after']).default('click'),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.addAnimation(a));

  reg('update_animation', 'Update animation effect or timing on an animated object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
    effect: z.string().optional(),
    trigger: z.enum(['click', 'with', 'after']).optional(),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.updateAnimation(a));

  reg('delete_animation', 'Remove animation from an object.', {
    slideRef: slideRefSchema,
    objectId: z.string().min(1),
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
    objectId: z.string().min(1),
    trigger: z.enum(['click', 'with', 'after']).optional(),
    delay: z.number().min(0).max(30).optional(),
    duration: z.number().min(0.1).max(30).optional(),
    repeat: z.string().optional(),
    operationId: opIdField
  }, (a) => service.setAnimationTiming(a));

  reg('add_transition', 'Configure slide transition effect (none/fd/sl/zm/wp/cr/dr/tpush/tsplit/trev/tbars/tshape/tuncov/tcov/tflash/mo).', {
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

  // ==================== MODULE J: EXPORT & VALIDATION ====================
  reg('export_to_pptx', 'Generate an editable OpenXML .pptx presentation archive with slides, charts, tables, images, and speaker notes.', {
    includeBase64: z.boolean().optional(),
    fileName: z.string().optional()
  }, (a) => service.exportToPptx(a));

  reg('export_to_pdf', 'Export the presentation to a multi-page compressed PDF 1.4 document.', {
    includeBase64: z.boolean().optional(),
    fileName: z.string().optional()
  }, (a) => service.exportToPdf(a));

  reg('export_slide_to_image', 'Render a slide to crisp vector SVG image output (and optional base64).', {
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
      args: z.record(z.any()).optional()
    })).min(1).max(40),
    operationId: opIdField
  }, async (a) => {
    const results = [];
    for (let i = 0; i < a.steps.length; i++) {
      const step = a.steps[i];
      if (step.tool === 'batch_execute') throw new Error('Nested batch_execute is not permitted');
      const fn = handlersByName.get(step.tool);
      if (!fn) throw new Error(`Step ${i}: unknown tool "${step.tool}"`);
      const auth = gateway.authorizeToolCall({ toolName: step.tool, args: step.args || {}, transport: transportName });
      if (!auth.ok) throw new Error(`Step ${i} (${step.tool}): ${auth.code} - ${auth.message}`);
      const r = await fn(step.args || {});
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
    objectId: z.string().min(1),
    targetSlideRef: slideRefSchema,
    dx: z.number().optional(),
    dy: z.number().optional(),
    operationId: opIdField
  }, (a) => service.cloneObjectToSlide(a));

  return registeredNames;
}
