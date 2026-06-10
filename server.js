/* node:sqlite está incluido en Node.js v22.5+ y es estable desde v24.
   No requiere instalar ningún paquete adicional.               */

const { DatabaseSync } = require('node:sqlite');
const express          = require('express');
const path             = require('path');
const fs               = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ─────────────────────────────────────────
   BASE DE DATOS
───────────────────────────────────────── */
const DB_DIR  = path.join(__dirname, 'database');
const DB_PATH = path.join(DB_DIR, 'securevision.db');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

/* ── Creación de tablas ── */
db.exec(`
  CREATE TABLE IF NOT EXISTS camera_types (
    id         TEXT    PRIMARY KEY,
    icon       TEXT    NOT NULL DEFAULT 'bi-camera',
    titulo     TEXT    NOT NULL,
    card_badge TEXT    NOT NULL DEFAULT '',
    card_desc  TEXT    NOT NULL DEFAULT '',
    desc_cat   TEXT    NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    type_id    TEXT    NOT NULL REFERENCES camera_types(id) ON DELETE CASCADE,
    nombre     TEXT    NOT NULL,
    precio     TEXT    NOT NULL DEFAULT '',
    res        TEXT    NOT NULL DEFAULT '',
    vision     TEXT    NOT NULL DEFAULT '',
    extra      TEXT    NOT NULL DEFAULT '',
    badge      TEXT    NOT NULL DEFAULT '',
    img        TEXT    NOT NULL DEFAULT '',
    bc         TEXT    NOT NULL DEFAULT '#00b4d8',
    sort_order INTEGER NOT NULL DEFAULT 0
  );
`);

/* ── Datos iniciales ── */
const rowCount = db.prepare('SELECT COUNT(*) AS c FROM camera_types').get().c;
if (rowCount === 0) {
  seedDefaultData();
  console.log('✓ Base de datos inicializada con datos de fábrica.');
}

/* ─────────────────────────────────────────
   SEED
───────────────────────────────────────── */
function seedDefaultData() {
  const TYPES = [
    { id:'domo',    icon:'bi-camera-video-fill', titulo:'Cámara Domo',         card_badge:'Interior',    card_desc:'Ideal para interiores. Discreta y de gran angular, perfecta para tiendas, oficinas y pasillos.',  desc_cat:'Cobertura de gran angular en interiores con diseño discreto y resistente.',      sort_order:0 },
    { id:'bullet',  icon:'bi-camera-reels-fill', titulo:'Cámara Bullet',       card_badge:'Exterior',    card_desc:'Gran alcance para exteriores. Resistente a la intemperie, visión nocturna IR y 4K.',               desc_cat:'Gran alcance para exteriores con resistencia total a la intemperie.',            sort_order:1 },
    { id:'ptz',     icon:'bi-joystick',          titulo:'Cámara PTZ',          card_badge:'Profesional', card_desc:'Pan-Tilt-Zoom motorizado. Zoom óptico hasta 36×. Ideal para grandes áreas.',                      desc_cat:'Control total pan-tilt-zoom para vigilancia de grandes espacios.',               sort_order:2 },
    { id:'ip',      icon:'bi-wifi',              titulo:'Cámara IP / POE',     card_badge:'Red',         card_desc:'Conectividad de red avanzada. Alimentación y datos por un solo cable.',                            desc_cat:'Conectividad de red con alimentación integrada por un solo cable.',              sort_order:3 },
    { id:'fisheye', icon:'bi-crop',              titulo:'Cámara 360° Fisheye', card_badge:'Vista total', card_desc:'Cobertura total sin puntos ciegos. Perfecta para salas amplias y almacenes.',                      desc_cat:'Cobertura total sin puntos ciegos con una sola cámara instalada.',               sort_order:4 },
    { id:'cctv',    icon:'bi-display',           titulo:'Sistema CCTV / AHD',  card_badge:'Económico',   card_desc:'Sistemas analógicos HD. Excelente costo-beneficio para hogares y negocios.',                      desc_cat:'Sistemas analógicos de alta definición, ideales en relación costo-beneficio.',   sort_order:5 }
  ];

  const PRODUCTS = {
    domo:    [
      { nombre:'Hikvision DS-2CD2347G2-LU', precio:'S/ 220',   res:'4MP ColorVu',       vision:'Color nocturno 40m', extra:'Detección IA · IP67',       badge:'Popular',     img:'images/cameras/domo-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua IPC-HDW3849H-AS-PV',  precio:'S/ 380',   res:'8MP 4K',            vision:'Full-color 40m',     extra:'Alarma activa · IP67',      badge:'4K',          img:'images/cameras/domo-02.jpg', bc:'#1877f2' },
      { nombre:'Uniview IPC3614SB-ADF28KM', precio:'S/ 260',   res:'4MP LightHunter',   vision:'IR 50m',             extra:'Ultra 265 · IP67',          badge:'Nuevo',       img:'images/cameras/domo-03.jpg', bc:'#22c55e' },
      { nombre:'Axis M3106-L Mk II',        precio:'S/ 520',   res:'4MP Lightfinder',   vision:'IR 10m',             extra:'WDR · Audio integrado',     badge:'Premium',     img:'images/cameras/domo-04.jpg', bc:'#f59e0b' },
      { nombre:'Hikvision DS-2CD2T83G2-2I', precio:'S/ 340',   res:'8MP AcuSense',      vision:'IR 60m',             extra:'Detección facial · IP67',   badge:'AcuSense',    img:'images/cameras/domo-05.jpg', bc:'#8b5cf6' },
      { nombre:'Dahua IPC-HDW2849H-S-IL',   precio:'S/ 295',   res:'8MP Dual Light',    vision:'IR + color 30m',     extra:'POE · IP67 · H.265+',       badge:'Dual Light',  img:'images/cameras/domo-06.jpg', bc:'#ec4899' }
    ],
    bullet:  [
      { nombre:'Hikvision DS-2CD2T47G2-L',   precio:'S/ 250',   res:'4MP ColorVu',    vision:'Color nocturno 60m', extra:'IP67 · IK10 · IA',          badge:'Popular',     img:'images/cameras/bullet-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua IPC-HFW3849T1-AS-PV',  precio:'S/ 420',   res:'8MP 4K',         vision:'Full-color 60m',     extra:'Alarma activa · IP67',      badge:'4K',          img:'images/cameras/bullet-02.jpg', bc:'#1877f2' },
      { nombre:'Reolink RLC-810A',            precio:'S/ 290',   res:'8MP 4K',         vision:'IR 30m + color',     extra:'POE · Detección IA',        badge:'Nuevo',       img:'images/cameras/bullet-03.jpg', bc:'#22c55e' },
      { nombre:'Bosch FLEXIDOME 5100i',       precio:'S/ 680',   res:'2MP HDR',        vision:'IR 30m',             extra:'IVA integrado · IP66',      badge:'Premium',     img:'images/cameras/bullet-04.jpg', bc:'#f59e0b' },
      { nombre:'Hikvision DS-2CD2T87G2-L',   precio:'S/ 360',   res:'8MP ColorVu',    vision:'Color nocturno 60m', extra:'IP67 · Detección IA',       badge:'ColorVu',     img:'images/cameras/bullet-05.jpg', bc:'#8b5cf6' },
      { nombre:'Dahua IPC-HFW2549S-S-IL',    precio:'S/ 300',   res:'5MP Dual Light', vision:'IR + color 40m',     extra:'IP67 · H.265+ · POE',       badge:'Dual Light',  img:'images/cameras/bullet-06.jpg', bc:'#ec4899' }
    ],
    ptz:     [
      { nombre:'Hikvision DS-2DE4425IWG-E',   precio:'S/ 1,100', res:'4MP',    vision:'IR 100m · Zoom 25×', extra:'Auto-seguimiento · IP66',   badge:'Popular',  img:'images/cameras/ptz-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua SD49425XB-HNR',          precio:'S/ 1,250', res:'4MP',    vision:'IR 100m · Zoom 25×', extra:'IA avanzada · IP66',        badge:'IA',       img:'images/cameras/ptz-02.jpg', bc:'#8b5cf6' },
      { nombre:'Vivotek SD9388-EHL',           precio:'S/ 2,400', res:'8MP 4K', vision:'IR 100m · Zoom 32×', extra:'IP66 · IK10',               badge:'4K',       img:'images/cameras/ptz-03.jpg', bc:'#1877f2' },
      { nombre:'Axis Q6135-LE',                precio:'S/ 3,800', res:'2MP',    vision:'IR 200m · Zoom 32×', extra:'NEMA 4X · Calefactor',      badge:'Premium',  img:'images/cameras/ptz-04.jpg', bc:'#f59e0b' },
      { nombre:'Hikvision DS-2DE4A425IWG-E',   precio:'S/ 1,350', res:'4MP AI', vision:'IR 100m · Zoom 25×', extra:'Detección facial · IP66',   badge:'AI+',      img:'images/cameras/ptz-05.jpg', bc:'#22c55e' },
      { nombre:'Dahua SD49825XB-HNR',          precio:'S/ 1,980', res:'8MP 4K', vision:'IR 100m · Zoom 25×', extra:'IA 4K · IP66 · Audio',      badge:'4K IA',    img:'images/cameras/ptz-06.jpg', bc:'#ec4899' }
    ],
    ip:      [
      { nombre:'Hikvision DS-2CD2143G2-I',       precio:'S/ 195',   res:'4MP AcuSense',    vision:'IR 40m',             extra:'POE · IP67 · IA',           badge:'Popular',     img:'images/cameras/ip-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua IPC-HFW2849S-S-IL',        precio:'S/ 310',   res:'8MP 4K',          vision:'Color nocturno 30m', extra:'POE · IP67 · Audio',        badge:'4K',          img:'images/cameras/ip-02.jpg', bc:'#1877f2' },
      { nombre:'Reolink RLC-820A',               precio:'S/ 275',   res:'8MP 4K',          vision:'IR 30m + color',     extra:'POE · Detección IA',        badge:'Nuevo',       img:'images/cameras/ip-03.jpg', bc:'#22c55e' },
      { nombre:'Axis P3245-V',                   precio:'S/ 720',   res:'2MP HDTV',        vision:'IR optimizado',      extra:'POE · WDR · Audio',         badge:'Premium',     img:'images/cameras/ip-04.jpg', bc:'#f59e0b' },
      { nombre:'Hikvision DS-2CD2T43G2-4I',      precio:'S/ 230',   res:'4MP AcuSense',    vision:'IR 80m',             extra:'POE · IP67 · H.265+',       badge:'AcuSense',    img:'images/cameras/ip-05.jpg', bc:'#8b5cf6' },
      { nombre:'Uniview IPC3618SE-ADF28KM-WL',   precio:'S/ 380',   res:'8MP LightHunter', vision:'IR + color 50m',     extra:'POE · IP67 · Ultra 265',    badge:'LightHunter', img:'images/cameras/ip-06.jpg', bc:'#ec4899' }
    ],
    fisheye: [
      { nombre:'Hikvision DS-2CD2955FWD-IS',  precio:'S/ 380',   res:'5MP 360°',   vision:'IR 10m',             extra:'IP66 · Audio · MicroSD',    badge:'Popular',  img:'images/cameras/fisheye-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua IPC-EBW81230',          precio:'S/ 590',   res:'12MP 360°',  vision:'Sin IR (interior)',  extra:'WDR · Audio · POE',         badge:'12MP',     img:'images/cameras/fisheye-02.jpg', bc:'#8b5cf6' },
      { nombre:'Vivotek FE9391-EHV',          precio:'S/ 760',   res:'5MP 360°',   vision:'IR 10m · Exterior',  extra:'IP66 · IK10 · POE',         badge:'Nuevo',    img:'images/cameras/fisheye-03.jpg', bc:'#22c55e' },
      { nombre:'Axis M3057-PLVE',             precio:'S/ 950',   res:'6MP 360°',   vision:'IR optimizado',      extra:'POE · Audio · IP52',        badge:'Premium',  img:'images/cameras/fisheye-04.jpg', bc:'#f59e0b' },
      { nombre:'Hikvision DS-2CD63C5G0-IVS',  precio:'S/ 850',   res:'12MP 360°',  vision:'IR 15m · IA',        extra:'Detección inteligente',     badge:'IA',       img:'images/cameras/fisheye-05.jpg', bc:'#1877f2' },
      { nombre:'Dahua IPC-EBW8842P',          precio:'S/ 1,100', res:'4×2MP 360°', vision:'Multi-sensor 30m',   extra:'POE · IP66 · Multi-lente',  badge:'Multi',    img:'images/cameras/fisheye-06.jpg', bc:'#ec4899' }
    ],
    cctv:    [
      { nombre:'Hikvision DS-2CE56D0T-IRMF', precio:'S/ 80',    res:'2MP HD 1080p',   vision:'IR 25m',              extra:'IP66 · TVI / AHD / CVI',  badge:'Popular',  img:'images/cameras/cctv-01.jpg', bc:'#00b4d8' },
      { nombre:'Dahua HAC-HDW1200TLQ-A',     precio:'S/ 95',    res:'2MP Full HD',    vision:'IR 30m · Audio',      extra:'IP67 · HDCVI',            badge:'Audio',    img:'images/cameras/cctv-02.jpg', bc:'#22c55e' },
      { nombre:'Hikvision DS-2CE72DF3T-F',   precio:'S/ 130',   res:'2MP ColorVu',    vision:'Color nocturno 60m',  extra:'IP67 · AHD / TVI',        badge:'Color',    img:'images/cameras/cctv-03.jpg', bc:'#8b5cf6' },
      { nombre:'Kit 8 cámaras + DVR 8ch',    precio:'S/ 1,350', res:'2MP · 1TB HDD',  vision:'IR 30m c/u',          extra:'Instalación incluida',    badge:'Kit',      img:'images/cameras/cctv-04.jpg', bc:'#f59e0b' },
      { nombre:'Dahua XVR5108H-I3',          precio:'S/ 450',   res:'DVR 8 canales',  vision:'IA incorporada',      extra:'H.265+ · 2 HDD',          badge:'DVR IA',   img:'images/cameras/cctv-05.jpg', bc:'#1877f2' },
      { nombre:'Hikvision DS-2CE16D8T-ITE',  precio:'S/ 110',   res:'2MP Ultra LL',   vision:'IR 60m · 0.003 lux',  extra:'IP67 · TVI · Audio',      badge:'Ultra LL', img:'images/cameras/cctv-06.jpg', bc:'#ec4899' }
    ]
  };

  const insType = db.prepare(
    'INSERT INTO camera_types (id, icon, titulo, card_badge, card_desc, desc_cat, sort_order) VALUES (@id, @icon, @titulo, @card_badge, @card_desc, @desc_cat, @sort_order)'
  );
  const insProd = db.prepare(
    'INSERT INTO products (type_id, nombre, precio, res, vision, extra, badge, img, bc, sort_order) VALUES (@type_id, @nombre, @precio, @res, @vision, @extra, @badge, @img, @bc, @sort_order)'
  );

  db.exec('BEGIN TRANSACTION');
  try {
    TYPES.forEach(t => insType.run(t));
    Object.keys(PRODUCTS).forEach(tid => {
      PRODUCTS[tid].forEach((p, i) => insProd.run({ ...p, type_id: tid, sort_order: i }));
    });
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/* ─────────────────────────────────────────
   MIDDLEWARE
───────────────────────────────────────── */
app.use(express.json());
app.use(express.static(path.join(__dirname)));

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
const stmts = {
  allTypes:    db.prepare('SELECT * FROM camera_types ORDER BY sort_order, rowid'),
  typeById:    db.prepare('SELECT * FROM camera_types WHERE id = ?'),
  prodsByType: db.prepare('SELECT * FROM products WHERE type_id = ? ORDER BY sort_order, id'),
  insType:     db.prepare('INSERT INTO camera_types (id, icon, titulo, card_badge, card_desc, desc_cat, sort_order) VALUES (@id, @icon, @titulo, @card_badge, @card_desc, @desc_cat, @sort_order)'),
  updType:     db.prepare('UPDATE camera_types SET icon=@icon, titulo=@titulo, card_badge=@card_badge, card_desc=@card_desc, desc_cat=@desc_cat WHERE id=@id'),
  delType:     db.prepare('DELETE FROM camera_types WHERE id = ?'),
  insProd:     db.prepare('INSERT INTO products (type_id, nombre, precio, res, vision, extra, badge, img, bc, sort_order) VALUES (@type_id, @nombre, @precio, @res, @vision, @extra, @badge, @img, @bc, @sort_order)'),
  updProd:     db.prepare('UPDATE products SET nombre=@nombre, precio=@precio, res=@res, vision=@vision, extra=@extra, badge=@badge, img=@img, bc=@bc WHERE id=@id'),
  delProd:     db.prepare('DELETE FROM products WHERE id = ?'),
  maxSortT:    db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM camera_types'),
  maxSortP:    db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM products WHERE type_id = ?')
};

function mapType(t) {
  return { icon: t.icon, titulo: t.titulo, cardBadge: t.card_badge, cardDesc: t.card_desc, desc: t.desc_cat };
}

function mapProd(p) {
  return { id: p.id, nombre: p.nombre, precio: p.precio, res: p.res, vision: p.vision, extra: p.extra, badge: p.badge, img: p.img, bc: p.bc };
}

function inTransaction(fn) {
  db.exec('BEGIN TRANSACTION');
  try { fn(); db.exec('COMMIT'); }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

/* ─────────────────────────────────────────
   RUTAS API
───────────────────────────────────────── */

/* GET /api/catalog */
app.get('/api/catalog', (req, res) => {
  const catalog = {};
  stmts.allTypes.all().forEach(t => {
    catalog[t.id] = { ...mapType(t), productos: stmts.prodsByType.all(t.id).map(mapProd) };
  });
  res.json(catalog);
});

/* GET /api/types */
app.get('/api/types', (req, res) => {
  res.json(stmts.allTypes.all().map(t => ({
    id: t.id, ...mapType(t), productCount: stmts.prodsByType.all(t.id).length
  })));
});

/* POST /api/types */
app.post('/api/types', (req, res) => {
  const { id, icon, titulo, card_badge = '', card_desc = '', desc_cat = '' } = req.body;
  if (!id || !titulo) return res.status(400).json({ error: 'id y titulo son obligatorios' });
  if (stmts.typeById.get(id)) return res.status(409).json({ error: 'El ID ya existe' });
  try {
    stmts.insType.run({ id, icon: icon || 'bi-camera', titulo, card_badge, card_desc, desc_cat, sort_order: stmts.maxSortT.get().n });
    res.status(201).json({ ok: true, id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* PUT /api/types/:id */
app.put('/api/types/:id', (req, res) => {
  const { icon = 'bi-camera', titulo, card_badge = '', card_desc = '', desc_cat = '' } = req.body;
  if (!titulo) return res.status(400).json({ error: 'titulo es obligatorio' });
  stmts.updType.run({ id: req.params.id, icon, titulo, card_badge, card_desc, desc_cat });
  res.json({ ok: true });
});

/* DELETE /api/types/:id */
app.delete('/api/types/:id', (req, res) => {
  stmts.delType.run(req.params.id);
  res.json({ ok: true });
});

/* GET /api/types/:id/products */
app.get('/api/types/:id/products', (req, res) => {
  res.json(stmts.prodsByType.all(req.params.id).map(mapProd));
});

/* POST /api/types/:id/products */
app.post('/api/types/:id/products', (req, res) => {
  const { nombre, precio = '', res: resolution = '', vision = '', extra = '', badge = '', img = '', bc = '#00b4d8' } = req.body;
  if (!nombre) return res.status(400).json({ error: 'nombre es obligatorio' });
  const result = stmts.insProd.run({
    type_id: req.params.id, nombre, precio, res: resolution, vision, extra, badge, img, bc,
    sort_order: stmts.maxSortP.get(req.params.id).n
  });
  res.status(201).json({ ok: true, id: result.lastInsertRowid });
});

/* PUT /api/products/:id */
app.put('/api/products/:id', (req, res) => {
  const { nombre, precio = '', res: resolution = '', vision = '', extra = '', badge = '', img = '', bc = '#00b4d8' } = req.body;
  if (!nombre) return res.status(400).json({ error: 'nombre es obligatorio' });
  stmts.updProd.run({ id: req.params.id, nombre, precio, res: resolution, vision, extra, badge, img, bc });
  res.json({ ok: true });
});

/* DELETE /api/products/:id */
app.delete('/api/products/:id', (req, res) => {
  stmts.delProd.run(req.params.id);
  res.json({ ok: true });
});

/* POST /api/reset */
app.post('/api/reset', (req, res) => {
  try {
    inTransaction(() => {
      db.exec('DELETE FROM products');
      db.exec('DELETE FROM camera_types');
    });
    seedDefaultData();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ─────────────────────────────────────────
   INICIO
───────────────────────────────────────── */
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔═══════════════════════════════════════════════╗');
  console.log('  ║   SELECTSECURE  —  Servidor iniciado          ║');
  console.log('  ╠═══════════════════════════════════════════════╣');
  console.log(`  ║  Sitio web :  http://localhost:${PORT}/              ║`);
  console.log(`  ║  Panel Admin: http://localhost:${PORT}/admin.html    ║`);
  console.log(`  ║  API REST:    http://localhost:${PORT}/api/catalog   ║`);
  console.log('  ╚═══════════════════════════════════════════════╝');
  console.log('');
});
