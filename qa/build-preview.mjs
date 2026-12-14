// Renders the redesigned homepage sections (header, hero, upload, trust bar)
// from the real theme files into qa/preview/index.html, with stubbed Shopify
// objects. It is a stand-in for `shopify theme dev`, which needs store login.
import { Liquid } from 'liquidjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const qa = path.dirname(fileURLToPath(import.meta.url));
const theme = path.resolve(qa, '..');
const out = path.join(qa, 'preview');
fs.mkdirSync(out, { recursive: true });

const stripSchema = (s) => s.replace(/{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/, '');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
const schemaOf = (file) => {
  const m = fs.readFileSync(file, 'utf8').match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema/);
  return m ? JSON.parse(m[1]) : {};
};
const withDefaults = (schema, settings = {}) => {
  const s = {};
  for (const x of schema.settings || []) if (x.id && 'default' in x) s[x.id] = x.default;
  return Object.assign(s, settings);
};

const engine = new Liquid({
  root: [path.join(theme, 'snippets')], extname: '.liquid', strictFilters: false, strictVariables: false, globals: { template: { name: 'index' }, routes: { root_url: '/', account_login_url: '/account/login', account_url: '/account' }, shop: { name: 'Bella' }, customer: null, request: { page_type: 'index' } },
  fs: {
    readFileSync: (f) => stripSchema(fs.readFileSync(f, 'utf8')),
    readFile: async (f) => stripSchema(fs.readFileSync(f, 'utf8')),
    existsSync: fs.existsSync, exists: async (f) => fs.existsSync(f),
    resolve: (root, file, ext) => path.resolve(root, file.endsWith(ext) ? file : file + ext),
    contains: () => true, dirname: path.dirname, sep: path.sep,
  },
});
engine.registerTag('form', {
  parse(tok, remain) {
    this.tpls = []; const stream = this.liquid.parser.parseStream(remain);
    stream.on('tag:endform', () => stream.stop()).on('template', (t) => this.tpls.push(t)).on('end', () => { throw new Error('form not closed'); });
    stream.start();
  },
  *render(ctx, emitter) { emitter.write('<form>'); yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter); emitter.write('</form>'); },
});
const asset = (n) => '../../assets/' + n;
engine.registerFilter('asset_url', asset);
engine.registerFilter('stylesheet_tag', (u) => `<link rel="stylesheet" href="${u}">`);
engine.registerFilter('image_url', (img) => img && img.src);
engine.registerFilter('image_tag', (src, ...args) => `<img src="${src}" alt="">`);

const index = readJson(path.join(theme, 'templates/index.json'));
const headerGroup = readJson(path.join(theme, 'sections/header-group.json'));
const ctx = {
  template: { name: 'index' }, routes: { root_url: '/', account_login_url: '/account/login', account_url: '/account' },
  shop: { name: 'Bella' }, customer: null, request: { page_type: 'index' },
};

async function renderSection(type, data, id) {
  const file = path.join(theme, 'sections', type + '.liquid');
  const schema = schemaOf(file);
  const blocks = (data.block_order || Object.keys(data.blocks || {})).map((k) => {
    const b = data.blocks[k];
    const bs = (schema.blocks || []).find((x) => x.type === b.type) || {};
    return { id: k, type: b.type, settings: withDefaults(bs, b.settings), shopify_attributes: '' };
  });
  const section = { id: id, settings: withDefaults(schema, data.settings), blocks };
  return engine.parseAndRender(stripSchema(fs.readFileSync(file, 'utf8')), { ...ctx, section });
}

let body = await renderSection('bella-header', headerGroup.sections.header, 'header');
for (const key of index.order) {
  const s = index.sections[key];
  if (s.disabled || !s.type.startsWith('bella-home-hero') && !['bella-photo-upload', 'bella-trust-bar'].includes(s.type)) continue;
  body += await renderSection(s.type, s, key);
}
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bella homepage — local preview</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset('bella.css')}">
</head><body class="template-index" style="background:#F5F1EB">
<main id="MainContent">${body}</main>
<div style="height:200px;display:flex;align-items:center;justify-content:center;color:#8a847b;font:14px Jost,sans-serif;background:#F5F1EB">— existing homepage sections continue here (unchanged) —</div>
<script src="${asset('bella.js')}" defer></script>
</body></html>`;
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('wrote', path.join(out, 'index.html'));
