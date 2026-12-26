import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const PERMISSIONS = {
  READ: 'READ',
  EDIT: 'EDIT',
  CREATE: 'CREATE',
  EXPORT: 'EXPORT',
  DELETE: 'DELETE',
  ADMIN: 'ADMIN'
};

export const TOOL_PERMISSIONS = {
  // A. Presentation
  create_presentation: PERMISSIONS.CREATE,
  open_presentation: PERMISSIONS.EDIT,
  delete_presentation: PERMISSIONS.DELETE,
  set_presentation_properties: PERMISSIONS.EDIT,
  save_presentation: PERMISSIONS.EDIT,
  close_presentation: PERMISSIONS.EDIT,
  get_presentation_info: PERMISSIONS.READ,
  list_presentations: PERMISSIONS.READ,
  duplicate_presentation: PERMISSIONS.CREATE,
  export_presentation: PERMISSIONS.EXPORT,
  import_presentation: PERMISSIONS.CREATE,
  // B. Slides
  create_slide: PERMISSIONS.CREATE,
  delete_slide: PERMISSIONS.DELETE,
  duplicate_slide: PERMISSIONS.CREATE,
  move_slide: PERMISSIONS.EDIT,
  reorder_slides: PERMISSIONS.EDIT,
  get_slide: PERMISSIONS.READ,
  get_all_slides: PERMISSIONS.READ,
  update_slide: PERMISSIONS.EDIT,
  change_slide_layout: PERMISSIONS.EDIT,
  set_slide_background: PERMISSIONS.EDIT,
  add_slide_section: PERMISSIONS.CREATE,
  get_slide_sections: PERMISSIONS.READ,
  update_slide_section: PERMISSIONS.EDIT,
  add_comment: PERMISSIONS.CREATE,
  list_comments: PERMISSIONS.READ,
  update_comment: PERMISSIONS.EDIT,
  // C. Text
  add_text_box: PERMISSIONS.CREATE,
  update_text: PERMISSIONS.EDIT,
  delete_text: PERMISSIONS.DELETE,
  format_text: PERMISSIONS.EDIT,
  change_font: PERMISSIONS.EDIT,
  change_font_size: PERMISSIONS.EDIT,
  change_text_color: PERMISSIONS.EDIT,
  set_text_alignment: PERMISSIONS.EDIT,
  set_paragraph_spacing: PERMISSIONS.EDIT,
  add_hyperlink: PERMISSIONS.EDIT,
  get_slide_text: PERMISSIONS.READ,
  // D. Objects & Shapes
  add_shape: PERMISSIONS.CREATE,
  update_shape: PERMISSIONS.EDIT,
  list_shapes: PERMISSIONS.READ,
  style_object: PERMISSIONS.EDIT,
  add_connector: PERMISSIONS.CREATE,
  style_connector: PERMISSIONS.EDIT,
  list_icons: PERMISSIONS.READ,
  insert_icon: PERMISSIONS.CREATE,
  insert_media_file: PERMISSIONS.CREATE,
  insert_diagram: PERMISSIONS.CREATE,
  delete_object: PERMISSIONS.DELETE,
  move_object: PERMISSIONS.EDIT,
  resize_object: PERMISSIONS.EDIT,
  rotate_object: PERMISSIONS.EDIT,
  duplicate_object: PERMISSIONS.CREATE,
  group_objects: PERMISSIONS.EDIT,
  ungroup_objects: PERMISSIONS.EDIT,
  align_objects: PERMISSIONS.EDIT,
  distribute_objects: PERMISSIONS.EDIT,
  reorder_objects: PERMISSIONS.EDIT,
  get_slide_objects: PERMISSIONS.READ,
  lock_object: PERMISSIONS.EDIT,
  unlock_object: PERMISSIONS.EDIT,
  // E. Images
  insert_image: PERMISSIONS.CREATE,
  replace_image: PERMISSIONS.EDIT,
  crop_image: PERMISSIONS.EDIT,
  adjust_image: PERMISSIONS.EDIT,
  resize_image: PERMISSIONS.EDIT,
  move_image: PERMISSIONS.EDIT,
  delete_image: PERMISSIONS.DELETE,
  get_image_metadata: PERMISSIONS.READ,
  // F. Tables
  create_table: PERMISSIONS.CREATE,
  update_table: PERMISSIONS.EDIT,
  add_table_row: PERMISSIONS.CREATE,
  delete_table_row: PERMISSIONS.DELETE,
  add_table_column: PERMISSIONS.CREATE,
  delete_table_column: PERMISSIONS.DELETE,
  merge_table_cells: PERMISSIONS.EDIT,
  update_cell: PERMISSIONS.EDIT,
  format_table: PERMISSIONS.EDIT,
  // G. Charts
  create_chart: PERMISSIONS.CREATE,
  update_chart: PERMISSIONS.EDIT,
  delete_chart: PERMISSIONS.DELETE,
  update_chart_data: PERMISSIONS.EDIT,
  change_chart_type: PERMISSIONS.EDIT,
  format_chart: PERMISSIONS.EDIT,
  get_chart_data: PERMISSIONS.READ,
  // H. Design & Themes
  list_themes: PERMISSIONS.READ,
  apply_theme: PERMISSIONS.EDIT,
  create_theme: PERMISSIONS.CREATE,
  update_theme: PERMISSIONS.EDIT,
  set_theme_colors: PERMISSIONS.EDIT,
  set_theme_fonts: PERMISSIONS.EDIT,
  get_slide_layouts: PERMISSIONS.READ,
  apply_slide_layout: PERMISSIONS.EDIT,
  // I. Animation & Transitions
  add_animation: PERMISSIONS.CREATE,
  update_animation: PERMISSIONS.EDIT,
  delete_animation: PERMISSIONS.DELETE,
  reorder_animations: PERMISSIONS.EDIT,
  set_animation_timing: PERMISSIONS.EDIT,
  add_transition: PERMISSIONS.EDIT,
  update_transition: PERMISSIONS.EDIT,
  preview_animation: PERMISSIONS.READ,
  list_effects: PERMISSIONS.READ,
  get_animation_sequence: PERMISSIONS.READ,
  // J. Export & Validation
  export_to_pptx: PERMISSIONS.EXPORT,
  export_to_pdf: PERMISSIONS.EXPORT,
  export_slide_to_image: PERMISSIONS.EXPORT,
  export_deck_markdown: PERMISSIONS.EXPORT,
  validate_presentation: PERMISSIONS.READ,
  inspect_presentation: PERMISSIONS.READ,
  get_export_status: PERMISSIONS.READ,
  // K. Productivity, Batch, Health & History
  batch_execute: PERMISSIONS.EDIT,
  find_and_replace: PERMISSIONS.EDIT,
  get_deck_health: PERMISSIONS.READ,
  undo_last_change: PERMISSIONS.EDIT,
  redo_last_change: PERMISSIONS.EDIT,
  get_change_history: PERMISSIONS.READ,
  clone_object_to_slide: PERMISSIONS.CREATE,
  find_tools: PERMISSIONS.READ,
  // L. JSON
  get_presentation_json: PERMISSIONS.READ,
  validate_presentation_json: PERMISSIONS.READ,
  get_json_schema: PERMISSIONS.READ,
  create_slides_from_json: PERMISSIONS.CREATE,
  set_presentation_json: PERMISSIONS.EDIT,
  patch_presentation_json: PERMISSIONS.EDIT,
  // M. The open window and files
  get_editor_status: PERMISSIONS.READ,
  open_editor: PERMISSIONS.EDIT,
  show_slide: PERMISSIONS.READ,
  capture_slides: PERMISSIONS.READ,
  control_slideshow: PERMISSIONS.EDIT,
  undo_in_editor: PERMISSIONS.EDIT,
  list_editor_commands: PERMISSIONS.READ,
  run_editor_command: PERMISSIONS.EDIT,
  read_editor_window: PERMISSIONS.READ,
  fill_editor_dialog: PERMISSIONS.EDIT,
  list_editor_actions: PERMISSIONS.READ,
  run_editor_action: PERMISSIONS.EDIT,
  search_media: PERMISSIONS.READ,
  insert_media: PERMISSIONS.CREATE,
  export_from_editor: PERMISSIONS.EXPORT,
  open_presentation_file: PERMISSIONS.EDIT,
  save_presentation_file: PERMISSIONS.EXPORT
};

export function hashSecret(raw) {
  return crypto.createHash('sha256').update(String(raw)).digest('hex');
}

export class SecurityGateway {
  constructor(stateDir, opts = {}) {
    this.stateDir = stateDir;
    fs.mkdirSync(stateDir, { recursive: true });
    this.policyPath = path.join(stateDir, 'security-policy.json');
    this.auditPath = path.join(stateDir, 'audit.jsonl');
    this.rateBuckets = new Map();
    this.maxRequestBytes = opts.maxRequestBytes || 64 * 1024 * 1024;
    this.policy = this.loadOrInitPolicy();
  }

  loadOrInitPolicy() {
    try {
      if (fs.existsSync(this.policyPath)) {
        const parsed = JSON.parse(fs.readFileSync(this.policyPath, 'utf8'));
        if (parsed && typeof parsed === 'object') return this.normalizePolicy(parsed);
      }
    } catch {
      // ignore corrupt policy & re-init cleanly
    }
    const fresh = this.normalizePolicy({
      destructivePolicy: 'confirm_param', // 'confirm_param' | 'allow' | 'deny'
      rateLimitPerMinute: 600,
      requireHttpAuth: true,
      allowNullFileOrigin: false,
      allowedOrigins: ['http://127.0.0.1', 'http://localhost'],
      tokens: []
    });
    this.persistPolicy(fresh);
    return fresh;
  }

  normalizePolicy(p) {
    return {
      destructivePolicy: ['confirm_param', 'allow', 'deny'].includes(p.destructivePolicy) ? p.destructivePolicy : 'confirm_param',
      rateLimitPerMinute: Math.max(10, Math.min(2000, Number(p.rateLimitPerMinute) || 600)),
      requireHttpAuth: p.requireHttpAuth !== false,
      allowNullFileOrigin: p.allowNullFileOrigin === true,
      allowedOrigins: Array.isArray(p.allowedOrigins) ? p.allowedOrigins : ['http://127.0.0.1', 'http://localhost'],
      tokens: Array.isArray(p.tokens) ? p.tokens : []
    };
  }

  persistPolicy(nextPolicy = this.policy) {
    this.policy = this.normalizePolicy(nextPolicy);
    const tmp = `${this.policyPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.policy, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmp, this.policyPath);
  }

  ensureBootstrapToken() {
    const active = this.policy.tokens.find((t) => !t.revokedAt && (!t.expiresAt || t.expiresAt > Date.now()));
    if (active) return null; // caller only gets plaintext on newly minted tokens
    return this.createToken({
      label: 'Local Agent Default Token',
      client: 'default',
      scopes: [PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE, PERMISSIONS.ADMIN],
      ttlHours: 24 * 365
    });
  }

  createToken({ label = 'Agent Token', client = 'custom', scopes, ttlHours = 720 } = {}) {
    const rawToken = 'sb_mcp_' + crypto.randomBytes(24).toString('hex');
    const id = 'tok_' + crypto.randomBytes(4).toString('hex');
    const validScopes = Array.isArray(scopes) && scopes.length
      ? scopes.filter((s) => Object.values(PERMISSIONS).includes(s))
      : [PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE];
    const now = Date.now();
    const record = {
      id,
      label: String(label).slice(0, 64),
      client: String(client).slice(0, 32),
      scopes: validScopes,
      hash: hashSecret(rawToken),
      preview: rawToken.slice(0, 11) + '…' + rawToken.slice(-4),
      createdAt: now,
      expiresAt: ttlHours > 0 ? now + ttlHours * 3600 * 1000 : null,
      revokedAt: null
    };
    this.policy.tokens.push(record);
    this.persistPolicy();
    this.audit({ event: 'token_created', tokenId: id, client, scopes: validScopes });
    return { token: rawToken, metadata: this.publicTokenMeta(record) };
  }

  publicTokenMeta(r) {
    return {
      id: r.id,
      label: r.label,
      client: r.client,
      scopes: r.scopes,
      preview: r.preview,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
      revokedAt: r.revokedAt,
      active: !r.revokedAt && (!r.expiresAt || r.expiresAt > Date.now())
    };
  }

  listTokens() {
    return this.policy.tokens.map((r) => this.publicTokenMeta(r));
  }

  revokeToken(tokenId) {
    const rec = this.policy.tokens.find((t) => t.id === tokenId);
    if (!rec) return false;
    rec.revokedAt = Date.now();
    this.persistPolicy();
    this.audit({ event: 'token_revoked', tokenId });
    return true;
  }

  verifyBearerHeader(authHeader) {
    if (!authHeader || typeof authHeader !== 'string') {
      return { ok: false, code: 'MISSING_TOKEN', message: 'Authorization Bearer token required' };
    }
    const m = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
    if (!m) {
      return { ok: false, code: 'INVALID_AUTH_HEADER', message: 'Malformed Authorization Bearer header' };
    }
    const candidateHashBuf = Buffer.from(hashSecret(m[1]), 'hex');
    for (const rec of this.policy.tokens) {
      const recBuf = Buffer.from(rec.hash, 'hex');
      if (recBuf.length === candidateHashBuf.length && crypto.timingSafeEqual(recBuf, candidateHashBuf)) {
        if (rec.revokedAt) return { ok: false, code: 'TOKEN_REVOKED', message: 'Token has been revoked' };
        if (rec.expiresAt && rec.expiresAt <= Date.now()) {
          return { ok: false, code: 'TOKEN_EXPIRED', message: 'Token has expired' };
        }
        return { ok: true, tokenId: rec.id, client: rec.client, scopes: new Set(rec.scopes) };
      }
    }
    return { ok: false, code: 'INVALID_TOKEN', message: 'Invalid MCP bearer token' };
  }

  validateHttpOrigin(origin) {
    if (!origin) return true; // Non-browser CLI HTTP clients omit Origin
    if (origin === 'null') return !!this.policy.allowNullFileOrigin; // any sandboxed web page can also send "null", so this is off unless the policy file turns it on
    if (origin === 'slidebeta://app') return true; // SlideBeta for Mac (its page is only ever the bundled app)
    try {
      const u = new URL(origin);
      const base = `${u.protocol}//${u.hostname}`;
      return this.policy.allowedOrigins.some((allowed) => base === allowed || origin === allowed);
    } catch {
      return false;
    }
  }

  /* Stops a web site that points its own name at 127.0.0.1 from talking to the gateway. */
  validateHost(host) {
    return /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i.test(String(host || ''));
  }

  checkRateLimit(key = 'global') {
    const now = Date.now();
    const winStart = now - 60_000;
    const arr = (this.rateBuckets.get(key) || []).filter((ts) => ts >= winStart);
    if (arr.length >= this.policy.rateLimitPerMinute) {
      this.rateBuckets.set(key, arr);
      return { ok: false, limit: this.policy.rateLimitPerMinute, retryAfterMs: Math.max(1000, arr[0] + 60_000 - now) };
    }
    arr.push(now);
    this.rateBuckets.set(key, arr);
    return { ok: true, remaining: this.policy.rateLimitPerMinute - arr.length };
  }

  authorizeToolCall({ toolName, args, authContext, transport = 'stdio' }) {
    const requiredPerm = TOOL_PERMISSIONS[toolName] || PERMISSIONS.EDIT;
    const scopes = (authContext && authContext.scopes)
      ? authContext.scopes
      : new Set([PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE]);

    if (!scopes.has(requiredPerm) && !scopes.has(PERMISSIONS.ADMIN)) {
      this.audit({ event: 'authz_denied', toolName, requiredPerm, transport, client: authContext?.client || 'local' });
      return {
        ok: false,
        code: 'FORBIDDEN_SCOPE',
        message: `Permission ${requiredPerm} required for tool "${toolName}".`
      };
    }

    if (requiredPerm === PERMISSIONS.DELETE) {
      const dp = this.policy.destructivePolicy;
      if (dp === 'deny') {
        this.audit({ event: 'destructive_denied', toolName, transport });
        return {
          ok: false,
          code: 'DESTRUCTIVE_DISABLED',
          message: `Destructive operation "${toolName}" is blocked by security policy ("deny").`
        };
      }
      if (dp === 'confirm_param' && !(args && args.confirm === true) && !(authContext && authContext.confirmDestructive === true)) {
        this.audit({ event: 'destructive_confirmation_required', toolName, transport });
        return {
          ok: false,
          code: 'CONFIRMATION_REQUIRED',
          message: `Destructive operation "${toolName}" requires explicit authorization: re-run with confirm: true once approved.`
        };
      }
    }

    return { ok: true, permission: requiredPerm };
  }

  authorizeResourceRead({ uri, authContext }) {
    if (!String(uri || '').startsWith('presentation://')) {
      return { ok: false, code: 'FORBIDDEN_URI', message: 'Arbitrary filesystem URIs are forbidden.' };
    }
    const scopes = authContext && authContext.scopes;
    if (scopes && !scopes.has(PERMISSIONS.READ) && !scopes.has(PERMISSIONS.ADMIN)) {
      return { ok: false, code: 'FORBIDDEN_SCOPE', message: 'READ permission required for presentation resources.' };
    }
    return { ok: true };
  }

  audit(entry) {
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      ...entry
    });
    try {
      fs.appendFileSync(this.auditPath, line + '\n', 'utf8');
    } catch {
      // avoid breaking tool flow if log directory is read-only
    }
  }

  readAuditTail(limit = 50) {
    try {
      if (!fs.existsSync(this.auditPath)) return [];
      const lines = fs.readFileSync(this.auditPath, 'utf8').trim().split('\n').filter(Boolean);
      return lines.slice(-limit).reverse().map((l) => {
        try { return JSON.parse(l); } catch { return { raw: l }; }
      });
    } catch {
      return [];
    }
  }
}
