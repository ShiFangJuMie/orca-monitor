/**
 * Orca 16-Bit Pixel Studio — Full-Bleed Diegetic Game Engine v4
 *
 * Refinements:
 * 1. Authentic Modern Office Nighttime Lighting:
 *    - Panoramic office windows on the North Wall display live Day sky & clouds / Sunset glow / Night city skyline & moon.
 *    - Indoors, modern overhead linear LED ceiling lights keep the office bright and welcoming at night (smart-office subtle
 *      zone step-down on completely empty desk islands — zero dark dorm-room spotlight circles!).
 * 2. Rich, Lived-In Tech Studio Decor (Never Empty Even With 0–1 Active Tasks):
 *    - Ergonomic charcoal mesh chairs + minimalist clean wooden desks (completely empty when unoccupied; sleek pixel laptop when occupied).
 *    - Multifunction Office Printer/Copier & Filing Station, West Credenza & Air Purifier, Central Eco-Planter & Mobile Scrum Board,
 *      Cat Cushion, Pantry Bistro Bar & Barstools, Lounge Woven Rug, Beanbag Poufs & Floor Lamp, plus a gliding Robot Vacuum!
 */
(function () {
  const TILE = 16;
  const MIN_COLS = 33.0;
  const MIN_ROWS = 21.8;
  const EAST_WING_COLS = 10.4;
  const TICK_MS = 165; // ~6 FPS retro cadence (<0.5% CPU)
  const WALK_SPEED_PX = 6.5;
  const tr = (k, vars) => (window.ORCA_I18N ? window.ORCA_I18N.t(k, vars) : k);

  const SKIN_SWAPS = {
    Pale: {
      '#493e38': '#705e56', '#e9a384': '#fcd6c4', '#fbbf97': '#ffede5', '#e29878': '#cf9d86',
      '#c5896e': '#e1aa91', '#ffd8b2': '#fff6f2', '#84523a': '#ba917e', '#ffa172': '#fff7f4',
      '#403632': '#403632', '#ffc694': '#fff7f4', '#bd8068': '#ba917e', '#5e514c': '#403632'
    },
    Warm: null,
    Tan: {
      '#493e38': '#423732', '#e9a384': '#b67352', '#fbbf97': '#e08d64', '#e29878': '#ac6847',
      '#c5896e': '#8c583f', '#ffd8b2': '#ffa77c', '#84523a': '#84523a', '#ffa172': '#ffa172',
      '#403632': '#403632', '#ffc694': '#ffa172', '#bd8068': '#84523a', '#5e514c': '#403632'
    },
    Deep: {
      '#493e38': '#231e1d', '#e9a384': '#6d4c3d', '#fbbf97': '#875f4c', '#e29878': '#634335',
      '#c5896e': '#52382c', '#ffd8b2': '#996d59', '#84523a': '#4a3228', '#ffa172': '#946854',
      '#403632': '#221e1c', '#ffc694': '#946854', '#bd8068': '#4a3228', '#5e514c': '#221e1c'
    }
  };

  const SKIN_LIST = [
    { key: 'Pale', label: '冷白肤色' },
    { key: 'Warm', label: '暖杏肤色' },
    { key: 'Tan',  label: '小麦肤色' },
    { key: 'Deep', label: '深棕肤色' }
  ];

  const HAIR_STYLES = [
    { key: 'hair_parted',        label: '三七分短发', allowBeard: true  },
    { key: 'hair_high_ponytail', label: '高扎马尾',   allowBeard: false },
    { key: 'hair_mop',           label: '蓬松卷发',   allowBeard: true  },
    { key: 'hair_bob',           label: '齐耳波波头', allowBeard: false },
    { key: 'hair_short',         label: '利落短碎发', allowBeard: true  },
    { key: 'hair_long_waves',    label: '大波浪长发', allowBeard: false },
    { key: 'hair_long_bangs',    label: '斜刘海长发', allowBeard: false },
    { key: 'hair_side_swept',    label: '大背头偏分', allowBeard: true  },
    { key: 'hair_shoulder',      label: '齐肩中长发', allowBeard: false },
    { key: 'hair_bowl_cut',      label: '极客圆盖头', allowBeard: true  },
    { key: 'hair_low_ponytail',  label: '低束马尾',   allowBeard: false },
    { key: 'hair_long',          label: '垂顺长直发', allowBeard: false }
  ];

  const HAIR_COLORS = [
    { label: '曜石黑', h: 230, s: 18, b: -50, c: 15 },
    { label: '深栗棕', h: 24,  s: 46, b: -34, c: 14 },
    { label: '琥珀金', h: 38,  s: 74, b: 12,  c: 14 },
    { label: '银霜白', h: 225, s: 16, b: 38,  c: 14 },
    { label: '红棕铜', h: 14,  s: 62, b: -18, c: 16 },
    { label: '夜靛蓝', h: 245, s: 36, b: -28, c: 16 },
    { label: '莓果紫', h: 318, s: 48, b: -12, c: 16 },
    { label: '暖焦糖', h: 30,  s: 60, b: -8,  c: 14 },
    { label: '冰川青', h: 198, s: 45, b: 18,  c: 14 },
    { label: '烟灰棕', h: 28,  s: 18, b: -16, c: 12 }
  ];

  const ENGINE_PALETTES = {
    antigravity: {
      label: 'Antigravity', short: 'AGY', order: 0,
      dot: '#a855f7', led: '#c084fc', ledDark: '#6b21a8', mat: '#4c1d95', glow: 'rgba(168, 85, 247, 0.32)',
      badgeBg: '#3b0764', badgeFg: '#f3e8ff',
      hues: [272, 286, 260, 296, 266, 280], tieHues: [45, 190, 325]
    },
    claude: {
      label: 'CC', short: 'CC', order: 1,
      dot: '#f97316', led: '#fb923c', ledDark: '#9a3412', mat: '#7c2d12', glow: 'rgba(249, 115, 22, 0.32)',
      badgeBg: '#7c2d12', badgeFg: '#ffedd5',
      hues: [20, 14, 28, 34, 10, 24], tieHues: [45, 210, 160]
    },
    codex: {
      label: 'Codex', short: 'CDX', order: 2,
      dot: '#10b981', led: '#34d399', ledDark: '#065f46', mat: '#064e3b', glow: 'rgba(16, 185, 129, 0.32)',
      badgeBg: '#064e3b', badgeFg: '#d1fae5',
      hues: [158, 148, 168, 140, 162, 152], tieHues: [45, 195, 275]
    },
    gemini: {
      label: 'Gemini', short: 'GEM', order: 3,
      dot: '#0ea5e9', led: '#38bdf8', ledDark: '#075985', mat: '#0c4a6e', glow: 'rgba(14, 165, 233, 0.32)',
      badgeBg: '#0c4a6e', badgeFg: '#e0f2fe',
      hues: [204, 194, 216, 188, 210, 200], tieHues: [42, 340, 165]
    },
    unknown: {
      label: 'Agent', short: 'AGT', order: 9,
      dot: '#94a3b8', led: '#cbd5e1', ledDark: '#334155', mat: '#1e293b', glow: 'rgba(148, 163, 184, 0.24)',
      badgeBg: '#1e293b', badgeFg: '#e2e8f0',
      hues: [215, 200, 230, 190], tieHues: [45, 200]
    }
  };

  const OUTFIT_TEMPLATES = [
    {
      label: '长款风衣 + 高领衫',
      build: (hue) => ({
        top: 'top_turtleneck', topColor: { h: 0, s: 0, b: 36, c: 10 },
        jacket: 'jacket_long_coat', jacketColor: { h: hue, s: 68, b: -6, c: 20 },
        pants: 'pants_jeans', pantsColor: { h: 225, s: 24, b: -38, c: 12 },
        shoes: 'shoes_boots'
      })
    },
    {
      label: '飞行夹克 + 白T',
      build: (hue, fem) => ({
        top: 'top_tshirt', topColor: { h: 0, s: 0, b: 38, c: 10 },
        jacket: 'jacket_bomber', jacketColor: { h: hue, s: 74, b: 8, c: 16 },
        pants: fem ? 'pants_skirt' : 'pants_jeans',
        pantsColor: { h: hue, s: 38, b: -28, c: 12 },
        shoes: 'shoes_sneakers'
      })
    },
    {
      label: '正装西服 + 撞色领带',
      build: (hue, _fem, tieHue) => ({
        full: 'full_suit', fullColor: { h: hue, s: 64, b: -10, c: 18 },
        tie: true, tieColor: { h: tieHue, s: 86, b: 14, c: 16 },
        shoes: 'shoes_boots'
      })
    },
    {
      label: '羽绒马甲 + 浅色长袖',
      build: (hue) => ({
        top: 'top_long_sleeve', topColor: { h: hue, s: 28, b: 28, c: 10 },
        jacket: 'jacket_vest', jacketColor: { h: hue, s: 66, b: -14, c: 20 },
        pants: 'pants_jeans', pantsColor: { h: 215, s: 28, b: -26, c: 10 },
        shoes: 'shoes_sneakers'
      })
    },
    {
      label: '敞怀衬衫 + 深色内搭',
      build: (hue, fem) => ({
        top: 'top_tshirt', topColor: { h: hue, s: 22, b: -34, c: 10 },
        jacket: 'jacket_open_shirt', jacketColor: { h: hue, s: 76, b: 4, c: 16 },
        pants: fem ? 'pants_shorts' : 'pants_jeans',
        pantsColor: { h: 212, s: 32, b: -20, c: 12 },
        shoes: 'shoes_sneakers'
      })
    },
    {
      label: '休闲西装 + 白衬衣',
      build: (hue) => ({
        top: 'top_long_sleeve', topColor: { h: 0, s: 0, b: 38, c: 10 },
        jacket: 'jacket_blazer', jacketColor: { h: hue, s: 72, b: -4, c: 18 },
        pants: 'pants_jeans', pantsColor: { h: 220, s: 30, b: -32, c: 12 },
        shoes: 'shoes_boots'
      })
    },
    {
      label: '高领针织毛衣',
      build: (hue, fem) => ({
        top: 'top_turtleneck', topColor: { h: hue, s: 78, b: -2, c: 18 },
        pants: fem ? 'pants_long_skirt' : 'pants_jeans',
        pantsColor: { h: 230, s: 20, b: -34, c: 12 },
        shoes: 'shoes_boots'
      })
    },
    {
      label: '双排扣干练套装',
      build: (hue) => ({
        full: 'full_business', fullColor: { h: hue, s: 58, b: -12, c: 20 },
        shoes: 'shoes_boots'
      })
    }
  ];

  const BASE_SEAT_TEMPLATE = [
    { id: 'st_1',  cluster: 0, idx: 0, bCol: 2.6,  row: 5.35,  deskCode: 'A1' },
    { id: 'st_2',  cluster: 0, idx: 1, bCol: 6.4,  row: 5.35,  deskCode: 'A2' },
    { id: 'st_3',  cluster: 0, idx: 2, bCol: 2.6,  row: 9.00,  deskCode: 'A3' },
    { id: 'st_4',  cluster: 0, idx: 3, bCol: 6.4,  row: 9.00,  deskCode: 'A4' },

    { id: 'st_5',  cluster: 1, idx: 4, bCol: 12.2, row: 5.35,  deskCode: 'B1' },
    { id: 'st_6',  cluster: 1, idx: 5, bCol: 16.0, row: 5.35,  deskCode: 'B2' },
    { id: 'st_7',  cluster: 1, idx: 6, bCol: 12.2, row: 9.00,  deskCode: 'B3' },
    { id: 'st_8',  cluster: 1, idx: 7, bCol: 16.0, row: 9.00,  deskCode: 'B4' },

    { id: 'st_9',  cluster: 2, idx: 8,  bCol: 2.6,  row: 13.25, deskCode: 'C1' },
    { id: 'st_10', cluster: 2, idx: 9,  bCol: 6.4,  row: 13.25, deskCode: 'C2' },
    { id: 'st_11', cluster: 2, idx: 10, bCol: 2.6,  row: 16.90, deskCode: 'C3' },
    { id: 'st_12', cluster: 2, idx: 11, bCol: 6.4,  row: 16.90, deskCode: 'C4' },

    { id: 'st_13', cluster: 3, idx: 12, bCol: 12.2, row: 13.25, deskCode: 'D1' },
    { id: 'st_14', cluster: 3, idx: 13, bCol: 16.0, row: 13.25, deskCode: 'D2' },
    { id: 'st_15', cluster: 3, idx: 14, bCol: 12.2, row: 16.90, deskCode: 'D3' },
    { id: 'st_16', cluster: 3, idx: 15, bCol: 16.0, row: 16.90, deskCode: 'D4' }
  ];

  const WAITING_REL_SPOTS = [
    { dCol: 4.5, row: 5.5,  dir: 'down', zoneKey: 'zone_pantry_wait' },
    { dCol: 1.7, row: 15.2, dir: 'down', zoneKey: 'zone_lounge_wait' },
    { dCol: 1.8, row: 6.0,  dir: 'down', zoneKey: 'zone_pantry_wait' },
    { dCol: 4.6, row: 18.2, dir: 'down', zoneKey: 'zone_lounge_wait' },
    { dCol: 5.4, row: 7.5,  dir: 'down', zoneKey: 'zone_pantry_wait' },
    { dCol: 7.9, row: 15.0, dir: 'down', zoneKey: 'zone_lounge_wait' },
    { dCol: 2.6, row: 12.3, dir: 'down', zoneKey: 'zone_lounge_wait' },
    { dCol: 8.6, row: 5.0,  dir: 'down', zoneKey: 'zone_pantry_wait' }
  ];

  const DONE_REL_SPOTS = [
    { dCol: 8.1, row: 12.2, dir: 'up',    walkDCols: null,       zoneKey: 'zone_lounge_rest' },
    { dCol: 3.4, row: 7.5,  dir: 'down',  walkDCols: [1.6, 5.2], zoneKey: 'zone_pantry_rest' },
    { dCol: 8.8, row: 7.2,  dir: 'left',  walkDCols: null,       zoneKey: 'zone_pantry_rest' },
    { dCol: 4.4, row: 19.0, dir: 'up',    walkDCols: [2.8, 7.0], zoneKey: 'zone_lounge_rest' },
    { dCol: 1.4, row: 4.9,  dir: 'down',  walkDCols: null,       zoneKey: 'zone_pantry_rest' },
    { dCol: 1.5, row: 12.4, dir: 'down',  walkDCols: null,       zoneKey: 'zone_lounge_rest' },
    { dCol: 6.8, row: 17.6, dir: 'right', walkDCols: null,       zoneKey: 'zone_lounge_rest' },
    { dCol: 2.2, row: 17.6, dir: 'right', walkDCols: null,       zoneKey: 'zone_lounge_rest' }
  ];

  function hash32(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'orca');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function hash2d(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function hslToRgb(h, s, l) {
    if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      t = (t + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const hex2 = (v) => v.toString(16).padStart(2, '0');
  const rgbHex = (r, g, b) => '#' + hex2(r) + hex2(g) + hex2(b);

  function loadRepoPins() {
    try {
      return JSON.parse(localStorage.getItem('orca-repo-hero-pins') || '{}') || {};
    } catch {
      return {};
    }
  }

  class PixelStudio {
    constructor() {
      this.imagesLoaded = false;
      this.imgs = {};
      this.spriteCache = new Map();
      this.charSheetCache = new Map();
      this.recipeCache = new Map();

      this.worldW = Math.round(MIN_COLS * TILE);
      this.worldH = Math.round(MIN_ROWS * TILE);
      this.cols = MIN_COLS;
      this.rows = MIN_ROWS;
      this.zoom = 1;
      this.extraOverflowRows = 0;

      this.partCol = 21.6;
      this.eastStartCol = 22.6;
      this.shiftCol = 0;
      this.studioSeats = [];
      this.stations = [];
      this.windows = [];
      this.decorProps = [];
      this.plants = [];
      this.hoveredStationId = null;
      this.hoveredPropId = null;
      this.hoveredPlantId = null;
      this.hoveredActorId = null;
      this.plantSway = new Map();
      this.plantSpringTimer = null;
      this.staticRoomCanvas = null;

      this.viewportEl = null;
      this.stageTransformEl = null;
      this.worldCanvas = null;
      this.ctx = null;
      this.portraitCanvas = null;
      this.pCtx = null;
      this.overlayEl = null;
      this.hotbarEl = null;
      this.dialogEl = null;
      this.bubbleEls = new Map();
      this.petBubbleEls = new Map();
      this.propBubbleEls = new Map();

      this.propState = {
        flipPage: Number(localStorage.getItem('orca-prop-flip-page') || 0) % 3,
        lampMode: Number(localStorage.getItem('orca-prop-lamp-mode') || 0) % 3,
        vacTurboTicks: 0,
        vacPhaseShift: 0,
        effects: new Map() // propId -> { ticks, maxTicks, quote, roll }
      };

      this.tick = 0;
      this.timer = null;
      this.pausedByUser = localStorage.getItem('orca-office-paused') === '1';
      this.labelMode = localStorage.getItem('orca-office-labels-v3') || 'auto';
      this.charStyle = localStorage.getItem('orca-office-char-style') || 'classic';
      this.floorStyle = localStorage.getItem('orca-office-floor-style') || 'carpet';

      const urlTime = new URLSearchParams(window.location.search).get('time');
      this.timeMode = ['day', 'dusk', 'night', 'auto'].includes(urlTime)
        ? urlTime
        : (localStorage.getItem('orca-office-time-mode') || 'auto');

      this.repoHeroPins = loadRepoPins();
      this.selectedId = null;
      this.dialogOpen = false;
      this.activeFilter = 'all';

      this.firstSnapshot = true;
      this.motionMap = new Map();
      this.taskSeatMap = new Map();
      this.celebratingDone = new Map();

      this.pets = [
        { id: 'golden_dog',  specKey: 'golden_dog',  reactTicks: 0, quoteIdx: 0, quoteText: '' },
        { id: 'tabby_cat',   specKey: 'tabby_cat',   reactTicks: 0, quoteIdx: 0, quoteText: '' },
        { id: 'ragdoll_cat', specKey: 'ragdoll_cat', reactTicks: 0, quoteIdx: 0, quoteText: '' }
      ];

      // Kairosoft Studio Supervisor (Morino Bear) + R&D Floating Stat Bubbles + Bug Squash + Stats
      this.morinoBear = { reactTicks: 0, quoteIdx: 0, quoteText: '', autoAlertCooldown: 10 };
      this.morinoBubbleEl = null;
      this.kairoOrbs = [];
      this.kairoPops = [];
      this.kairoSeededOnce = false;
      this.kairoStats = this.loadKairoStats();

      this.rawData = null;
      this.filteredCols = { waiting: [], working: [], done: [] };
      this.actors = [];
      this.activeDesks = new Map();
      this.engineOverload = {};
      this.telemetry = {
        engines: [],
        waitingCount: 0,
        workingCount: 0,
        subCount: 0,
        doneCount: 0,
        hasDanger: false,
        hasWarning: false,
        tvTag: 'AGY 0% · CC 0%'
      };
    }

    async init() {
      this.viewportEl = document.getElementById('game-viewport');
      this.stageTransformEl = document.getElementById('game-stage-transform');
      this.worldCanvas = document.getElementById('office-canvas');
      this.portraitCanvas = document.getElementById('office-portrait');
      this.overlayEl = document.getElementById('office-overlay');
      this.hotbarEl = document.getElementById('game-hotbar');
      this.dialogEl = document.getElementById('rpg-dialog');
      if (!this.worldCanvas) return;

      this.ctx = this.worldCanvas.getContext('2d');
      if (this.portraitCanvas) {
        this.pCtx = this.portraitCanvas.getContext('2d');
        this.pCtx.imageSmoothingEnabled = false;
      }

      this.bindViewportEvents();
      await this.loadSprites();
      this.imagesLoaded = true;
      this.recomputeWorldGeometry(true);
      this.renderFrame();
      this.syncLoopState();
    }

    bindViewportEvents() {
      if (!this.viewportEl) return;

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.recomputeWorldGeometry(true);
          if (this.rawData) this.rebuildActorsAndUI(true);
          else if (this.imagesLoaded) this.renderFrame();
        }, 70);
      });

      window.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey) e.preventDefault();
      }, { passive: false });

      ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
        window.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
      });

      this.worldCanvas.addEventListener('pointermove', (e) => this.handleCanvasHover(e));
      this.worldCanvas.addEventListener('pointerleave', () => {
        if (this.hoveredStationId || this.hoveredPropId || this.hoveredPlantId || this.hoveredActorId) {
          this.hoveredStationId = null;
          this.hoveredPropId = null;
          this.hoveredPlantId = null;
          this.hoveredActorId = null;
          this.worldCanvas.style.cursor = 'default';
          if (this.imagesLoaded) this.renderFrame();
        }
      });
      this.worldCanvas.addEventListener('click', (e) => this.handleCanvasClick(e));
    }

    getEffectiveDayPeriod() {
      const urlTmode = new URLSearchParams(window.location.search).get('tmode');
      if (!this._tmodeUserChanged && (urlTmode === 'day' || urlTmode === 'dusk' || urlTmode === 'night')) {
        return urlTmode;
      }
      if (this.timeMode === 'day' || this.timeMode === 'dusk' || this.timeMode === 'night') {
        return this.timeMode;
      }
      const now = new Date();
      const hr = now.getHours() + now.getMinutes() / 60;
      if (hr >= 7.5 && hr < 17.5) return 'day';
      if (hr >= 17.5 && hr < 20.5) return 'dusk';
      return 'night';
    }

    recomputeWorldGeometry(forceBake = false) {
      const vw = Math.max(360, window.innerWidth || 1440);
      const vh = Math.max(260, window.innerHeight || 900);

      const minW = MIN_COLS * TILE;
      const minH = (MIN_ROWS + this.extraOverflowRows * 3.8) * TILE;
      const nextZoom = Math.min(vw / minW, vh / minH);
      const nextW = Math.max(Math.round(minW), Math.round(vw / nextZoom));
      const nextH = Math.max(Math.round(minH), Math.round(vh / nextZoom));

      const changed = forceBake || !this.staticRoomCanvas || nextW !== this.worldW || nextH !== this.worldH;
      this.zoom = nextZoom;
      this.worldW = nextW;
      this.worldH = nextH;
      this.cols = this.worldW / TILE;
      this.rows = this.worldH / TILE;

      this.partCol = this.cols - EAST_WING_COLS - 1.0;
      this.eastStartCol = this.partCol + 1.0;
      this.shiftCol = Math.max(0, (this.partCol - 21.6) / 2);

      this.studioSeats = BASE_SEAT_TEMPLATE.map((s) => {
        const col = s.bCol + this.shiftCol;
        return {
          id: s.id,
          cluster: s.cluster,
          idx: s.idx,
          col,
          row: s.row,
          deskX: (col - 0.62) * TILE,
          deskY: (s.row + 0.82) * TILE,
          dir: 'down',
          zoneKey: 'zone_desk',
          zoneVars: { desk: s.deskCode }
        };
      });

      const colsPattern = [2.6, 6.4, 12.2, 16.0].map((c) => c + this.shiftCol);
      for (let r = 0; r < this.extraOverflowRows; r++) {
        const charRow = 20.65 + r * 3.8;
        colsPattern.forEach((col, idx) => {
          this.studioSeats.push({
            id: `ovf_${r}_${idx}`,
            cluster: 4 + r,
            idx: 16 + r * 4 + idx,
            col,
            row: charRow,
            deskX: (col - 0.62) * TILE,
            deskY: (charRow + 0.82) * TILE,
            dir: 'down',
            zoneKey: 'zone_overflow',
            zoneVars: { n: r * 4 + idx + 1 }
          });
        });
      }

      const scPx = Math.round(this.shiftCol * TILE);
      const eastX = Math.round(this.eastStartCol * TILE);
      const loungeWallY = Math.round(8.8 * TILE);
      const arcadeX = Math.round((this.eastStartCol + 8.0) * TILE);
      const arcadeY = loungeWallY + 3;

      // Balanced North Wall Interactive Stations + Panoramic Skyline Windows between them!
      this.stations = [
        {
          id: 'quota_tv',
          x: 46 + scPx,
          y: 3,
          w: 88,
          h: 33,
          titleKey: 'st_tip_tv',
          onClick: () => window.openQuotaModal && window.openQuotaModal()
        },
        {
          id: 'kanban_board',
          x: 168 + scPx,
          y: 4,
          w: 66,
          h: 31,
          titleKey: 'st_tip_kanban',
          onClick: () => window.openKanbanModal && window.openKanbanModal()
        },
        {
          id: 'settings_booth',
          x: 266 + scPx,
          y: 0,
          w: 66,
          h: 38,
          titleKey: 'st_tip_settings',
          onClick: () => window.openSettings && window.openSettings()
        },
        {
          id: 'arcade_cab',
          x: arcadeX,
          y: arcadeY,
          w: 22,
          h: 33,
          titleKey: 'st_tip_arcade',
          onClick: () => window.openArcadeModal && window.openArcadeModal()
        },
        {
          id: 'painting_0',
          artIdx: 0,
          isPainting: true,
          x: eastX + 11,
          y: loungeWallY + 5,
          w: 22,
          h: 18,
          onClick: () => window.openGalleryModal && window.openGalleryModal(0)
        },
        {
          id: 'painting_1',
          artIdx: 1,
          isPainting: true,
          x: eastX + 41,
          y: loungeWallY + 5,
          w: 22,
          h: 18,
          onClick: () => window.openGalleryModal && window.openGalleryModal(1)
        },
        {
          id: 'painting_2',
          artIdx: 2,
          isPainting: true,
          x: eastX + 91,
          y: loungeWallY + 5,
          w: 32,
          h: 18,
          onClick: () => window.openGalleryModal && window.openGalleryModal(2)
        },
        {
          id: 'trophy_cabinet',
          x: 4,
          y: Math.round(7.3 * TILE) - 10,
          w: 22,
          h: 48,
          titleKey: 'st_tip_trophy',
          onClick: () => window.openHallModal && window.openHallModal()
        }
      ];

      this.windows = [
        { id: 'win_0', x: 10 + Math.round(scPx * 0.5), y: 5, w: 30, h: 24, hasMoon: true },
        { id: 'win_1', x: 139 + scPx,                  y: 5, w: 24, h: 24, hasMoon: false },
        { id: 'win_2', x: 239 + scPx,                  y: 5, w: 22, h: 24, hasMoon: false },
        { id: 'win_3', x: eastX + 132,                 y: 5, w: Math.max(20, this.worldW - (eastX + 140)), h: 24, hasMoon: false }
      ];

      const partX = Math.round(this.partCol * TILE);
      const midColPx = Math.round((9.3 + this.shiftCol) * TILE);
      const loungeFloorY = loungeWallY + 32;
      const wy0 = Math.round(7.3 * TILE);
      const prX = partX - 30, prY = Math.round(8.3 * TILE);

      // Interactive Decor Props around the Studio, Pantry & Reading Lounge!
      this.decorProps = [
        { id: 'printer',      x: prX,          y: prY,                      w: 26, h: 28, labelKey: 'prop_printer' },
        { id: 'shredder',     x: prX + 2,      y: prY + 33,                 w: 24, h: 16, labelKey: 'prop_shredder' },
        { id: 'air_purifier', x: midColPx + 4, y: Math.round(4.15 * TILE),  w: 13, h: 18, labelKey: 'prop_purifier' },
        { id: 'flipchart',    x: midColPx + 1, y: Math.round(13.8 * TILE), w: 20, h: 25, labelKey: 'prop_flipchart' },
        { id: 'vending',      x: eastX + 8,  y: 4,        w: 24, h: 33, labelKey: 'prop_vending' },
        { id: 'water_cooler', x: eastX + 36, y: 7,        w: 14, h: 30, labelKey: 'prop_cooler' },
        { id: 'espresso',     x: eastX + 54, y: 8,        w: 48, h: 29, labelKey: 'prop_espresso' },
        { id: 'floor_lamp',   x: eastX + Math.round(2.7 * TILE) - 1, y: loungeFloorY, w: 10, h: 27, labelKey: 'prop_lamp' },
        ...this.windows.filter((w) => w.w >= 14).map((w) => ({
          id: w.id, x: w.x, y: w.y, w: w.w, h: w.h, isWindow: true, labelKey: 'prop_window'
        }))
      ];

      // Interactive Swaying Foliage, Potted Trees, Hanging Ivy & Desert Cactus!
      const dim = (k, fw, fh) => (this.imgs[k] ? { w: this.imgs[k].width, h: this.imgs[k].height } : { w: fw, h: fh });
      const dHang = dim('HANGING_PLANT', 16, 32);
      const dPlant = dim('PLANT', 16, 32);
      const dPlant2 = dim('PLANT_2', 16, 32);
      const dLarge = dim('LARGE_PLANT', 24, 38);
      const dCactus = dim('CACTUS', 16, 28);

      this.plants = [
        { id: 'plant_hanging',  imgKey: 'HANGING_PLANT', x: partX - 18,       y: 2,                         ...dHang,   anchor: 'top',    potRatio: 0.0,  amp: 3.6, zY: 37, labelKey: 'pl_hanging' },
        { id: 'plant_center',   imgKey: 'PLANT',         x: midColPx + 3,     y: Math.round(6.1 * TILE),    ...dPlant,  anchor: 'bottom', potRatio: 0.28, amp: 3.2, zY: Math.round(6.1 * TILE) + dPlant.h, labelKey: 'pl_center' },
        { id: 'plant_west_mid', imgKey: 'PLANT_2',       x: 4,                y: Math.round(13.5 * TILE),   ...dPlant2, anchor: 'bottom', potRatio: 0.30, amp: 3.0, zY: Math.round(13.5 * TILE) + dPlant2.h, labelKey: 'pl_west_mid' },
        { id: 'plant_west_bot', imgKey: 'LARGE_PLANT',   x: 5,                y: Math.round(17.2 * TILE),   ...dLarge,  anchor: 'bottom', potRatio: 0.26, amp: 4.0, zY: Math.round(17.2 * TILE) + dLarge.h, labelKey: 'pl_fig' },
        { id: 'plant_east_bot', imgKey: 'LARGE_PLANT',   x: partX - 30,       y: Math.round(17.2 * TILE),   ...dLarge,  anchor: 'bottom', potRatio: 0.26, amp: 4.0, zY: Math.round(17.2 * TILE) + dLarge.h, labelKey: 'pl_fig' },
        { id: 'plant_lounge',   imgKey: 'PLANT',         x: this.worldW - 22, y: Math.round(14.0 * TILE),   ...dPlant,  anchor: 'bottom', potRatio: 0.28, amp: 3.2, zY: Math.round(14.0 * TILE) + dPlant.h, labelKey: 'pl_lounge' },
        { id: 'plant_cactus',   imgKey: 'CACTUS',        x: eastX + Math.round(0.5 * TILE), y: Math.round(18.0 * TILE), ...dCactus, anchor: 'bottom', potRatio: 0.30, amp: 2.6, isCactus: true, zY: Math.round(18.0 * TILE) + dCactus.h, labelKey: 'pl_cactus' }
      ];

      if (changed && this.worldCanvas) {
        this.worldCanvas.width = this.worldW;
        this.worldCanvas.height = this.worldH;
        this.ctx.imageSmoothingEnabled = false;
        if (this.imagesLoaded) {
          this.bakeStaticRoom();
        }
      }
    }

    loadSprites() {
      const bundle = window.ORCA_PIXEL_ASSETS || {};
      return Promise.all(Object.entries(bundle).map(([key, src]) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { this.imgs[key] = img; resolve(); };
        img.onerror = () => resolve();
        img.src = src;
      })));
    }

    getTintedCanvas(imgKey, opts) {
      const cacheKey = imgKey + '|' + JSON.stringify(opts || {});
      if (this.spriteCache.has(cacheKey)) return this.spriteCache.get(cacheKey);
      const img = this.imgs[imgKey];
      if (!img) return null;

      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const cctx = c.getContext('2d');
      cctx.drawImage(img, 0, 0);
      if (!opts) {
        this.spriteCache.set(cacheKey, c);
        return c;
      }

      const idata = cctx.getImageData(0, 0, c.width, c.height);
      const d = idata.data;
      if (opts.swapMap) {
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 10) continue;
          const rep = opts.swapMap[rgbHex(d[i], d[i + 1], d[i + 2])];
          if (rep) {
            const [nr, ng, nb] = hexToRgb(rep);
            d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
          }
        }
      } else if (opts.h !== undefined) {
        const hNorm = (((opts.h % 360) + 360) % 360) / 360;
        const sNorm = Math.max(0, Math.min(1, (opts.s ?? 50) / 100));
        const bShift = (opts.b ?? 0) / 200;
        const cFactor = (100 + (opts.c ?? 0)) / 100;
        const keepOutline = opts.keepOutline !== false;

        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 10) continue;
          let lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          if (keepOutline && lum < 0.11) {
            d[i] = 20; d[i + 1] = 16; d[i + 2] = 26;
            continue;
          }
          lum = 0.5 + (lum - 0.5) * cFactor + bShift;
          lum = Math.max(0.03, Math.min(0.96, lum));
          const [nr, ng, nb] = hslToRgb(hNorm, sNorm, lum);
          d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
        }
      }
      cctx.putImageData(idata, 0, 0);
      this.spriteCache.set(cacheKey, c);
      return c;
    }

    buildRecipe(task, engineRank) {
      const sig = `${task.id}|${task.engine}|${engineRank}`;
      if (this.recipeCache.has(sig)) return this.recipeCache.get(sig);

      const h = hash32(task.id);
      const pal = ENGINE_PALETTES[task.engine] || ENGINE_PALETTES.unknown;

      const hairIdx = ((h % HAIR_STYLES.length) + engineRank * 5) % HAIR_STYLES.length;
      const outfitIdx = (((h >>> 4) % OUTFIT_TEMPLATES.length) + engineRank * 3) % OUTFIT_TEMPLATES.length;
      const skinObj = SKIN_LIST[((h >>> 8) + engineRank) % SKIN_LIST.length];
      const hairCol = HAIR_COLORS[((h >>> 11) + engineRank * 3) % HAIR_COLORS.length];
      const hue = pal.hues[(engineRank + (h >>> 15)) % pal.hues.length];
      const tieHue = pal.tieHues[(h >>> 18) % pal.tieHues.length];

      const hairDef = HAIR_STYLES[hairIdx];
      const femBody = !hairDef.allowBeard && ((h >>> 3) % 2 === 0);
      const bodyKey = femBody ? 'body_bust' : 'body_flat';
      const eyesStyle = femBody ? 'lashes' : ((h >>> 19) % 3 === 0 ? 'stern' : 'plain');

      const outfitDef = OUTFIT_TEMPLATES[outfitIdx];
      const clothes = outfitDef.build(hue, femBody, tieHue);

      let beard = null, beardLabel = '';
      if (hairDef.allowBeard && (h >>> 21) % 3 === 0) {
        const beards = [
          ['beard_goatee', '山羊胡'],
          ['beard_stubble', '青茬胡'],
          ['beard_full', '络腮胡'],
          ['beard_moustache', '绅士胡']
        ];
        const pick = beards[(h >>> 23) % beards.length];
        beard = pick[0];
        beardLabel = pick[1];
      }

      let shades = null, hat = null, hatColor = null, lanyard = false;
      const accParts = [];
      const accRoll = ((h >>> 25) + engineRank * 2) % 7;
      if (accRoll === 1) { shades = 'shades_glasses'; accParts.push('金丝框眼镜'); }
      else if (accRoll === 2) { shades = 'shades_dark'; accParts.push('酷黑墨镜'); }
      else if (accRoll === 3) { hat = 'hat_badge'; hatColor = { h: hue, s: 68, b: -12, c: 16 }; accParts.push('徽章棒球帽'); }
      else if (accRoll === 4) { hat = 'hat_plain'; hatColor = { h: hue, s: 60, b: -16, c: 16 }; accParts.push('鸭舌帽'); }

      if ((h >>> 28) % 2 === 0 && !clothes.tie) {
        lanyard = true;
        accParts.push('金色工牌');
      }
      if (beardLabel) accParts.unshift(beardLabel);
      if (!accParts.length) accParts.push('清爽无饰');

      const recipe = {
        body: bodyKey,
        skin: skinObj.key,
        skinLabel: skinObj.label,
        eyes: eyesStyle,
        irisColor: { h: hue, s: 70, b: 6, c: 12 },
        hair: hairDef.key,
        hairColor: hairCol,
        hairLabel: `${hairCol.label}${hairDef.label}`,
        beard,
        shades,
        hat,
        hatColor,
        lanyard,
        outfitLabel: outfitDef.label,
        accLabel: accParts.join(' · '),
        ...clothes
      };
      this.recipeCache.set(sig, recipe);
      return recipe;
    }

    getCharacterSheet(actor) {
      if (this.charStyle === 'classic' && actor.hero && window.ORCA_CLASSIC_HEROES) {
        return window.ORCA_CLASSIC_HEROES.getSheet(actor.hero.key);
      }
      const key = `${actor.task.id}|${actor.pose === 'read' ? 1 : 0}|${actor.engineRank}`;
      if (this.charSheetCache.has(key)) return this.charSheetCache.get(key);

      const r = actor.recipe;
      const sheet = document.createElement('canvas');
      sheet.width = 128;
      sheet.height = 96;
      const sctx = sheet.getContext('2d');
      const drawLayer = (imgKey, opts) => {
        if (!imgKey || !this.imgs[imgKey]) return;
        const tc = this.getTintedCanvas(imgKey, opts);
        if (tc) sctx.drawImage(tc, 0, 0);
      };

      const skinSwap = SKIN_SWAPS[r.skin] ? { swapMap: SKIN_SWAPS[r.skin] } : null;
      drawLayer(r.body, skinSwap);
      drawLayer('eye_whites', null);
      drawLayer('eye_iris', r.irisColor);
      const lashKey = r.eyes === 'lashes' ? 'eye_lashes_long' : r.eyes === 'stern' ? 'eye_stern' : 'eye_lashes';
      drawLayer(lashKey, null);

      if (!r.full && r.pants) drawLayer(r.pants, r.pantsColor);
      if (r.full) {
        drawLayer(r.full, r.fullColor);
        if (r.tie) drawLayer('tie_suit', r.tieColor);
      } else if (r.top) {
        drawLayer(r.top, r.topColor);
      }
      if (r.jacket) drawLayer(r.jacket, r.jacketColor);
      if (r.lanyard) drawLayer('lanyard', { h: 45, s: 88, b: 20, c: 20 });
      drawLayer(r.shoes || 'shoes_sneakers', { h: 220, s: 18, b: -36, c: 15 });

      if (r.hair) drawLayer(r.hair, r.hairColor);
      if (r.beard) drawLayer(r.beard, r.hairColor);
      if (r.shades) drawLayer(r.shades, r.shades === 'shades_glasses' ? { h: 40, s: 75, b: 12, c: 20 } : null);
      if (actor.pose === 'read' && !r.shades) drawLayer('prop_read_glasses', null);
      if (r.hat) drawLayer(r.hat, r.hatColor);
      if (actor.pose === 'read') drawLayer('prop_paper', null);

      if (this.charSheetCache.size > 200) {
        this.charSheetCache.delete(this.charSheetCache.keys().next().value);
      }
      this.charSheetCache.set(key, sheet);
      return sheet;
    }

    /**
     * Draw Panoramic Architectural Office Windows (Day Blue Sky & Clouds / Sunset / Night City Skyline!)
     */
    drawPanoramicWindows(ctx, period) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      this.windows.forEach((win, wIdx) => {
        const { x, y, w, h } = win;
        if (w < 14) return;
        // Dark aluminum architectural window frame + sill
        px(x, y, w, h, '#0f1420');
        px(x - 1, y + h, w + 2, 2, '#475569'); // window sill

        const gx = x + 2, gy = y + 2, gw = w - 4, gh = h - 4;
        if (period === 'day') {
          px(gx, gy, gw, gh, '#38bdf8');
          px(gx, gy + Math.floor(gh * 0.45), gw, gh - Math.floor(gh * 0.45), '#7dd3fc');
          // Drifting pixel cloud
          const cx = gx + ((Math.floor(this.tick / 6) + wIdx * 7) % Math.max(4, gw - 8));
          px(cx, gy + 4, 7, 2, '#f8fafc');
          px(cx + 2, gy + 3, 4, 1, '#ffffff');
          // Distant daytime city skyline
          px(gx + 2, gy + gh - 7, 5, 7, '#64748b');
          px(gx + 8, gy + gh - 10, 6, 10, '#475569');
          if (gw > 18) px(gx + 15, gy + gh - 6, 5, 6, '#64748b');
        } else if (period === 'dusk') {
          px(gx, gy, gw, gh, '#9a3412');
          px(gx, gy + 6, gw, gh - 6, '#f97316');
          px(gx, gy + 12, gw, gh - 12, '#fde047');
          // Sunset city silhouette
          px(gx + 2, gy + gh - 8, 5, 8, '#1e1b4b');
          px(gx + 8, gy + gh - 11, 6, 11, '#0f172a');
          if (gw > 18) px(gx + 15, gy + gh - 7, 5, 7, '#1e1b4b');
        } else {
          // Nighttime: Deep starry sky + crescent moon + lit skyscraper windows!
          px(gx, gy, gw, gh, '#090e1f');
          px(gx, gy + 10, gw, gh - 10, '#111c3a');
          if (win.hasMoon) {
            px(gx + gw - 7, gy + 3, 4, 4, '#fef08a');
            px(gx + gw - 6, gy + 3, 3, 2, '#090e1f');
          } else if ((this.tick + wIdx) % 3 !== 0) {
            px(gx + 4, gy + 3, 1, 1, '#e2e8f0');
          }
          // Skyscraper silhouettes + glowing tiny office windows
          px(gx + 1, gy + gh - 9, 6, 9, '#070a14');
          px(gx + 8, gy + gh - 13, 7, 13, '#0b1020');
          px(gx + 3, gy + gh - 7, 1, 1, '#facc15');
          px(gx + 3, gy + gh - 4, 1, 1, '#38bdf8');
          px(gx + 10, gy + gh - 11, 1, 1, '#fde047');
          px(gx + 12, gy + gh - 9, 1, 1, '#facc15');
          px(gx + 10, gy + gh - 6, 1, 1, '#38bdf8');
          if (gw > 18) {
            px(gx + 16, gy + gh - 8, 6, 8, '#070a14');
            px(gx + 18, gy + gh - 6, 1, 1, '#fde047');
          }
        }

        // Sleek window mullion bar & subtle glass diagonal glint
        if (gw >= 20) px(gx + Math.floor(gw / 2), gy, 1, gh, '#1e293b');
        px(gx + 1, gy + 1, 3, 1, 'rgba(255,255,255,0.28)');

        // Interactive Window Effect: Shooting Star at Night/Dusk, Pixel Birds by Day!
        const wEff = this.propState.effects.get(win.id);
        if (wEff && wEff.ticks > 0) {
          const prog = (wEff.maxTicks - wEff.ticks) / wEff.maxTicks;
          const sx = gx + 2 + Math.round(prog * Math.max(4, gw - 6));
          const sy = gy + 2 + Math.round(prog * 8);
          if (period === 'day') {
            px(sx, sy, 2, 1, '#ffffff');
            px(sx + 1, sy + 1, 1, 1, '#e2e8f0');
            if (sx + 4 < gx + gw) px(sx + 4, sy + 2, 2, 1, '#ffffff');
          } else {
            px(sx, sy, 2, 2, '#fef08a');
            px(sx - 2, sy - 1, 2, 1, '#38bdf8');
            px(sx - 4, sy - 2, 2, 1, 'rgba(56, 189, 248, 0.45)');
          }
        }
        if (this.hoveredPropId === win.id) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        }
      });
    }

    drawQuotaTvStation(ctx) {
      const st = this.stations.find((s) => s.id === 'quota_tv');
      if (!st) return;
      const { x, y, w, h } = st;
      const hovered = this.hoveredStationId === 'quota_tv';
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      px(x + 16, 0, 4, y + 2, '#111622');
      px(x + w - 20, 0, 4, y + 2, '#111622');

      px(x + 2, y + h, w - 2, 3, 'rgba(0,0,0,0.38)');
      px(x, y, w, h, hovered ? '#fef08a' : '#0f131f');
      px(x + 1, y + 1, w - 2, h - 2, hovered ? '#4f5d7d' : '#334155');
      px(x + 2, y + 2, w - 4, 2, '#64748b');

      px(x + 4, y + 4, w - 8, h - 9, '#090d16');
      px(x + 5, y + 5, w - 10, h - 11, '#0d1526');

      const dangerBlink = this.telemetry.hasDanger && (this.tick % 2 === 0);
      const sirenCol = dangerBlink
        ? '#ef4444'
        : (this.telemetry.hasWarning ? '#f59e0b' : '#10b981');
      px(x + Math.floor(w / 2) - 5, y - 2, 10, 4, '#0f131f');
      px(x + Math.floor(w / 2) - 4, y - 1, 8, 2, sirenCol);

      const mainRows = this.telemetry.engines.slice(0, 3);
      mainRows.forEach((eng, idx) => {
        const ry = y + 7 + idx * 6;
        px(x + 7, ry, 4, 4, eng.color);

        const pipSlots = Math.min(6, Math.max(3, eng.limit || 5));
        for (let p = 0; p < pipSlots; p++) {
          const px0 = x + 13 + p * 4;
          const lit = p < eng.eff;
          const pCol = lit ? (eng.eff >= eng.limit ? '#ef4444' : eng.color) : '#1e293b';
          px(px0, ry, 3, 4, pCol);
        }

        const barX = x + 37;
        const barW = 24;
        px(barX, ry, barW, 4, '#070a12');
        px(barX + 1, ry + 1, barW - 2, 2, '#172033');
        if (eng.qPct !== null && eng.qPct > 0) {
          const fillW = Math.max(2, Math.round((Math.min(100, eng.qPct) / 100) * (barW - 2)));
          const barCol = eng.qPct >= 88 ? '#ef4444' : eng.qPct >= 75 ? '#f59e0b' : eng.color;
          px(barX + 1, ry + 1, fillW, 2, barCol);
        } else if (eng.eff > 0) {
          const fillW = Math.max(2, Math.round((Math.min(1, eng.eff / eng.limit)) * (barW - 2)));
          px(barX + 1, ry + 1, fillW, 2, eng.color);
        }

        // Crisp in-screen pixel readout right on the CRT glass (no floating HTML text bar!)
        const valTxt = eng.qPct !== null ? `${Math.min(99, eng.qPct)}%` : `${eng.eff}/${eng.limit}`;
        const txtCol = (eng.qPct !== null && eng.qPct >= 88) ? '#fca5a5' : '#cbd5e1';
        this.drawTinyPixelText(ctx, valTxt, x + 64, ry, txtCol);
      });

      px(x + w - 8, y + h - 4, 3, 2, (this.tick % 4 === 0) ? '#38bdf8' : '#22c55e');
    }

    drawKanbanBoardStation(ctx) {
      const st = this.stations.find((s) => s.id === 'kanban_board');
      if (!st) return;
      const { x, y, w, h } = st;
      const hovered = this.hoveredStationId === 'kanban_board';
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      px(x + 2, y + h, w - 2, 3, 'rgba(0,0,0,0.35)');
      px(x, y, w, h, hovered ? '#fef08a' : '#141016');
      px(x + 1, y + 1, w - 2, h - 2, hovered ? '#c28552' : '#9a6238');
      px(x + 2, y + 2, w - 4, 1, '#cfa072');
      px(x + 4, y + 4, w - 8, h - 8, '#182234');

      const colW = Math.floor((w - 12) / 3);
      const colsMeta = [
        { head: '#f59e0b', note: '#fde047', cnt: this.telemetry.waitingCount },
        { head: '#6366f1', note: '#a5b4fc', cnt: this.telemetry.workingCount },
        { head: '#10b981', note: '#6ee7b7', cnt: this.telemetry.doneCount }
      ];

      colsMeta.forEach((cm, cIdx) => {
        const cx = x + 5 + cIdx * (colW + 1);
        if (cIdx > 0) px(cx - 1, y + 5, 1, h - 10, '#293548');
        px(cx + 1, y + 5, colW - 2, 3, cm.head);
        const cards = Math.min(6, cm.cnt);
        for (let k = 0; k < cards; k++) {
          const cardX = cx + 2 + (k % 2) * 7;
          const cardY = y + 10 + Math.floor(k / 2) * 5;
          px(cardX, cardY, 5, 3, cm.note);
        }
      });

      px(x + 14, y + h - 3, w - 28, 2, '#cbd5e1');
    }

    drawSettingsBoothStation(ctx) {
      const st = this.stations.find((s) => s.id === 'settings_booth');
      if (!st) return;
      const { x, y, w, h } = st;
      const hovered = this.hoveredStationId === 'settings_booth';
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      px(x, y, w, h, hovered ? '#fef08a' : '#0f1420');
      px(x + 1, y + 1, w - 2, h - 2, hovered ? '#3b4a66' : '#263247');
      px(x + 2, y + 2, w - 4, 3, '#475569');

      px(x + 4, y + 7, 32, 21, '#090d16');
      px(x + 5, y + 8, 30, 19, '#0f1f2e');
      px(x + 7, y + 10, 10, 15, '#1e293b');
      px(x + 9, y + 12, 6, 2, (this.tick % 2 === 0) ? '#38bdf8' : '#0284c7');
      px(x + 9, y + 16, 6, 2, (this.tick % 3 !== 0) ? '#4ade80' : '#15803d');
      px(x + 9, y + 20, 6, 2, '#a855f7');

      px(x + 19, y + 11, 14, 11, '#06121c');
      for (let i = 0; i < 10; i++) {
        const waveY = y + 16 + Math.round(Math.sin((this.tick + i) * 0.8) * 2);
        px(x + 21 + i, waveY, 1, 2, '#22d3ee');
      }

      px(x + 40, y + 7, 22, 25, '#131926');
      px(x + 41, y + 8, 20, 23, '#334155');
      px(x + 43, y + 10, 7, 6, '#f8fafc');
      px(x + 46, y + 12, 2, 2, '#ef4444');

      const gx = x + 52, gy = y + 10;
      const gearCol = (this.tick % 4 < 2) ? '#fbbf24' : '#f59e0b';
      px(gx + 2, gy, 3, 7, gearCol);
      px(gx, gy + 2, 7, 3, gearCol);
      px(gx + 1, gy + 1, 5, 5, gearCol);
      px(gx + 3, gy + 3, 1, 1, '#1e293b');

      px(x + 44, y + 21, 4, 4, '#22c55e');
      px(x + 50, y + 21, 4, 4, this.pausedByUser ? '#f59e0b' : '#38bdf8');
      px(x + 56, y + 21, 4, 4, '#a855f7');

      px(x + 3, y + h - 5, w - 6, 4, '#1e293b');
      px(x + 4, y + h - 5, w - 8, 1, '#64748b');
    }

    /**
     * Draw Modern Minimalist Studio Workstation (HD-2D Colored Outlines, 5-Tone Wood Ramp & Soft Contact AO):
     * - Unoccupied: 100% clean, empty warm-walnut/oak tabletop with natural wood grain & chamfered corners.
     * - Occupied: Hero opens a sleek 16-bit aluminum laptop centered on the desk + front LED progress bar.
     */
    drawStudioWorkstation(targetCtx, seat, stInfo) {
      const dx = seat.deskX, dy = seat.deskY;
      const px = (x, y, w, h, col) => {
        targetCtx.fillStyle = col;
        targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };

      const occupied = !!stInfo?.active;
      const pal = occupied ? (ENGINE_PALETTES[stInfo.engine] || ENGINE_PALETTES.unknown) : null;

      // Multi-layer elliptical ambient occlusion contact shadow (grounds desk softly into floor)
      px(dx - 3, dy + 16, 44, 5, 'rgba(6, 9, 18, 0.12)');
      px(dx - 1, dy + 16, 40, 4, 'rgba(6, 9, 18, 0.22)');
      px(dx + 2, dy + 17, 34, 3, 'rgba(6, 9, 18, 0.32)');
      if (occupied && pal) {
        px(dx + 3, dy + 16, 32, 4, pal.glow);
      }

      // Colored sel-out walnut outlines (chamfered top corners, zero harsh pure-black box!)
      px(dx + 1, dy, 36, 1, occupied ? '#523321' : '#462b1c');
      px(dx, dy + 1, 38, 13, '#382115');
      px(dx + 1, dy + 14, 36, 1, '#24150e');

      // 5-step hue-shifted warm oak tabletop + subtle organic grain streaks
      px(dx + 1, dy + 1, 36, 1, occupied ? '#e4b78d' : '#d5a77e');
      px(dx + 1, dy + 2, 36, 2, occupied ? '#ca9164' : '#ba8358');
      px(dx + 1, dy + 4, 36, 1, occupied ? '#d8a376' : '#c79368');
      const gOff = (seat.idx * 7) % 11;
      px(dx + 4 + gOff, dy + 2, 6, 1, occupied ? '#bc8357' : '#ad774d');
      px(dx + 20 + (gOff % 7), dy + 3, 7, 1, occupied ? '#bc8357' : '#ad774d');

      // Shaded vertical gradient on front modesty panel
      px(dx + 1, dy + 5, 36, 1, '#683d24');
      px(dx + 1, dy + 6, 36, 3, occupied ? '#9a623f' : '#8b5737');
      px(dx + 1, dy + 9, 36, 3, occupied ? '#885334' : '#7a492d');
      px(dx + 1, dy + 12, 36, 2, occupied ? '#744429' : '#683c24');

      if (occupied && pal) {
        // Diegetic Front Modesty-Panel Engine Badge (AGY / CC / CDX / GEM) + Full-Width Engine Activity LED
        px(dx + 2, dy + 6, 34, 7, '#261710');
        px(dx + 3, dy + 7, 32, 5, '#0d1322');

        const engShort = pal.short || 'AGT';
        const txtW = engShort.length * 4 - 1;
        const txtX = dx + 4 + Math.floor((12 - txtW) / 2);
        this.drawTinyPixelText(targetCtx, engShort, txtX, dy + 7, pal.led);

        // Subtle divider between engine label and full-width activity bar
        px(dx + 16, dy + 7, 1, 5, '#1e293b');

        // Full-width engine-colored active LED strip with smooth scanning pulse (no fake % length)
        const barX = dx + 18;
        const barW = 15;
        px(barX, dy + 8, barW, 1, pal.led);
        px(barX, dy + 9, barW, 2, pal.dot);
        const pulseX = barX + ((this.tick * 2 + seat.idx * 3) % (barW - 2));
        px(pulseX, dy + 8, 3, 1, '#ffffff');
        px(pulseX + 1, dy + 9, 2, 1, pal.badgeFg || '#ffffff');

        if (stInfo.overloaded && (this.tick % 2 === 0)) {
          px(dx + 34, dy + 8, 2, 3, '#ef4444');
        }
      } else {
        px(dx + 8, dy + 9, 22, 1, '#693d24');
      }

      // Sleek dark-gunmetal desk legs with colored outline
      px(dx + 2, dy + 15, 4, 4, '#1e2533');
      px(dx + 3, dy + 15, 2, 3, '#3b475c');
      px(dx + 32, dy + 15, 4, 4, '#1e2533');
      px(dx + 33, dy + 15, 2, 3, '#3b475c');

      // Sleek 16-Bit Pixel Laptop (only present when an engineer is seated at the desk!)
      if (occupied && pal) {
        const lx = dx + 11;
        const lidGlow = pal.dot;
        const lidHi = pal.led;

        // Chamfered anodized-slate laptop lid outline
        px(lx + 1, dy - 6, 12, 1, '#222c3d');
        px(lx,     dy - 5, 14, 7, '#1b2433');

        // Screen edge glow along top rim + subtle typing light shimmer
        px(lx + 1, dy - 5, 12, 1, lidGlow);
        px(lx + 2 + ((this.tick * 3 + seat.idx) % 8), dy - 5, 2, 1, lidHi);

        // Brushed silver / space-grey anodized aluminum back shell
        px(lx + 1, dy - 4, 12, 2, '#e6edf5');
        px(lx + 1, dy - 2, 12, 2, '#cbd5e1');
        px(lx + 1, dy,     12, 1, '#94a3b8');

        // Glowing center pixel emblem on laptop lid
        px(lx + 6, dy - 3, 2, 2, '#ffffff');
        px(lx + 6, dy - 2, 2, 1, lidHi);

        // Dark hinge crease + slim base wedge resting on oak tabletop
        px(lx + 1, dy + 1, 12, 1, '#334155');
        px(lx,     dy + 2, 14, 1, '#1e293b');
        px(lx + 1, dy + 2, 12, 1, '#94a3b8');
        px(lx + 1, dy + 3, 12, 1, 'rgba(20, 14, 10, 0.30)');

        // Minimalist wireless mouse beside the laptop
        px(lx + 16, dy + 1, 3, 2, '#263142');
        px(lx + 17, dy + 1, 1, 1, '#e2e8f0');
      }
    }

    /**
     * Bake Static Architectural Room + Rich Real-World Tech Office Decor & Zones!
     */
    bakeStaticRoom() {
      const worldW = this.worldW;
      const worldH = this.worldH;
      const c = document.createElement('canvas');
      c.width = worldW;
      c.height = worldH;
      const bctx = c.getContext('2d');
      bctx.imageSmoothingEnabled = false;

      const px = (x, y, w, h, col) => {
        bctx.fillStyle = col;
        bctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };

      const partX = Math.round(this.partCol * TILE);
      const eastX = Math.round(this.eastStartCol * TILE);
      const loungeWallY = Math.round(8.8 * TILE);
      const loungeFloorY = loungeWallY + 32;
      const sc = this.shiftCol;

      // 1. West Wing Workspace Floor — Organic HD-2D Seamless Weave / Soft Terrazzo / Warm Maple (No harsh 16x16 chessboard!)
      if (this.floorStyle === 'terrazzo') {
        px(0, 36, partX, worldH - 36, '#767f8e');
        for (let ty = 36; ty < worldH; ty += 24) {
          for (let tx = 0; tx < partX; tx += 24) {
            const cw = Math.min(24, partX - tx);
            const ch = Math.min(24, worldH - ty);
            const h = hash2d(tx >> 3, ty >> 3);
            const base = ['#788190', '#747d8c', '#7a8392'][h % 3];
            px(tx, ty, cw, ch, base);
            px(tx, ty, cw, 1, 'rgba(255,255,255,0.04)');
            px(tx + (h % 17) + 2, ty + ((h >>> 4) % 17) + 2, 1, 1, '#8d96a6');
            px(tx + ((h >>> 8) % 17) + 3, ty + ((h >>> 12) % 17) + 3, 1, 1, '#656e7c');
          }
        }
      } else if (this.floorStyle === 'maple') {
        const tones = ['#9a826b', '#937b64', '#a08870', '#8f7760'];
        for (let row = 0; row < Math.ceil((worldH - 36) / 6); row++) {
          const py = 36 + row * 6;
          let x = -(hash2d(row, 19) % 24);
          let seg = 0;
          while (x < partX) {
            const w = 32 + (hash2d(row, seg) % 24);
            const col = tones[hash2d(row * 17 + seg, row) % tones.length];
            const x0 = Math.max(0, x);
            const x1 = Math.min(partX, x + w);
            if (x1 > x0) {
              px(x0, py, x1 - x0, 6, col);
              px(x0, py, x1 - x0, 1, 'rgba(255,244,228,0.06)');
              px(x0, py + 5, x1 - x0, 1, '#826b56');
              if (x + w < partX) px(x + w - 1, py, 1, 6, '#7e6853');
            }
            x += w;
            seg++;
          }
        }
      } else {
        // Silky painterly HD-2D north-to-south skylight gradient carpet + ultra-fine 1px wool grain (zero blocky patches!)
        const fg = bctx.createLinearGradient(0, 36, 0, worldH);
        fg.addColorStop(0, '#475264');
        fg.addColorStop(0.45, '#3c4555');
        fg.addColorStop(1, '#313948');
        bctx.fillStyle = fg;
        bctx.fillRect(0, 36, partX, worldH - 36);

        for (let py = 38; py < worldH - 3; py += 4) {
          for (let px0 = 4; px0 < partX - 3; px0 += 6) {
            const h = hash2d(px0 * 7 + 3, py * 13 + 5);
            const fx = px0 + (h % 5);
            const fy = py + ((h >>> 4) % 3);
            if ((h % 3) === 0) {
              px(fx, fy, 1, 1, 'rgba(255, 255, 255, 0.025)');
            } else if ((h % 3) === 1) {
              px(fx, fy, 1, 1, 'rgba(8, 12, 22, 0.055)');
            }
          }
        }
      }

      const pantryTile = this.getTintedCanvas('floor_2', { h: 32, s: 16, b: 48, c: -94, keepOutline: false });
      const loungeTile = this.getTintedCanvas('floor_1', { h: 216, s: 30, b: -28, c: -94, keepOutline: false });

      // 2. Pantry Porcelain Floor + Painterly Warm Glaze + Doorway Threshold
      for (let y = 36; y < loungeWallY; y += 16) {
        for (let x = eastX; x < worldW; x += 16) bctx.drawImage(pantryTile, x, y);
      }
      const pg = bctx.createLinearGradient(0, 36, 0, loungeWallY);
      pg.addColorStop(0, 'rgba(252, 246, 235, 0.22)');
      pg.addColorStop(1, 'rgba(226, 214, 198, 0.14)');
      bctx.fillStyle = pg;
      bctx.fillRect(eastX, 36, worldW - eastX, loungeWallY - 36);
      const pDoorY0 = Math.round(4.8 * TILE), pDoorY1 = Math.round(7.6 * TILE);
      for (let y = pDoorY0; y < pDoorY1; y += 16) bctx.drawImage(pantryTile, partX, y);
      px(partX, pDoorY0, 2, pDoorY1 - pDoorY0, '#333b4a');
      px(partX + 1, pDoorY0, 1, pDoorY1 - pDoorY0, '#94a3b8');

      // 3. Reading Lounge Floor + Velvety Twilight Gradient + Tasseled Woven Rug
      for (let y = loungeFloorY; y < worldH; y += 16) {
        for (let x = eastX; x < worldW; x += 16) bctx.drawImage(loungeTile, x, y);
      }
      const lfg = bctx.createLinearGradient(0, loungeFloorY, 0, worldH);
      lfg.addColorStop(0, 'rgba(24, 34, 56, 0.22)');
      lfg.addColorStop(1, 'rgba(10, 16, 30, 0.36)');
      bctx.fillStyle = lfg;
      bctx.fillRect(eastX, loungeFloorY, worldW - eastX, worldH - loungeFloorY);
      const lDoorY0 = Math.round(14.0 * TILE), lDoorY1 = Math.round(16.8 * TILE);
      for (let y = lDoorY0; y < lDoorY1; y += 16) bctx.drawImage(loungeTile, partX, y);
      px(partX, lDoorY0, 2, lDoorY1 - lDoorY0, '#333b4a');
      px(partX + 1, lDoorY0, 1, lDoorY1 - lDoorY0, '#94a3b8');

      // Cozy woven centerpiece area rug with fringe tassels & soft ground shadow!
      const rugX = Math.round((this.eastStartCol + 2.9) * TILE);
      const rugY = Math.round(12.6 * TILE);
      px(rugX - 1, rugY + 1, 66, 60, 'rgba(6, 9, 18, 0.26)');
      for (let ty = rugY + 3; ty < rugY + 57; ty += 3) {
        px(rugX - 2, ty, 2, 1, '#d6c7b2');
        px(rugX + 64, ty, 2, 1, '#d6c7b2');
      }
      px(rugX, rugY, 64, 60, '#3b1812');
      px(rugX + 1, rugY + 1, 62, 58, '#7c2d12');
      px(rugX + 3, rugY + 3, 58, 54, '#b45309');
      px(rugX + 4, rugY + 4, 56, 52, '#92400e');
      px(rugX + 7, rugY + 7, 50, 46, '#6c2711');
      px(rugX + 9, rugY + 9, 46, 42, '#853516');

      const midDoorX = eastX + Math.round(4.4 * TILE);
      bctx.drawImage(pantryTile, midDoorX, loungeWallY);
      bctx.drawImage(loungeTile, midDoorX, loungeWallY + 16);

      // Soft Perimeter Ambient Occlusion along outer & partition walls (grounds room edges like HD-2D!)
      px(3, 38, 5, worldH - 41, 'rgba(6, 9, 18, 0.18)');
      px(8, 38, 5, worldH - 41, 'rgba(6, 9, 18, 0.08)');
      px(partX - 6, 38, 6, worldH - 41, 'rgba(6, 9, 18, 0.14)');
      px(eastX, 38, 5, worldH - 41, 'rgba(6, 9, 18, 0.12)');
      px(worldW - 9, 38, 6, worldH - 41, 'rgba(6, 9, 18, 0.16)');
      px(3, worldH - 10, worldW - 6, 7, 'rgba(6, 9, 18, 0.18)');
      px(3, worldH - 16, worldW - 6, 6, 'rgba(6, 9, 18, 0.08)');

      // 4. Architectural Walls & Multi-Step AO
      const drawWallSpan = (x, y, w, h = 38) => {
        px(x, y, w, h, '#28364a');
        px(x, y, w, 3, '#16202e');
        px(x, y + h - 9, w, 1, '#3b4f6b');
        px(x, y + h - 8, w, 5, '#202c3e');
        px(x, y + h - 3, w, 3, '#131b28');
        px(x, y + h,     w, 4, 'rgba(6, 9, 18, 0.34)');
        px(x, y + h + 4, w, 4, 'rgba(6, 9, 18, 0.18)');
        px(x, y + h + 8, w, 4, 'rgba(6, 9, 18, 0.07)');
      };
      drawWallSpan(0, 0, partX, 38);
      drawWallSpan(eastX, 0, worldW - eastX, 38);

      const leftSpanW = midDoorX - eastX;
      const rightSpanX = midDoorX + 18;
      drawWallSpan(eastX, loungeWallY, leftSpanW, 32);
      drawWallSpan(rightSpanX, loungeWallY, worldW - rightSpanX, 32);
      px(eastX, loungeWallY - 3, leftSpanW, 4, '#131b28');
      px(rightSpanX, loungeWallY - 3, worldW - rightSpanX, 4, '#131b28');

      const drawPillar = (y0, y1) => {
        const ph = Math.max(8, y1 - y0);
        px(partX - 3, y0, 3, ph, 'rgba(6, 9, 18, 0.20)');
        px(partX, y0, 16, ph, '#141c2b');
        px(partX, y0, 1, ph, '#0b101a');
        px(partX + 15, y0, 1, ph, '#0b101a');
        px(partX + 2, y0 + ph - 6, 12, 5, '#28364a');
      };
      drawPillar(0, pDoorY0);
      drawPillar(pDoorY1, lDoorY0);
      drawPillar(lDoorY1, worldH);

      px(0, 0, 3, worldH, '#101622');
      px(worldW - 3, 0, 3, worldH, '#101622');
      px(0, worldH - 3, worldW, 3, '#101622');

      // 5. Rich Lived-In Tech Office Furnishings (Colored Sel-Out Outlines & Soft Contact Shadows)

      // (A) Robot Vacuum Charging Dock at North-West Baseboard
      px(6, 36, 12, 6, '#1e2738');
      px(7, 37, 10, 4, '#3b475c');
      px(11, 38, 2, 1, '#4ade80');

      // (B) Central Spine Cylindrical Smart Air Purifier
      const apX = Math.round((9.3 + sc) * TILE) + 4;
      const apY = Math.round(4.15 * TILE);
      px(apX - 2, apY + 16, 17, 4, 'rgba(6, 9, 18, 0.18)');
      px(apX, apY + 17, 13, 3, 'rgba(6, 9, 18, 0.30)');
      px(apX, apY, 13, 18, '#263142');
      px(apX + 1, apY + 1, 11, 16, '#eef2f7');
      px(apX + 1, apY + 1, 3, 16, '#f8fafc');
      px(apX + 9, apY + 1, 3, 16, '#dce4ee');
      px(apX + 2, apY + 2, 9, 2, '#1e293b');
      px(apX + 5, apY + 5, 3, 1, '#22c55e');
      px(apX + 2, apY + 11, 9, 4, '#cbd5e1');

      // (C) East Studio Wall: Multifunction Office Laser Printer/Copier + Shredder
      const prX = partX - 30, prY = Math.round(8.3 * TILE);
      px(prX - 2, prY + 26, 30, 5, 'rgba(6, 9, 18, 0.18)');
      px(prX, prY + 27, 26, 4, 'rgba(6, 9, 18, 0.30)');
      px(prX, prY, 26, 28, '#253042');
      px(prX + 1, prY + 1, 24, 5, '#d5dde8');
      px(prX + 1, prY + 6, 24, 21, '#e5ebf3');
      px(prX + 3, prY + 7, 7, 3, '#0f172a');
      px(prX + 4, prY + 8, 2, 1, '#38bdf8');
      px(prX + 12, prY + 8, 2, 1, '#22c55e');
      px(prX + 4, prY + 12, 18, 4, '#475569');
      px(prX + 7, prY + 13, 11, 2, '#ffffff');
      px(prX + 3, prY + 18, 20, 4, '#cbd5e1');
      px(prX + 10, prY + 19, 6, 1, '#64748b');
      px(prX + 3, prY + 23, 20, 3, '#cbd5e1');
      px(prX + 10, prY + 24, 6, 1, '#64748b');

      const shY = prY + 33;
      px(prX, shY + 15, 28, 3, 'rgba(6, 9, 18, 0.24)');
      px(prX + 2, shY, 14, 16, '#1e2736');
      px(prX + 3, shY + 1, 12, 14, '#3b475c');
      px(prX + 5, shY + 2, 8, 1, '#0f172a');
      px(prX + 6, shY + 7, 6, 5, '#1e293b');
      px(prX + 17, shY + 6, 9, 10, '#263142');
      px(prX + 18, shY + 7, 7, 4, '#f8fafc');
      px(prX + 18, shY + 11, 7, 4, '#3b82f6');

      // (D) Central Spine Accents: Architectural Eco-Planter Trough, Mobile Flipchart Easel & Cat Cushion
      const midColPx = Math.round((9.3 + sc) * TILE);
      const trY = Math.round(7.4 * TILE);
      px(midColPx - 2, trY + 11, 26, 4, 'rgba(6, 9, 18, 0.24)');
      px(midColPx, trY, 22, 13, '#1e2736');
      px(midColPx + 1, trY + 1, 20, 11, '#3b475c');
      px(midColPx + 2, trY + 1, 18, 2, '#64748b');

      const eaX = midColPx + 1, eaY = Math.round(13.8 * TILE);
      px(eaX - 2, eaY + 24, 24, 4, 'rgba(6, 9, 18, 0.24)');
      px(eaX + 2, eaY + 18, 2, 8, '#334155');
      px(eaX + 16, eaY + 18, 2, 8, '#334155');
      px(eaX, eaY, 20, 19, '#263142');
      px(eaX + 1, eaY + 1, 18, 17, '#f8fafc');
      px(eaX + 2, eaY + 2, 16, 2, '#6366f1');
      px(eaX + 3, eaY + 6, 5, 4, '#fde047');
      px(eaX + 10, eaY + 6, 6, 4, '#38bdf8');
      px(eaX + 6, eaY + 12, 8, 3, '#4ade80');

      const cbX = midColPx + 3, cbY = Math.round(16.6 * TILE);
      px(cbX - 1, cbY + 7, 16, 3, 'rgba(6, 9, 18, 0.24)');
      px(cbX, cbY, 14, 9, '#5c2810');
      px(cbX + 1, cbY + 1, 12, 7, '#ea580c');
      px(cbX + 3, cbY + 2, 8, 5, '#fed7aa');

      // 6. East Wing Top: Pantry Café Appliances + Bistro Counter & Barstools
      const px0 = eastX + 8, py0 = 4;
      px(px0 - 1, py0 + 31, 26, 4, 'rgba(6, 9, 18, 0.24)');
      px(px0, py0, 24, 33, '#253042');
      px(px0 + 1, py0 + 1, 22, 31, '#d6dee8');
      px(px0 + 1, py0 + 1, 22, 2, '#f8fafc');
      px(px0 + 20, py0 + 1, 3, 31, '#94a3b8');
      px(px0 + 3, py0 + 4, 13, 18, '#1e293b');
      px(px0 + 4, py0 + 5, 11, 16, '#e0f2fe');
      const canCols = ['#ef4444', '#22c55e', '#f97316', '#3b82f6'];
      for (let s = 0; s < 3; s++) {
        const sy = py0 + 6 + s * 5;
        px(px0 + 4, sy + 3, 11, 1, '#64748b');
        for (let k = 0; k < 3; k++) px(px0 + 5 + k * 3 + (k > 0 ? 1 : 0), sy, 2, 3, canCols[(s + k) % 4]);
      }
      px(px0 + 17, py0 + 8, 2, 5, '#334155');
      px(px0 + 17, py0 + 9, 1, 1, '#4ade80');
      px(px0 + 4, py0 + 25, 12, 5, '#0f172a');

      const wx = px0 + 28, wy = py0 + 3;
      px(wx - 1, wy + 28, 16, 3, 'rgba(6, 9, 18, 0.22)');
      px(wx, wy + 9, 14, 21, '#253042');
      px(wx + 1, wy + 10, 12, 19, '#e2e8f0');
      px(wx + 1, wy + 10, 12, 2, '#ffffff');
      px(wx + 4, wy + 15, 2, 3, '#ef4444');
      px(wx + 8, wy + 15, 2, 3, '#3b82f6');
      px(wx + 3, wy + 19, 8, 4, '#475569');
      px(wx + 2, wy, 10, 10, '#1e3a5f');
      px(wx + 3, wy + 1, 8, 8, '#38bdf8');
      px(wx + 4, wy + 2, 2, 5, '#bae6fd');

      const kx = px0 + 46, ky = py0 + 12;
      px(kx - 1, ky + 19, 50, 4, 'rgba(6, 9, 18, 0.24)');
      px(kx, ky, 48, 21, '#3b2516');
      px(kx + 1, ky + 1, 46, 6, '#f8fafc');
      px(kx + 1, ky + 6, 46, 1, '#cbd5e1');
      px(kx + 1, ky + 7, 46, 13, '#b88456');
      px(kx + 1, ky + 17, 46, 3, '#9c6b40');
      px(kx + 23, ky + 7, 1, 13, '#784f2b');
      px(kx + 6, ky - 8, 10, 9, '#451a14');
      px(kx + 7, ky - 7, 8, 7, '#dc2626');
      px(kx + 8, ky - 6, 6, 2, '#fca5a5');
      px(kx + 28, ky - 4, 10, 5, '#422814');
      px(kx + 29, ky - 2, 8, 2, '#fde047');
      px(kx + 30, ky - 4, 3, 2, '#ef4444');
      px(kx + 34, ky - 4, 3, 2, '#22c55e');

      const fx = kx + 51, fy = py0;
      px(fx - 1, fy + 31, 21, 4, 'rgba(6, 9, 18, 0.24)');
      px(fx, fy, 19, 33, '#253042');
      px(fx + 1, fy + 1, 17, 13, '#d5dde8');
      px(fx + 1, fy + 15, 17, 17, '#94a3b8');
      px(fx + 15, fy + 5, 1, 6, '#334155');
      px(fx + 15, fy + 18, 1, 8, '#334155');

      if (this.imgs.BIN) bctx.drawImage(this.imgs.BIN, eastX + Math.round(3.1 * TILE), 35);
      const btX = eastX + Math.round(6.8 * TILE), btY = Math.round(5.9 * TILE);
      px(btX + 1, btY + 26, 30, 5, 'rgba(6, 9, 18, 0.20)');
      if (this.imgs.SMALL_TABLE_FRONT) bctx.drawImage(this.imgs.SMALL_TABLE_FRONT, btX, btY);
      if (this.imgs.COFFEE) bctx.drawImage(this.imgs.COFFEE, btX + 8, btY + 13);
      const drawStool = (sx, sy) => {
        px(sx - 1, sy + 9, 11, 3, 'rgba(6, 9, 18, 0.22)');
        px(sx + 3, sy + 4, 3, 6, '#334155');
        px(sx, sy, 9, 5, '#4a2512');
        px(sx + 1, sy + 1, 7, 3, '#ea580c');
      };
      drawStool(btX - 9, btY + 12);
      drawStool(btX + 32, btY + 12);

      // 7. East Wing Bottom: Reading Lounge Bookshelf, Brass Floor Lamp & Beanbag Poufs
      if (this.imgs.BOOKSHELF) {
        px(eastX + Math.round(0.5 * TILE) - 1, loungeFloorY + 16, 34, 4, 'rgba(6, 9, 18, 0.26)');
        bctx.drawImage(this.imgs.BOOKSHELF, eastX + Math.round(0.5 * TILE), loungeFloorY + 2);
      }

      const flX = eastX + Math.round(2.7 * TILE), flY = loungeFloorY + 2;
      px(flX, flY + 24, 8, 3, 'rgba(6, 9, 18, 0.28)');
      px(flX + 1, flY + 24, 6, 2, '#3b2814');
      px(flX + 3, flY + 6, 2, 18, '#ca8a04');
      px(flX, flY, 8, 7, '#422c12');
      px(flX + 1, flY + 1, 6, 5, '#fef08a');

      const drawPouf = (bx, by, outline, main, hi) => {
        px(bx - 1, by + 8, 16, 4, 'rgba(6, 9, 18, 0.26)');
        px(bx + 1, by, 12, 1, outline);
        px(bx, by + 1, 14, 8, outline);
        px(bx + 1, by + 9, 12, 1, outline);
        px(bx + 1, by + 1, 12, 8, main);
        px(bx + 3, by + 2, 8, 3, hi);
      };
      drawPouf(eastX + Math.round(1.8 * TILE), Math.round(18.0 * TILE), '#114240', '#0d9488', '#2dd4bf');
      drawPouf(eastX + Math.round(3.0 * TILE), Math.round(18.6 * TILE), '#4c1124', '#e11d48', '#fb7185');

      this.staticRoomCanvas = c;
    }

    buildDoorwayPath(x0, y0, x1, y1) {
      const partPx = this.partCol * TILE;
      const fromWest = x0 < partPx;
      const toWest = x1 < partPx;
      if (fromWest === toWest) {
        return [{ x: x1, y: y1 }];
      }
      const avgY = (y0 + y1) / 2;
      const doorY = avgY < 9.5 * TILE ? 5.2 * TILE : 14.5 * TILE;
      const westAisleX = (this.partCol - 1.5) * TILE;
      const eastFoyerX = (this.eastStartCol + 0.9) * TILE;

      if (fromWest && !toWest) {
        return [
          { x: westAisleX, y: doorY },
          { x: eastFoyerX, y: doorY },
          { x: x1, y: y1 }
        ];
      }
      return [
        { x: eastFoyerX, y: doorY },
        { x: westAisleX, y: doorY },
        { x: x1, y: y1 }
      ];
    }

    setData(data, filteredColumns, activeFilter = 'all') {
      if (!data) return;
      this.rawData = data;
      this.filteredCols = filteredColumns || { waiting: [], working: [], done: [] };
      this.activeFilter = activeFilter;

      const { summary, quotas, settings, errors } = data;
      const limit = settings?.maxConcurrentPerEngine || 5;

      const engOrder = ['antigravity', 'claude', 'codex', 'gemini'];
      this.telemetry.engines = engOrder.map((eng) => {
        const pal = ENGINE_PALETTES[eng];
        const st = summary?.byEngine?.[eng];
        const eff = st?.effectiveConcurrency || 0;
        const q = (quotas || []).find((x) => x.engine === eng && x.available);
        const qPct = typeof q?.session?.usedPercent === 'number'
          ? Math.round(q.session.usedPercent)
          : (typeof q?.weekly?.usedPercent === 'number' ? Math.round(q.weekly.usedPercent) : null);
        return { eng, short: pal.short, color: pal.dot, qPct, eff, limit, active: eff > 0 };
      });

      const alerts = summary?.alerts || [];
      this.telemetry.waitingCount = summary?.waitingCount || 0;
      this.telemetry.workingCount = summary?.workingCount || 0;
      this.telemetry.subCount = summary?.activeSubagentCount || 0;
      this.telemetry.doneCount = summary?.doneTotalCount || 0;
      this.telemetry.hasDanger = (errors && errors.length > 0) || alerts.some((a) => a.level === 'danger');
      this.telemetry.hasWarning = alerts.some((a) => a.level === 'warning');

      const tagParts = this.telemetry.engines.slice(0, 3).map((e) => {
        if (e.qPct !== null) return `${e.short} ${e.qPct}%`;
        return `${e.short} ${e.eff}/${e.limit}`;
      });
      this.telemetry.tvTag = tagParts.join(' · ');

      this.engineOverload = {};
      Object.entries(summary?.byEngine || {}).forEach(([eng, st]) => {
        this.engineOverload[eng] = (st?.effectiveConcurrency || 0) >= limit;
      });

      this.rebuildActorsAndUI(false);
    }

    rebuildActorsAndUI(isResizeOnly = false) {
      const waiting = [...(this.filteredCols.waiting || [])];
      const working = [...(this.filteredCols.working || [])];
      const done = [...(this.filteredCols.done || [])].slice(0, DONE_REL_SPOTS.length);

      working.sort((a, b) => {
        const oa = (ENGINE_PALETTES[a.engine] || ENGINE_PALETTES.unknown).order;
        const ob = (ENGINE_PALETTES[b.engine] || ENGINE_PALETTES.unknown).order;
        if (oa !== ob) return oa - ob;
        const rc = (a.repo || '').localeCompare(b.repo || '');
        if (rc !== 0) return rc;
        return String(a.id).localeCompare(String(b.id));
      });

      const neededOverflow = Math.ceil(Math.max(0, working.length - BASE_SEAT_TEMPLATE.length) / 4);
      if (neededOverflow !== this.extraOverflowRows) {
        this.extraOverflowRows = neededOverflow;
        this.recomputeWorldGeometry(true);
      }

      const allVisible = [...waiting, ...working, ...done];
      const byEngSorted = {};
      allVisible.forEach((t) => (byEngSorted[t.engine] = byEngSorted[t.engine] || []).push(t));
      const rankMap = new Map();
      Object.values(byEngSorted).forEach((arr) => {
        arr.sort((a, b) => String(a.id).localeCompare(String(b.id)));
        arr.forEach((t, i) => rankMap.set(t.id, i));
      });

      const heroRoster = window.ORCA_CLASSIC_HEROES?.roster || [];
      const heroMap = new Map();
      if (heroRoster.length > 0) {
        const usedHeroIdx = new Set();
        const stableTasks = [...allVisible].sort((a, b) => String(a.id).localeCompare(String(b.id)));

        stableTasks.forEach((t) => {
          const pinnedKey = this.repoHeroPins[t.repo];
          if (!pinnedKey) return;
          const pIdx = heroRoster.findIndex((h) => h.key === pinnedKey);
          if (pIdx >= 0 && (!usedHeroIdx.has(pIdx) || usedHeroIdx.size >= heroRoster.length)) {
            usedHeroIdx.add(pIdx);
            heroMap.set(t.id, heroRoster[pIdx]);
          }
        });

        stableTasks.forEach((t) => {
          if (heroMap.has(t.id)) return;
          const pref = hash32(t.id) % heroRoster.length;
          let chosen = pref;
          if (usedHeroIdx.size < heroRoster.length) {
            for (let step = 0; step < heroRoster.length; step++) {
              const cand = (pref + step) % heroRoster.length;
              if (!usedHeroIdx.has(cand)) {
                chosen = cand;
                break;
              }
            }
          }
          usedHeroIdx.add(chosen);
          heroMap.set(t.id, heroRoster[chosen]);
        });
      }

      this.activeDesks.clear();
      const nextActors = [];
      const ex = this.eastStartCol;
      const seenIds = new Set();

      const registerActor = (actor) => {
        const id = actor.task.id;
        seenIds.add(id);
        const targetX = actor.col * TILE;
        const targetY = (actor.row - 1) * TILE;
        const prev = this.motionMap.get(id);

        if (this.firstSnapshot || isResizeOnly || !prev) {
          this.motionMap.set(id, {
            state: actor.task.state,
            x: targetX,
            y: targetY,
            waypoints: [],
            dir: actor.dir,
            celebTicks: 0,
            lastActor: actor
          });
        } else {
          if (prev.state !== actor.task.state) {
            const wps = this.buildDoorwayPath(prev.x, prev.y, targetX, targetY);
            const isJustDone = prev.state === 'working' && actor.task.state === 'done';
            if (isJustDone && window.showKairoCompletionBanner) {
              window.showKairoCompletionBanner(actor.task);
            }
            prev.waypoints = wps;
            prev.celebTicks = isJustDone ? 24 : 0;
            prev.state = actor.task.state;
          } else if (!actor.walkRange) {
            const lastDest = prev.waypoints.length > 0
              ? prev.waypoints[prev.waypoints.length - 1]
              : prev;
            if (Math.hypot(targetX - lastDest.x, targetY - lastDest.y) > 4) {
              prev.waypoints = this.buildDoorwayPath(prev.x, prev.y, targetX, targetY);
            } else if (prev.waypoints.length === 0) {
              prev.x = targetX;
              prev.y = targetY;
            }
          }
          prev.lastActor = actor;
        }
        nextActors.push(actor);
      };

      waiting.forEach((t, i) => {
        const spot = WAITING_REL_SPOTS[i % WAITING_REL_SPOTS.length];
        const rank = rankMap.get(t.id) || 0;
        registerActor({
          task: t,
          engineRank: rank,
          pose: 'wait',
          stage: 1,
          col: ex + spot.dCol + (i >= WAITING_REL_SPOTS.length ? 0.55 : 0),
          row: spot.row,
          dir: spot.dir,
          walkRange: null,
          zoneKey: spot.zoneKey,
          zoneVars: null,
          hero: heroMap.get(t.id) || null,
          recipe: this.buildRecipe(t, rank)
        });
      });

      // Sticky desk allocation: keep existing working tasks at their assigned desks (no musical chairs or mid-walk desk swaps!)
      const workingIds = new Set(working.map((t) => t.id));
      const claimedSeatIndices = new Set();
      for (const [tid, sIdx] of this.taskSeatMap.entries()) {
        if (!workingIds.has(tid) || sIdx < 0 || sIdx >= this.studioSeats.length || claimedSeatIndices.has(sIdx)) {
          this.taskSeatMap.delete(tid);
        } else {
          claimedSeatIndices.add(sIdx);
        }
      }
      working.forEach((t) => {
        if (!this.taskSeatMap.has(t.id)) {
          let freeIdx = 0;
          while (claimedSeatIndices.has(freeIdx) && freeIdx < this.studioSeats.length) {
            freeIdx++;
          }
          if (freeIdx < this.studioSeats.length) {
            this.taskSeatMap.set(t.id, freeIdx);
            claimedSeatIndices.add(freeIdx);
          }
        }
      });

      working.forEach((t) => {
        const seatIdx = this.taskSeatMap.get(t.id);
        const seat = seatIdx !== undefined ? this.studioSeats[seatIdx] : null;
        if (!seat) return;
        const rank = rankMap.get(t.id) || 0;
        const pose = t.pose || 'work';
        const runMs = t.stateStartedAt ? Math.max(0, Date.now() - t.stateStartedAt) : 0;
        const runMin = runMs / 60000;
        const stage = runMs >= 45 * 60 * 1000 ? 3 : (runMs >= 15 * 60 * 1000 ? 2 : 1);
        const subs = t.activeSubagentCount || 0;
        let auraTier = 0;
        if (subs >= 3 || (runMin >= 60 && subs >= 1)) auraTier = 4;
        else if (runMin >= 45 || subs === 2) auraTier = 3;
        else if (runMin >= 22 || subs === 1) auraTier = 2;
        else if (runMin >= 8 || Boolean(t.toolName)) auraTier = 1;
        const pal = ENGINE_PALETTES[t.engine] || ENGINE_PALETTES.unknown;
        const phMeta = this.getKairoPhaseMeta({ task: t, pose });

        this.activeDesks.set(seat.id, {
          active: true,
          cluster: seat.cluster,
          engine: t.engine,
          overloaded: !!this.engineOverload[t.engine],
          stage,
          auraTier,
          phasePct: phMeta.pct,
          phaseCol: phMeta.col,
          phaseHi: phMeta.hi,
          dual: t.activeSubagentCount > 0 || stage >= 2,
          flagColor: t.linkBadge ? pal.dot : null,
          hasCmd: pose === 'command'
        });

        registerActor({
          task: t,
          seat,
          engineRank: rank,
          pose,
          stage,
          auraTier,
          col: seat.col,
          row: seat.row,
          dir: seat.dir,
          walkRange: null,
          zoneKey: seat.zoneKey,
          zoneVars: seat.zoneVars,
          hero: heroMap.get(t.id) || null,
          recipe: this.buildRecipe(t, rank)
        });
      });

      done.forEach((t, i) => {
        const spot = DONE_REL_SPOTS[i % DONE_REL_SPOTS.length];
        const rank = rankMap.get(t.id) || 0;
        registerActor({
          task: t,
          engineRank: rank,
          pose: i === 0 ? 'relax' : (i % 3 === 1 ? 'read' : 'relax'),
          stage: 1,
          col: ex + spot.dCol,
          row: spot.row,
          dir: spot.dir,
          walkRange: spot.walkDCols ? [ex + spot.walkDCols[0], ex + spot.walkDCols[1]] : null,
          zoneKey: spot.zoneKey,
          zoneVars: null,
          hero: heroMap.get(t.id) || null,
          recipe: this.buildRecipe(t, rank)
        });
      });

      if (!this.firstSnapshot && !isResizeOnly) {
        for (const [id, m] of this.motionMap.entries()) {
          if (!seenIds.has(id) && m.state === 'working' && m.lastActor) {
            const exitX = (this.eastStartCol + 2.2) * TILE;
            const exitY = 5.0 * TILE;
            m.state = 'done';
            m.celebTicks = 26;
            m.waypoints = this.buildDoorwayPath(m.x, m.y, exitX, exitY);
            if (window.showKairoCompletionBanner) {
              window.showKairoCompletionBanner(m.lastActor.task);
            }
            const ghostActor = {
              ...m.lastActor,
              pose: 'relax',
              task: { ...m.lastActor.task, state: 'done' }
            };
            this.celebratingDone.set(id, { actor: ghostActor, ticksLeft: 32 });
          }
        }
      }

      for (const [id, entry] of this.celebratingDone.entries()) {
        if (seenIds.has(id)) {
          this.celebratingDone.delete(id);
        } else {
          nextActors.push(entry.actor);
        }
      }

      this.firstSnapshot = false;
      this.actors = nextActors;

      if (!this.kairoSeededOnce && working.length > 0) {
        this.kairoSeededOnce = true;
        const sample = this.actors.filter((a) => a.task.state === 'working').slice(0, 4);
        sample.forEach((act, sIdx) => {
          this.spawnKairoOrbForActor(act, (sIdx % 3) * 2);
        });
      }

      if (this.selectedId && !this.actors.some((a) => a.task.id === this.selectedId)) {
        this.selectedId = null;
        this.dialogOpen = false;
      }

      this.rebuildOverlayDom();
      this.renderHotbar();
      this.renderDialog();
      if (this.imagesLoaded) this.renderFrame();
    }

    triggerDemoWalkAndCoin() {
      const target = this.actors.find((a) => a.task.state === 'working') || this.actors[0];
      if (!target) return;
      const m = this.motionMap.get(target.task.id);
      if (!m) return;
      const deskX = target.col * TILE;
      const deskY = (target.row - 1) * TILE;
      const pantryX = (this.eastStartCol + 4.3) * TILE;
      const pantryY = 4.6 * TILE;
      m.celebTicks = 24;
      m.waypoints = [
        ...this.buildDoorwayPath(m.x, m.y, pantryX, pantryY),
        ...this.buildDoorwayPath(pantryX, pantryY, deskX, deskY)
      ];
      if (this.imagesLoaded) this.renderFrame();
    }

    getRepoPins() { return { ...this.repoHeroPins }; }
    setRepoPin(repo, heroKey) {
      if (!repo) return;
      if (!heroKey) delete this.repoHeroPins[repo];
      else this.repoHeroPins[repo] = heroKey;
      localStorage.setItem('orca-repo-hero-pins', JSON.stringify(this.repoHeroPins));
      if (this.rawData) this.rebuildActorsAndUI(true);
    }

    isPowerPaused() { return this.pausedByUser; }
    setPowerPause(paused) {
      this.pausedByUser = !!paused;
      localStorage.setItem('orca-office-paused', this.pausedByUser ? '1' : '0');
      this.syncLoopState();
      if (this.imagesLoaded) this.renderFrame();
      return this.pausedByUser;
    }

    getLabelMode() { return this.labelMode; }
    setLabelMode(mode) {
      if (!['auto', 'all', 'none'].includes(mode)) return;
      this.labelMode = mode;
      localStorage.setItem('orca-office-labels-v3', this.labelMode);
      this.syncOverlayPositions();
    }

    getCharStyle() { return this.charStyle; }
    setCharStyle(style) {
      if (!['classic', 'office'].includes(style)) return;
      this.charStyle = style;
      localStorage.setItem('orca-office-char-style', this.charStyle);
      this.renderHotbar();
      this.renderDialog();
      if (this.imagesLoaded) this.renderFrame();
    }

    getFloorStyle() { return this.floorStyle; }
    setFloorStyle(style) {
      if (!['carpet', 'terrazzo', 'maple'].includes(style)) return;
      this.floorStyle = style;
      localStorage.setItem('orca-office-floor-style', this.floorStyle);
      if (this.imagesLoaded) {
        this.bakeStaticRoom();
        this.renderFrame();
      }
    }

    getTimeMode() { return this.timeMode; }
    setTimeMode(mode) {
      if (!['auto', 'day', 'dusk', 'night'].includes(mode)) return;
      this._tmodeUserChanged = true;
      this.timeMode = mode;
      localStorage.setItem('orca-office-time-mode', this.timeMode);
      this.rebuildOverlayDom();
      if (this.imagesLoaded) this.renderFrame();
    }

    refreshLocale() {
      this.bubbleEls.forEach((el) => { el.dataset.ck = ''; });
      this.morinoBear.reactTicks = 0;
      this.pets.forEach((p) => { p.reactTicks = 0; });
      this.propState.effects.clear();
      this.renderHotbar();
      this.renderDialog();
      if (this.imagesLoaded) this.renderFrame();
    }

    syncLoopState() {
      const shouldRun = !this.pausedByUser && document.visibilityState === 'visible';
      if (shouldRun && !this.timer) {
        this.timer = setInterval(() => {
          this.stepSimulationTick();
          if (this.imagesLoaded) this.renderFrame();
        }, TICK_MS);
      } else if (!shouldRun && this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    stepSimulationTick() {
      this.tick++;

      this.pets.forEach((p) => {
        if (p.reactTicks > 0) p.reactTicks--;
      });

      if (this.morinoBear.reactTicks > 0) {
        this.morinoBear.reactTicks--;
      } else if (this.telemetry.hasDanger || this.telemetry.hasWarning || this.telemetry.waitingCount > 0) {
        this.morinoBear.autoAlertCooldown--;
        if (this.morinoBear.autoAlertCooldown <= 0) {
          this.morinoBear.autoAlertCooldown = 52;
          this.morinoBear.quoteText = this.telemetry.hasDanger
            ? tr('morino_alert_danger')
            : (this.telemetry.waitingCount > 0
              ? tr('morino_alert_wait', { n: this.telemetry.waitingCount })
              : tr('morino_alert_warn'));
          this.morinoBear.reactTicks = 18;
        }
      }

      // Kairosoft R&D Floating Stat Bubbles + Automatic Bug Squash!
      const workingActors = this.actors.filter((a) => a.task.state === 'working');
      if (workingActors.length > 0 && this.kairoOrbs.length < 12) {
        workingActors.forEach((act, idx) => {
          if (this.kairoOrbs.length >= 12) return;
          const interval = act.auraTier >= 3 ? 9 : 13;
          if ((this.tick + idx * 5) % interval === 0) {
            this.spawnKairoOrbForActor(act, 0);
          }
        });
      }

      for (let i = this.kairoOrbs.length - 1; i >= 0; i--) {
        const o = this.kairoOrbs[i];
        o.age++;
        o.y -= 1.05;
        o.x += Math.sin((o.age + o.seed) * 0.45) * 0.55;
        if (o.kind === 'bug' && o.age >= 9) {
          this.popKairoOrb(o, false);
          this.kairoOrbs.splice(i, 1);
        } else if (o.age >= o.maxAge || o.y < 32) {
          this.popKairoOrb(o, false);
          this.kairoOrbs.splice(i, 1);
        }
      }

      for (let i = this.kairoPops.length - 1; i >= 0; i--) {
        const p = this.kairoPops[i];
        p.age++;
        if (p.age >= p.maxAge) this.kairoPops.splice(i, 1);
      }

      if (this.propState.vacTurboTicks > 0) {
        this.propState.vacTurboTicks--;
        this.propState.vacPhaseShift += 0.11;
      }
      for (const [pid, eff] of this.propState.effects.entries()) {
        eff.ticks--;
        if (eff.ticks <= 0) this.propState.effects.delete(pid);
      }

      for (const m of this.motionMap.values()) {
        if (m.celebTicks > 0) {
          m.celebTicks--;
          if (m.celebTicks > 14) continue;
        }
        if (m.waypoints && m.waypoints.length > 0) {
          const wp = m.waypoints[0];
          const dx = wp.x - m.x;
          const dy = wp.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= WALK_SPEED_PX) {
            m.x = wp.x;
            m.y = wp.y;
            m.waypoints.shift();
          } else {
            m.x += (dx / dist) * WALK_SPEED_PX;
            m.y += (dy / dist) * WALK_SPEED_PX;
            if (Math.abs(dx) >= Math.abs(dy)) m.dir = dx >= 0 ? 'right' : 'left';
            else m.dir = dy >= 0 ? 'down' : 'up';
          }
        }
      }

      let removedGhost = false;
      for (const [id, entry] of this.celebratingDone.entries()) {
        entry.ticksLeft--;
        if (entry.ticksLeft <= 0) {
          this.celebratingDone.delete(id);
          this.motionMap.delete(id);
          removedGhost = true;
        }
      }
      if (removedGhost) {
        this.actors = this.actors.filter((a) => !a.task || this.celebratingDone.has(a.task.id) ||
          [...(this.filteredCols.waiting || []), ...(this.filteredCols.working || []), ...(this.filteredCols.done || [])]
            .some((t) => t.id === a.task.id));
        this.rebuildOverlayDom();
      }
    }

    getActorPixelPos(actor, idx) {
      const m = this.motionMap.get(actor.task.id);
      if (m && m.waypoints && m.waypoints.length > 0) {
        const pausedForCoin = m.celebTicks > 14;
        return {
          x: m.x,
          y: m.y,
          dir: pausedForCoin ? 'down' : m.dir,
          walking: !pausedForCoin,
          celebTicks: m.celebTicks || 0
        };
      }
      if (actor.walkRange) {
        const [lo, hi] = actor.walkRange;
        const mid = (lo + hi) / 2;
        const amp = (hi - lo) / 2;
        const phase = this.tick * 0.08 + idx * 1.7;
        const curCol = mid + Math.sin(phase) * amp;
        const dir = Math.cos(phase) >= 0 ? 'right' : 'left';
        return { x: curCol * TILE, y: (actor.row - 1) * TILE, dir, walking: true, celebTicks: m?.celebTicks || 0 };
      }
      return {
        x: m ? m.x : actor.col * TILE,
        y: m ? m.y : (actor.row - 1) * TILE,
        dir: actor.dir,
        walking: false,
        celebTicks: m?.celebTicks || 0
      };
    }

    getPetWorldState(pet) {
      const ex = this.eastStartCol;
      const sc = this.shiftCol;
      if (pet.id === 'golden_dog') {
        const ph = (this.tick * 0.085) % (Math.PI * 2);
        const paused = pet.reactTicks > 0;
        const col = paused ? (ex + 3.2) : (ex + 1.8 + (Math.sin(ph) + 1) * 1.3);
        const faceRight = paused ? true : Math.cos(ph) >= 0;
        return { x: col * TILE, y: 5.9 * TILE, w: 22, h: 18, faceRight, moving: !paused };
      }
      if (pet.id === 'tabby_cat') {
        const ph = (this.tick * 0.065 + 1.4) % (Math.PI * 2);
        const paused = pet.reactTicks > 0;
        const col = paused ? (9.5 + sc) : (8.9 + sc + (Math.sin(ph) + 1) * 0.62);
        const faceRight = paused ? true : Math.cos(ph) >= 0;
        return { x: col * TILE, y: 10.85 * TILE, w: 20, h: 15, faceRight, moving: !paused };
      }
      const ph = (this.tick * 0.05 + 2.8) % (Math.PI * 2);
      const paused = pet.reactTicks > 0;
      const col = paused ? (ex + 7.5) : (ex + 6.9 + (Math.sin(ph) + 1) * 0.7);
      const faceRight = paused ? false : Math.cos(ph) >= 0;
      return { x: col * TILE, y: 17.5 * TILE, w: 20, h: 16, faceRight, moving: !paused };
    }

    /**
     * HD-2D Atmospheric Lighting, Soft Radial Point-Light Blooms & Cinematic Vignette
     */
    renderLightingOverlay(ctx, period) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };
      const drawRadialGlow = (cx, cy, r, innerCol, midCol = null) => {
        if (r <= 1) return;
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
        g.addColorStop(0, innerCol);
        if (midCol) g.addColorStop(0.45, midCol);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(Math.max(0, cx - r), Math.max(0, cy - r), r * 2, r * 2);
      };

      const scPx = Math.round(this.shiftCol * TILE);
      const eastX = Math.round(this.eastStartCol * TILE);
      const isNight = period === 'night';
      const isDusk = period === 'dusk';

      // 1. Ambient Room Tone & Soft Gradient Window Light Shafts
      ctx.save();
      if (period === 'day') {
        this.windows.forEach((win) => {
          if (win.w < 14) return;
          const lg = ctx.createLinearGradient(win.x, 38, win.x + 20, 158);
          lg.addColorStop(0, 'rgba(255, 251, 235, 0.11)');
          lg.addColorStop(0.55, 'rgba(255, 251, 235, 0.045)');
          lg.addColorStop(1, 'rgba(255, 251, 235, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(win.x, 38);
          ctx.lineTo(win.x + win.w, 38);
          ctx.lineTo(win.x + win.w + 36, 158);
          ctx.lineTo(win.x + 12, 158);
          ctx.closePath();
          ctx.fill();
        });
      } else if (isDusk) {
        // Warm golden-hour twilight wash + long sunset amber shafts
        px(0, 0, this.worldW, this.worldH, 'rgba(22, 16, 36, 0.16)');
        this.windows.forEach((win) => {
          if (win.w < 14) return;
          const lg = ctx.createLinearGradient(win.x, 38, win.x + 34, 195);
          lg.addColorStop(0, 'rgba(251, 146, 60, 0.18)');
          lg.addColorStop(0.5, 'rgba(249, 115, 22, 0.075)');
          lg.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(win.x, 38);
          ctx.lineTo(win.x + win.w, 38);
          ctx.lineTo(win.x + win.w + 56, 195);
          ctx.lineTo(win.x + 18, 195);
          ctx.closePath();
          ctx.fill();
        });
      } else {
        // Deep atmospheric HD-2D night mood + smart overhead island fixtures
        px(0, 38, this.worldW, this.worldH - 38, 'rgba(8, 13, 26, 0.28)');

        const activeClusters = new Set();
        for (const stInfo of this.activeDesks.values()) {
          if (stInfo?.active && stInfo.cluster !== undefined) {
            activeClusters.add(stInfo.cluster);
          }
        }
        const islandZones = [
          { id: 0, x: 26 + scPx,  y: 66,  w: 112, h: 112, barY: 58 },
          { id: 1, x: 180 + scPx, y: 66,  w: 112, h: 112, barY: 58 },
          { id: 2, x: 26 + scPx,  y: 192, w: 112, h: 114, barY: 185 },
          { id: 3, x: 180 + scPx, y: 192, w: 112, h: 114, barY: 185 }
        ];
        islandZones.forEach((z) => {
          const isLit = activeClusters.has(z.id);
          px(z.x + 18, z.barY, 76, 3, '#1e293b');
          if (isLit) {
            px(z.x + 20, z.barY + 1, 72, 2, '#f8fafc');
            drawRadialGlow(
              z.x + z.w / 2, z.y + z.h / 2 - 6, 78,
              'rgba(248, 250, 252, 0.085)', 'rgba(226, 232, 240, 0.035)'
            );
          } else {
            px(z.x + 20, z.barY + 1, 72, 1, '#64748b');
          }
        });
      }

      // 2. Additive / Screen-Like Diegetic Warm Point-Light Radial Blooms (HD-2D Signature!)
      ctx.globalCompositeOperation = 'screen';
      const glowScale = isNight ? 1.08 : (isDusk ? 0.90 : 0.64);

      // (a) Reading Lounge Brass Floor Lamp (warm campfire/cottage-like golden pool!)
      const fl = this.decorProps.find((p) => p.id === 'floor_lamp');
      if (fl && this.propState.lampMode !== 2) {
        const isCoral = this.propState.lampMode === 1;
        const a0 = (0.30 * glowScale).toFixed(3);
        const a1 = (0.12 * glowScale).toFixed(3);
        drawRadialGlow(
          fl.x + 5, fl.y + 8, 62,
          isCoral ? `rgba(251, 113, 133, ${a0})` : `rgba(253, 224, 71, ${a0})`,
          isCoral ? `rgba(244, 63, 94, ${a1})` : `rgba(245, 158, 11, ${a1})`
        );
      }

      // (b) 3 Museum Gallery Wall Masterpieces — warm brass picture spotlights
      this.stations.filter((s) => s.isPainting).forEach((pst) => {
        drawRadialGlow(
          pst.x + pst.w / 2, pst.y + pst.h / 2 - 2, 28,
          `rgba(253, 224, 71, ${(0.18 * glowScale).toFixed(3)})`,
          `rgba(245, 158, 11, ${(0.07 * glowScale).toFixed(3)})`
        );
      });

      // (c) West Wall Kairosoft Trophy Cabinet — warm golden showcase glow
      drawRadialGlow(
        14, Math.round(7.3 * TILE) + 14, 34,
        `rgba(250, 204, 21, ${(0.18 * glowScale).toFixed(3)})`,
        `rgba(217, 119, 6, ${(0.07 * glowScale).toFixed(3)})`
      );

      // (d) Pantry Café Espresso Counter & Glowing Beverage Vending Machine
      drawRadialGlow(
        eastX + 76, 22, 42,
        `rgba(251, 191, 36, ${(0.16 * glowScale).toFixed(3)})`,
        `rgba(245, 158, 11, ${(0.06 * glowScale).toFixed(3)})`
      );
      drawRadialGlow(
        eastX + 18, 18, 28,
        `rgba(125, 211, 252, ${(0.15 * glowScale).toFixed(3)})`
      );

      // (e) North Wall CRT Quota TV & Lounge Retro Arcade Neon Glow
      const tvSt = this.stations.find((s) => s.id === 'quota_tv');
      if (tvSt) {
        drawRadialGlow(
          tvSt.x + tvSt.w / 2, tvSt.y + tvSt.h / 2 + 4, 36,
          `rgba(129, 140, 248, ${(0.15 * glowScale).toFixed(3)})`
        );
      }
      const arcSt = this.stations.find((s) => s.id === 'arcade_cab');
      if (arcSt) {
        drawRadialGlow(
          arcSt.x + arcSt.w / 2, arcSt.y + 14, 30,
          `rgba(217, 70, 239, ${(0.17 * glowScale).toFixed(3)})`,
          `rgba(56, 189, 248, ${(0.06 * glowScale).toFixed(3)})`
        );
      }

      // (f) Seated Engineers' Open Laptop Screen Bounce Light (engine-colored glow!)
      this.actors.forEach((actor, idx) => {
        if (!this.isActorSeatedAtDesk(actor, idx)) return;
        const stInfo = this.activeDesks.get(actor.seat.id);
        if (!stInfo?.active) return;
        const lx = actor.seat.deskX + 18;
        const ly = actor.seat.deskY - 4;
        const pal = ENGINE_PALETTES[stInfo.engine] || ENGINE_PALETTES.unknown;
        const [r, g, b] = hexToRgb(pal.dot || '#38bdf8');
        const rgb = `${r}, ${g}, ${b}`;
        drawRadialGlow(
          lx, ly, 26,
          `rgba(${rgb}, ${(0.20 * glowScale).toFixed(3)})`,
          `rgba(${rgb}, ${(0.07 * glowScale).toFixed(3)})`
        );
      });

      ctx.restore();

      // 3. Soft Cinematic HD-2D Edge Vignette (gently frames corners & focuses eye on the studio!)
      ctx.save();
      const cx = this.worldW * 0.5;
      const cy = this.worldH * 0.5;
      const outerR = Math.hypot(cx, cy) * 1.04;
      const innerR = outerR * 0.54;
      const vigAlpha = isNight ? 0.48 : (isDusk ? 0.38 : 0.28);
      const vg = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
      vg.addColorStop(0, 'rgba(6, 10, 20, 0)');
      vg.addColorStop(0.68, `rgba(6, 10, 20, ${(vigAlpha * 0.38).toFixed(3)})`);
      vg.addColorStop(1, `rgba(4, 7, 15, ${vigAlpha})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.worldW, this.worldH);
      ctx.restore();
    }

    renderFrame() {
      if (!this.ctx || !this.staticRoomCanvas) return;
      const ctx = this.ctx;
      const period = this.getEffectiveDayPeriod();

      const px = (x, y, w, h, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };

      // 1. Blit pre-baked static studio
      ctx.drawImage(this.staticRoomCanvas, 0, 0);

      // 2. Render Panoramic Skyline Windows + 3 North Wall Stations + Lounge Retro Arcade Cabinet
      this.drawPanoramicWindows(ctx, period);
      this.drawQuotaTvStation(ctx);
      this.drawKanbanBoardStation(ctx);
      this.drawSettingsBoothStation(ctx);

      const arcadeSt = this.stations.find((s) => s.id === 'arcade_cab');
      if (arcadeSt && window.ORCA_CLASSIC_HEROES?.drawArcade) {
        window.ORCA_CLASSIC_HEROES.drawArcade(
          ctx, arcadeSt.x, arcadeSt.y, this.tick, this.hoveredStationId === 'arcade_cab'
        );
      }

      // Render the 3 Interactive Wall Masterpiece Frames on Reading Lounge Gallery Wall!
      if (window.ORCA_CLASSIC_HEROES?.drawWallPaintingThumb) {
        this.stations.filter((s) => s.isPainting).forEach((pst) => {
          window.ORCA_CLASSIC_HEROES.drawWallPaintingThumb(
            ctx, pst.artIdx, pst.x, pst.y, pst.w, pst.h, this.hoveredStationId === pst.id
          );
        });
      }

      // Render West Wall Kairosoft Hall of Fame Trophy Cabinet!
      this.drawKairoTrophyCabinet(ctx);

      // Pantry Espresso Steam & Live Interactive Decor Prop Overlays!
      const eastX = Math.round(this.eastStartCol * TILE);
      const st = this.tick % 3;
      px(eastX + 64, 6 - st, 2, 2, 'rgba(255,255,255,0.62)');
      this.drawInteractiveDecorEffects(ctx);

      // Gliding Round Autonomous Lidar Robot Vacuum (`圆形激光扫地机器人`) in bottom corridor!
      const vacPos = this.getRobotVacPos();
      const vacX = vacPos.x, vacY = vacPos.y;
      const vacTurbo = this.propState.vacTurboTicks > 0;
      const vacHovered = this.hoveredPropId === 'robo_vac';
      px(vacX + 2, vacY + 9, 8, 2, 'rgba(0,0,0,0.28)');
      px(vacX + 2, vacY,     8, 10, vacHovered ? '#fde047' : '#141018');
      px(vacX,     vacY + 2, 12, 6, vacHovered ? '#fde047' : '#141018');
      px(vacX + 1, vacY + 1, 10, 8, '#141018');
      px(vacX + 2, vacY + 1, 8, 8, '#f8fafc');
      px(vacX + 1, vacY + 2, 10, 6, '#f8fafc');
      px(vacX + 4, vacY + 3, 4, 4, vacTurbo ? '#fde047' : '#cbd5e1');
      px(vacX + 5, vacY + 4, 2, 2, vacTurbo ? '#f43f5e' : ((this.tick % 4 === 0) ? '#4ade80' : '#38bdf8'));
      if (vacTurbo) {
        // Sparkle trail behind turbo robot vacuum!
        const spX = vacX + ((this.tick % 2 === 0) ? -4 : 13);
        px(spX, vacY + 3, 2, 2, '#38bdf8');
        px(vacX + 5, vacY - 3, 2, 2, '#4ade80');
      }

      // 3. Depth-sorted Ergonomic Office Chairs, Desks, Interactive Plants, Sofas, 3 Custom Pets & Heroes
      const drawList = [];
      const add = (zY, fn) => drawList.push({ zY, fn });

      this.enqueueInteractivePlants(ctx, add);

      // Sleek dark-graphite ergonomic office chair for idle desks (no more dining-room wooden chairs!)
      const idleErgoChair = this.imgs.CUSHIONED_CHAIR_FRONT
        ? this.getTintedCanvas('CUSHIONED_CHAIR_FRONT', { h: 220, s: 16, b: -26, c: 12 })
        : null;

      // Only show laptop & active chair on desks where an engineer has physically arrived and is seated
      const seatedSeatIds = new Set();
      this.actors.forEach((actor, idx) => {
        if (this.isActorSeatedAtDesk(actor, idx)) {
          seatedSeatIds.add(actor.seat.id);
        }
      });

      this.studioSeats.forEach((seat) => {
        const rawSt = this.activeDesks.get(seat.id);
        const stInfo = (rawSt?.active && seatedSeatIds.has(seat.id)) ? rawSt : null;
        const cy = (seat.row - 0.45) * TILE;
        add(cy + 16, () => {
          if (stInfo?.active) {
            const pal = ENGINE_PALETTES[stInfo.engine] || ENGINE_PALETTES.unknown;
            if (this.imgs.CUSHIONED_CHAIR_FRONT) {
              const tintedChair = this.getTintedCanvas('CUSHIONED_CHAIR_FRONT', {
                h: pal.hues[0], s: 65, b: -6, c: 15
              });
              ctx.drawImage(tintedChair, Math.round(seat.col * TILE), Math.round(cy + 8));
            }
          } else if (idleErgoChair) {
            ctx.drawImage(idleErgoChair, Math.round(seat.col * TILE), Math.round(cy + 10));
          }
        });

        add(seat.deskY + 19, () => {
          this.drawStudioWorkstation(ctx, seat, stInfo ? { ...stInfo, blink: this.tick % 2 === 0 } : null);
        });
      });

      // Lounge Sofas & Coffee Table
      const sofaCenterCol = this.eastStartCol + 4.1;
      add(13.5 * TILE, () => ctx.drawImage(this.imgs.SOFA_FRONT, Math.round(sofaCenterCol * TILE), Math.round(12.3 * TILE)));
      add(15.3 * TILE, () => {
        ctx.drawImage(this.imgs.SOFA_SIDE, Math.round((sofaCenterCol - 1.2) * TILE), Math.round(13.3 * TILE));
        ctx.save();
        ctx.translate(Math.round((sofaCenterCol + 2.2) * TILE) + 16, Math.round(13.3 * TILE));
        ctx.scale(-1, 1);
        ctx.drawImage(this.imgs.SOFA_SIDE, 0, 0);
        ctx.restore();
        ctx.drawImage(this.imgs.COFFEE_TABLE, Math.round(sofaCenterCol * TILE), Math.round(13.4 * TILE));
        ctx.drawImage(this.imgs.COFFEE, Math.round((sofaCenterCol + 0.6) * TILE), Math.round(13.6 * TILE));
      });
      add(16.5 * TILE, () => ctx.drawImage(this.imgs.SOFA_BACK, Math.round(sofaCenterCol * TILE), Math.round(15.4 * TILE)));

      // 4. Three Custom Interactive Office Pets
      if (window.ORCA_CLASSIC_HEROES?.getPetSprite) {
        this.pets.forEach((pet) => {
          const ps = this.getPetWorldState(pet);
          const excited = pet.reactTicks > 0;
          const jumpY = excited ? ((pet.reactTicks % 2) * 3) : 0;
          const frame = excited ? this.tick : (ps.moving ? Math.floor(this.tick / 2) : 0);
          const spr = window.ORCA_CLASSIC_HEROES.getPetSprite(pet.specKey, frame, excited);
          if (!spr) return;

          add(ps.y + ps.h, () => {
            px(ps.x + 3, ps.y + spr.height - 4, ps.w - 6, 3, 'rgba(0,0,0,0.28)');
            ctx.save();
            if (!ps.faceRight) {
              ctx.translate(Math.round(ps.x) + spr.width, Math.round(ps.y - jumpY));
              ctx.scale(-1, 1);
              ctx.drawImage(spr, 0, 0);
            } else {
              ctx.drawImage(spr, Math.round(ps.x), Math.round(ps.y - jumpY));
            }
            ctx.restore();

            if (excited) {
              const lift = (20 - pet.reactTicks) * 0.7;
              const hx = Math.round(ps.x + ps.w / 2 - 3);
              const hy = Math.round(ps.y - 7 - lift);
              px(hx, hy + 1, 2, 2, '#f43f5e');
              px(hx + 3, hy + 1, 2, 2, '#f43f5e');
              px(hx, hy + 2, 5, 2, '#f43f5e');
              px(hx + 1, hy + 4, 3, 1, '#f43f5e');
              px(hx + 2, hy + 5, 1, 1, '#f43f5e');
              if (this.tick % 2 === 0) px(hx + 7, hy + 2, 2, 2, '#fde047');
            }
          });
        });
      }

      // 4B. Kairosoft Studio Supervisor NPC: 森野熊 (Morino Bear)
      if (window.ORCA_CLASSIC_HEROES?.getMorinoBearSprite) {
        const ms = this.getMorinoWorldState();
        const alertKind = this.telemetry.hasDanger
          ? 'danger'
          : ((this.telemetry.hasWarning || this.telemetry.waitingCount > 0) ? 'warn' : null);
        const excited = this.morinoBear.reactTicks > 0;
        const mSpr = window.ORCA_CLASSIC_HEROES.getMorinoBearSprite(
          excited ? this.tick : (ms.moving ? Math.floor(this.tick / 2) : 0),
          alertKind
        );
        if (mSpr) {
          add(ms.y + ms.h, () => {
            px(ms.x + 4, ms.y + ms.h - 2, 14, 3, 'rgba(0,0,0,0.30)');
            const jy = excited ? ((this.morinoBear.reactTicks % 2) * 2) : 0;
            ctx.drawImage(mSpr, Math.round(ms.x), Math.round(ms.y - jy));
          });
        }
      }

      // 5. Active Task Heroes, 4-Tier Kairosoft Flame Aura, Classic Sidekicks & ★1UP Coin
      this.actors.forEach((actor, idx) => {
        const pos = this.getActorPixelPos(actor, idx);
        const sheet = this.getCharacterSheet(actor);
        const t = actor.task;
        const isSel = this.selectedId === t.id && this.dialogOpen;
        const isHov = this.hoveredActorId === t.id;

        add(pos.y + 30, () => {
          if (isSel || isHov) {
            px(pos.x + 1, pos.y + 28, 14, 4, isSel ? 'rgba(129, 140, 248, 0.65)' : 'rgba(253, 224, 71, 0.45)');
            px(pos.x, pos.y + 29, 16, 3, isSel ? 'rgba(255, 255, 255, 0.85)' : 'rgba(254, 240, 138, 0.75)');
          } else if (t.state === 'waiting') {
            const pulse = this.tick % 2 === 0;
            px(pos.x - 2, pos.y + 27, 20, 5, pulse ? 'rgba(251, 191, 36, 0.55)' : 'rgba(245, 158, 11, 0.25)');
            px(pos.x, pos.y + 28, 16, 4, pulse ? '#fbbf24' : '#d97706');
          } else {
            px(pos.x + 2, pos.y + 28, 12, 3, 'rgba(0,0,0,0.34)');
          }

          if (t.state === 'working' && actor.auraTier > 0 && !pos.walking) {
            this.drawKairoAura(ctx, pos.x, pos.y, actor.auraTier, idx);
          }

          let dirRow = 0, flipX = false;
          if (pos.dir === 'up') dirRow = 1;
          else if (pos.dir === 'right') dirRow = 2;
          else if (pos.dir === 'left') { dirRow = 2; flipX = true; }

          let frameCol = 1;
          let jumpOffset = 0;
          if (pos.celebTicks > 14) {
            frameCol = 1;
            jumpOffset = (pos.celebTicks % 2) * 3;
          } else if (pos.walking) {
            frameCol = [0, 1, 2, 1][this.tick % 4];
          } else if (actor.pose === 'read') {
            frameCol = 5 + (Math.floor((this.tick + idx) / 3) % 2);
          } else if (t.state === 'working') {
            frameCol = 3 + ((actor.auraTier >= 2 ? (this.tick * 2 + idx) : (this.tick + idx)) % 2);
          } else if (t.state === 'waiting') {
            frameCol = Math.floor(this.tick / 2) % 2 === 0 ? 1 : 0;
          }

          const drawY = Math.round(pos.y - jumpOffset);
          const drawChar = () => {
            if (flipX) {
              ctx.save();
              ctx.translate(Math.round(pos.x) + 16, drawY);
              ctx.scale(-1, 1);
              ctx.drawImage(sheet, frameCol * 16, dirRow * 32, 16, 32, 0, 0, 16, 32);
              ctx.restore();
            } else {
              ctx.drawImage(sheet, frameCol * 16, dirRow * 32, 16, 32, Math.round(pos.x), drawY, 16, 32);
            }
          };

          if (isSel || t.state === 'waiting' || (t.state === 'working' && actor.auraTier >= 2)) {
            ctx.save();
            const auraHalo = actor.auraTier === 4
              ? ['#fde047', '#38bdf8', '#f472b6'][this.tick % 3]
              : (actor.auraTier === 3 ? '#f8fafc' : '#fb923c');
            const haloCol = isSel ? '#ffffff' : (t.state === 'waiting' ? '#fbbf24' : auraHalo);
            ctx.filter = `drop-shadow(1px 0 0 ${haloCol}) drop-shadow(-1px 0 0 ${haloCol}) drop-shadow(0 -1px 0 ${haloCol})`;
            drawChar();
            ctx.restore();
          } else {
            drawChar();
          }

          const subCnt = Math.min(4, t.activeSubagentCount || 0);
          if (subCnt > 0 && window.ORCA_CLASSIC_HEROES?.drawSidekick) {
            const engCol = (ENGINE_PALETTES[t.engine] || ENGINE_PALETTES.unknown).dot;
            const kind = (this.charStyle === 'classic' && actor.hero?.sidekick) ? actor.hero.sidekick : 'bit';
            for (let s = 0; s < subCnt; s++) {
              const ang = this.tick * 0.28 + (s * Math.PI * 2) / subCnt;
              const bx = Math.round(pos.x + 5 + Math.cos(ang) * 14);
              const by = Math.round(pos.y + 6 + Math.sin(ang) * 5);
              window.ORCA_CLASSIC_HEROES.drawSidekick(ctx, kind, engCol, bx, by, this.tick, s);
            }
          }

          // RPG Classic Golden Pixel "[ ! ]" Quest Exclamation Bubble for Waiting Agents (Zero Wide Text Strip!)
          if (t.state === 'waiting' && !pos.walking && pos.celebTicks <= 0) {
            const bob = (this.tick % 2 === 0) ? 0 : -2;
            const bx = Math.round(pos.x + 3);
            const by = Math.round(drawY - 11 + bob);
            // Speech tag rounded pixel box + bottom pointer tip
            px(bx + 1, by, 8, 10, '#141018');
            px(bx, by + 1, 10, 8, '#141018');
            px(bx + 4, by + 10, 2, 2, '#141018');
            px(bx + 1, by + 1, 8, 8, '#d97706');
            px(bx + 2, by + 1, 6, 7, '#fde047');
            px(bx + 1, by + 2, 8, 6, '#fde047');
            px(bx + 2, by + 2, 2, 1, '#ffffff');
            // Bold crimson-brown pixel "!" mark
            px(bx + 4, by + 2, 2, 4, '#7f1d1d');
            px(bx + 4, by + 7, 2, 1, '#7f1d1d');
          }

          if (pos.celebTicks > 0) {
            const rise = Math.min(18, (26 - pos.celebTicks) * 1.1);
            const cx = Math.round(pos.x + 4);
            const cy = Math.round(pos.y - 8 - rise);
            const spinNarrow = (pos.celebTicks % 4 === 1);
            if (spinNarrow) {
              px(cx + 2, cy, 4, 8, '#141018');
              px(cx + 3, cy + 1, 2, 6, '#fde047');
            } else {
              px(cx, cy, 8, 8, '#141018');
              px(cx + 1, cy + 1, 6, 6, '#facc15');
              px(cx + 2, cy + 1, 4, 1, '#fef9c3');
              px(cx + 3, cy + 2, 2, 4, '#fef08a');
            }
          }
        });
      });

      drawList.sort((a, b) => a.zY - b.zY);
      for (const item of drawList) item.fn();

      // 5B. Kairosoft Same-Repo Synergy Combo Arcs & Floating R&D Stat Bubbles / Bug Squash!
      this.drawKairoComboLinks(ctx);
      this.drawKairoOrbsAndPops(ctx);

      // 6. Modern Office Ceiling Zone Lighting Overlay
      this.renderLightingOverlay(ctx, period);

      this.syncOverlayPositions();
      if (this.dialogOpen) this.renderPortraitFrame();
    }

    loadKairoStats() {
      try {
        const raw = JSON.parse(sessionStorage.getItem('orca-kairo-stats') || 'null');
        if (raw && typeof raw.code === 'number') return raw;
      } catch {}
      return { code: 16, research: 12, bug: 7, synergy: 4 };
    }

    saveKairoStats() {
      try {
        sessionStorage.setItem('orca-kairo-stats', JSON.stringify(this.kairoStats));
      } catch {}
    }

    getKairoStats() {
      return { ...this.kairoStats };
    }

    classifyKairoOrbKind(actor) {
      const t = actor.task || {};
      const tool = String(t.toolName || '').toLowerCase();
      if (actor.pose === 'command' || /command|bash|exec|test|pytest|check|lint|build/.test(tool)) {
        return 'bug';
      }
      if ((t.activeSubagentCount || 0) > 0 && ((this.tick + (actor.engineRank || 0)) % 3 === 0)) {
        return 'synergy';
      }
      if (actor.pose === 'read' || /read|grep|glob|search|list|fetch|view/.test(tool)) {
        return 'research';
      }
      return 'code';
    }

    spawnKairoOrbForActor(actor, initialAge = 0) {
      const idx = this.actors.indexOf(actor);
      const pos = this.getActorPixelPos(actor, Math.max(0, idx));
      if (pos.walking) return;
      const kind = this.classifyKairoOrbKind(actor);
      const seed = (this.tick + (idx + 1) * 13) & 255;
      this.kairoOrbs.push({
        x: pos.x + 8 + ((seed % 9) - 4),
        y: pos.y + 4 - initialAge * 1.1,
        kind,
        seed,
        age: initialAge,
        maxAge: kind === 'bug' ? 9 : 16
      });
    }

    popKairoOrb(orb, isBonus = false) {
      const gain = isBonus ? 2 : 1;
      if (orb.kind === 'bug') this.kairoStats.bug += gain;
      else if (orb.kind === 'research') this.kairoStats.research += gain;
      else if (orb.kind === 'synergy') this.kairoStats.synergy += gain;
      else this.kairoStats.code += gain;
      this.saveKairoStats();

      const colMap = { code: '#38bdf8', research: '#fde047', bug: '#e879f9', synergy: '#4ade80' };
      const label = orb.kind === 'bug'
        ? '🔨BUG-1'
        : (isBonus ? `+${gain}★` : `+${gain}`);
      this.kairoPops.push({
        x: orb.x,
        y: orb.y,
        col: colMap[orb.kind] || '#fde047',
        label,
        age: 0,
        maxAge: 6
      });
    }

    hitTestKairoOrb(mx, my) {
      for (let i = this.kairoOrbs.length - 1; i >= 0; i--) {
        const o = this.kairoOrbs[i];
        if (Math.hypot(mx - o.x, my - o.y) <= 10) {
          return i;
        }
      }
      return -1;
    }

    getMorinoWorldState() {
      const partX = Math.round(this.partCol * TILE);
      const paused = this.morinoBear.reactTicks > 0;
      const ph = (this.tick * 0.055 + 0.9) % (Math.PI * 2);
      const x = partX - 44;
      const y = paused ? (5.1 * TILE) : ((4.1 + (Math.sin(ph) + 1) * 1.35) * TILE);
      return { x, y, w: 22, h: 28, moving: !paused };
    }

    hitTestMorino(mx, my) {
      const ms = this.getMorinoWorldState();
      return mx >= ms.x - 3 && mx <= ms.x + ms.w + 3 && my >= ms.y - 3 && my <= ms.y + ms.h + 3;
    }

    interactWithMorino() {
      const doneCnt = Math.max(this.telemetry.doneCount || 0, this.rawData?.hallOfFame?.length || 0);
      const quotes = [
        tr('morino_q1', { code: this.kairoStats.code, research: this.kairoStats.research }),
        this.telemetry.waitingCount > 0
          ? tr('morino_q2_wait', { n: this.telemetry.waitingCount })
          : tr('morino_q2_ok', { done: doneCnt }),
        tr('morino_q3', { bug: this.kairoStats.bug }),
        tr('morino_q4')
      ];
      this.morinoBear.quoteText = quotes[this.morinoBear.quoteIdx % quotes.length];
      this.morinoBear.quoteIdx++;
      this.morinoBear.reactTicks = 24;
      if (this.imagesLoaded) this.renderFrame();
    }

    getKairoPhaseMeta(actor) {
      const t = actor.task || {};
      const tool = String(t.toolName || '').toLowerCase();
      if ((t.activeSubagentCount || 0) > 0) {
        return { icon: '🧚', short: tr('phase_swarm'), pct: 96, col: '#4ade80', hi: '#bbf7d0' };
      }
      if (actor.pose === 'command' || /command|bash|exec|test|pytest|check|lint|build/.test(tool)) {
        return { icon: '🔧', short: tr('phase_verify'), pct: 86, col: '#c084fc', hi: '#f3e8ff' };
      }
      if (actor.pose === 'read' || /read|grep|glob|search|list|fetch|view/.test(tool)) {
        return { icon: '💡', short: tr('phase_plan'), pct: 34, col: '#fbbf24', hi: '#fef08a' };
      }
      if (t.toolName) {
        return { icon: '💾', short: tr('phase_code'), pct: 66, col: '#38bdf8', hi: '#bae6fd' };
      }
      return { icon: '💭', short: tr('phase_think'), pct: 24, col: '#818cf8', hi: '#c7d2fe' };
    }

    drawKairoTrophyCabinet(ctx) {
      const st = this.stations.find((s) => s.id === 'trophy_cabinet');
      if (!st) return;
      const hovered = this.hoveredStationId === 'trophy_cabinet';
      const wx0 = 4, wy0 = Math.round(7.3 * TILE);
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      // Warm Kairosoft Teak & Brass Trophy Showcase Credenza (Colored mahogany outline & soft AO)
      px(wx0 - 1, wy0 + 35, 22, 4, 'rgba(6, 9, 18, 0.28)');
      px(wx0, wy0 - 1, 20, 38, hovered ? '#fde047' : '#2e1a10');
      px(wx0 + 1, wy0, 18, 6, '#eab308');
      px(wx0 + 1, wy0 + 1, 18, 4, '#d97706');
      px(wx0 + 1, wy0 + 6, 18, 30, '#5c3a21');
      px(wx0 + 2, wy0 + 8, 16, 11, '#29180e');
      px(wx0 + 2, wy0 + 21, 16, 12, '#29180e');
      px(wx0 + 2, wy0 + 19, 16, 2, '#9a6238');

      const totalDone = Math.max(this.telemetry.doneCount || 0, this.rawData?.hallOfFame?.length || 0);
      // Shelf 1 (Top of Cabinet): Pure-Gold Kairo-kun Statue (9+) & Gold Cup (6+)
      if (totalDone >= 1) {
        // Bronze Trophy (1+)
        px(wx0 + 3, wy0 + 26, 5, 6, '#d97706');
        px(wx0 + 4, wy0 + 25, 3, 2, '#fbbf24');
      }
      if (totalDone >= 3) {
        // Silver Trophy (3+)
        px(wx0 + 11, wy0 + 25, 5, 7, '#cbd5e1');
        px(wx0 + 12, wy0 + 24, 3, 2, '#ffffff');
      }
      if (totalDone >= 6) {
        // Gold Trophy (6+)
        px(wx0 + 4, wy0 + 11, 5, 8, '#facc15');
        px(wx0 + 5, wy0 + 10, 3, 2, '#fef9c3');
      }
      if (totalDone >= 9) {
        // Ultimate Golden Kairo-kun Statue on Top Pedestal!
        px(wx0 + 7, wy0 - 8, 8, 8, '#141018');
        px(wx0 + 8, wy0 - 7, 6, 6, '#fde047');
        px(wx0 + 9, wy0 - 5, 1, 1, '#141018');
        px(wx0 + 12, wy0 - 5, 1, 1, '#141018');
        px(wx0 + 10, wy0 - 10, 2, 2, '#ef4444');
        if (this.tick % 3 === 0) {
          px(wx0 + 15, wy0 - 9, 2, 2, '#ffffff');
        }
      } else {
        // Gleaming top mini cup
        px(wx0 + 8, wy0 - 6, 6, 6, '#141018');
        px(wx0 + 9, wy0 - 5, 4, 5, totalDone >= 3 ? '#facc15' : '#d97706');
      }
    }

    drawKairoAura(ctx, x, y, auraTier, idx) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      // Authentic Kairosoft 4-Tier Flame Aura: 1=Blue, 2=Red, 3=White/Silver, 4=Rainbow!
      let outerCol = '#2563eb', innerCol = '#60a5fa', coreCol = 'rgba(191, 219, 254, 0.35)';
      if (auraTier === 2) {
        outerCol = '#dc2626'; innerCol = '#fb923c'; coreCol = 'rgba(254, 240, 138, 0.40)';
      } else if (auraTier === 3) {
        outerCol = '#64748b'; innerCol = '#f1f5f9'; coreCol = 'rgba(255, 255, 255, 0.48)';
      } else if (auraTier >= 4) {
        const rainbow = ['#f43f5e', '#eab308', '#22c55e', '#38bdf8', '#a855f7'];
        outerCol = rainbow[(this.tick + idx) % rainbow.length];
        innerCol = rainbow[(this.tick + idx + 2) % rainbow.length];
        coreCol = 'rgba(254, 249, 195, 0.52)';
      }

      const baseY = y + 25;
      const tongues = auraTier >= 3 ? 7 : 5;
      const startOff = auraTier >= 3 ? -2 : 0;
      for (let i = 0; i < tongues; i++) {
        const tx = x + startOff + i * 3;
        const fh = (auraTier >= 3 ? 13 : 9) + ((this.tick * 5 + i * 7 + idx * 3) % (6 + auraTier * 2));
        px(tx, baseY - fh, 3, fh, outerCol);
        const ih = Math.max(4, Math.round(fh * 0.62));
        px(tx + 0.5, baseY - ih, 2, ih, innerCol);
      }
      px(x + 2, y + 12, 12, 12, coreCol);

      // Rising Kairosoft fire sparks
      const sparkCnt = 2 + auraTier;
      for (let s = 0; s < sparkCnt; s++) {
        const sy = y + 20 - (((this.tick * 3 + s * 6 + idx * 2) % (15 + auraTier * 3)));
        const sx = x - 1 + ((s * 5 + this.tick + idx) % 18);
        px(sx, sy, 2, 2, s % 2 === 0 ? innerCol : '#ffffff');
      }
    }

    drawTinyPixelText(ctx, text, x, y, col) {
      const GLYPHS = {
        'A': ['010', '101', '111', '101', '101'],
        'B': ['110', '101', '110', '101', '110'],
        'C': ['111', '100', '100', '100', '111'],
        'D': ['110', '101', '101', '101', '110'],
        'E': ['111', '100', '110', '100', '111'],
        'G': ['111', '100', '101', '101', '111'],
        'M': ['101', '111', '111', '101', '101'],
        'O': ['111', '101', '101', '101', '111'],
        'T': ['111', '010', '010', '010', '010'],
        'U': ['101', '101', '101', '101', '111'],
        'X': ['101', '101', '010', '101', '101'],
        'Y': ['101', '101', '010', '010', '010'],
        '!': ['010', '010', '010', '000', '010'],
        '+': ['000', '010', '111', '010', '000'],
        '-': ['000', '000', '111', '000', '000'],
        '/': ['001', '001', '010', '100', '100'],
        '%': ['101', '001', '010', '100', '101'],
        '0': ['111', '101', '101', '101', '111'],
        '1': ['010', '110', '010', '010', '111'],
        '2': ['111', '001', '111', '100', '111'],
        '3': ['111', '001', '111', '001', '111'],
        '4': ['101', '101', '111', '001', '001'],
        '5': ['111', '100', '111', '001', '111'],
        '6': ['111', '100', '111', '101', '111'],
        '7': ['111', '001', '001', '010', '010'],
        '8': ['111', '101', '111', '101', '111'],
        '9': ['111', '101', '111', '001', '111']
      };
      ctx.fillStyle = col;
      let cx = Math.round(x);
      const cy = Math.round(y);
      for (const ch of String(text)) {
        const g = GLYPHS[ch];
        if (g) {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 3; c++) {
              if (g[r][c] === '1') ctx.fillRect(cx + c, cy + r, 1, 1);
            }
          }
        }
        cx += 4;
      }
    }

    drawKairoComboLinks(ctx) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      const byRepo = new Map();
      this.actors.forEach((actor, idx) => {
        const t = actor.task;
        if (t.state !== 'working' || !t.repo) return;
        const pos = this.getActorPixelPos(actor, idx);
        if (pos.walking) return;
        if (!byRepo.has(t.repo)) byRepo.set(t.repo, []);
        byRepo.get(t.repo).push({ actor, pos });
      });

      for (const [, group] of byRepo.entries()) {
        if (group.length < 2) continue;
        for (let i = 0; i < group.length - 1; i++) {
          const p0 = group[i].pos;
          const p1 = group[i + 1].pos;
          const x0 = p0.x + 8, y0 = p0.y + 8;
          const x1 = p1.x + 8, y1 = p1.y + 8;
          const dist = Math.hypot(x1 - x0, y1 - y0);
          const steps = Math.max(8, Math.min(36, Math.round(dist / 6)));
          const arcLift = Math.min(22, Math.max(10, dist * 0.16));

          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const ax = x0 + (x1 - x0) * t;
            const ay = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * arcLift;
            const isSpark = ((s + this.tick) % 5) === 0;
            px(ax - 1, ay - 1, isSpark ? 3 : 2, isSpark ? 3 : 2, isSpark ? '#ffffff' : '#facc15');
          }

          // Midpoint Crisp 3x5 Pixel-Font "COMBO!" Golden Badge
          const mx = Math.round((x0 + x1) / 2);
          const my = Math.round((y0 + y1) / 2 - arcLift - 6 + (this.tick % 2 === 0 ? 0 : -1));
          px(mx - 14, my, 28, 9, '#141018');
          px(mx - 13, my + 1, 26, 7, '#fde047');
          this.drawTinyPixelText(ctx, 'COMBO!', mx - 11, my + 2, '#7c2d12');
        }
      }
    }

    drawKairoOrbsAndPops(ctx) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      const orbPalette = {
        code:     { rim: '#0369a1', fill: '#38bdf8', hi: '#e0f2fe' },
        research: { rim: '#b45309', fill: '#fbbf24', hi: '#fef9c3' },
        synergy:  { rim: '#047857', fill: '#34d399', hi: '#d1fae5' },
        bug:      { rim: '#581c87', fill: '#a855f7', hi: '#f3e8ff' }
      };

      this.kairoOrbs.forEach((o) => {
        const pal = orbPalette[o.kind] || orbPalette.code;
        const bx = Math.round(o.x), by = Math.round(o.y);

        // Pixel circle silhouette (9x9)
        px(bx - 3, by - 4, 7, 9, '#141018');
        px(bx - 4, by - 3, 9, 7, '#141018');
        px(bx - 3, by - 3, 7, 7, pal.rim);
        px(bx - 2, by - 3, 5, 6, pal.fill);
        px(bx - 3, by - 2, 7, 5, pal.fill);
        px(bx - 2, by - 2, 2, 2, pal.hi);

        if (o.kind === 'bug') {
          px(bx - 1, by, 1, 1, '#141018');
          px(bx + 1, by, 1, 1, '#141018');
          if (o.age >= 6) {
            const swing = o.age >= 8 ? 2 : 0;
            px(bx + 5, by - 5 + swing, 2, 6, '#92400e');
            px(bx + 3, by - 7 + swing, 6, 3, '#facc15');
          }
        } else {
          px(bx - 2, by, 3, 1, '#0f172a');
          px(bx - 1, by - 1, 1, 3, '#0f172a');
          px(bx + 2, by - 1, 1, 3, '#0f172a');
        }
      });

      this.kairoPops.forEach((p) => {
        const r = p.age * 2.2;
        px(p.x - r, p.y, 2, 2, p.col);
        px(p.x + r, p.y, 2, 2, p.col);
        px(p.x, p.y - r, 2, 2, '#ffffff');
        px(p.x, p.y + r, 2, 2, p.col);
        const cleanTxt = p.label.includes('BUG') ? 'BUG-1' : (p.label.includes('2') ? '+2' : '+1');
        const tx = Math.round(p.x - (cleanTxt.length * 2));
        const ty = Math.round(p.y - 7 - p.age);
        px(tx - 1, ty - 1, cleanTxt.length * 4 + 1, 7, 'rgba(15, 23, 42, 0.78)');
        this.drawTinyPixelText(ctx, cleanTxt, tx, ty, p.col);
      });
    }

    triggerKairoShowcase() {
      const workingActors = this.actors.filter((a) => a.task.state === 'working');
      const targets = workingActors.length ? workingActors : this.actors;
      const kinds = ['code', 'research', 'bug', 'synergy'];
      kinds.forEach((k, i) => {
        const base = targets[i % Math.max(1, targets.length)];
        const pos = base ? this.getActorPixelPos(base, i) : { x: (6 + i * 3) * TILE, y: 6 * TILE };
        this.kairoOrbs.push({
          x: pos.x + 8 + (i - 1) * 6,
          y: pos.y + 4,
          kind: k,
          seed: i * 19,
          age: k === 'bug' ? 6 : 2,
          maxAge: k === 'bug' ? 9 : 16
        });
      });
      this.interactWithMorino();
      if (this.imagesLoaded) this.renderFrame();
    }

    rebuildOverlayDom() {
      if (!this.overlayEl) return;
      this.overlayEl.innerHTML = '';

      this.bubbleEls.clear();
      this.actors.forEach((actor) => {
        const el = document.createElement('div');
        el.className = 'npc-bubble';
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectTask(actor.task.id, true);
        });
        this.overlayEl.appendChild(el);
        this.bubbleEls.set(actor.task.id, el);
      });

      this.petBubbleEls.clear();
      this.pets.forEach((pet) => {
        const pel = document.createElement('div');
        pel.className = 'npc-bubble pet-bubble';
        pel.style.display = 'none';
        this.overlayEl.appendChild(pel);
        this.petBubbleEls.set(pet.id, pel);
      });

      const mbEl = document.createElement('div');
      mbEl.className = 'npc-bubble morino-bubble';
      mbEl.style.display = 'none';
      this.overlayEl.appendChild(mbEl);
      this.morinoBubbleEl = mbEl;

      this.propBubbleEls.clear();
      [...this.decorProps.map((p) => p.id), 'robo_vac'].forEach((pid) => {
        const bel = document.createElement('div');
        bel.className = 'npc-bubble prop-bubble';
        bel.style.display = 'none';
        this.overlayEl.appendChild(bel);
        this.propBubbleEls.set(pid, bel);
      });
    }

    syncOverlayPositions() {
      if (!this.overlayEl) return;
      const workingCnt = this.actors.filter((a) => a.task.state === 'working').length;
      const highCrowd = workingCnt >= 10;
      const placed = [];

      this.actors.forEach((actor, idx) => {
        const t = actor.task;
        const el = this.bubbleEls.get(t.id);
        if (!el) return;

        const pos = this.getActorPixelPos(actor, idx);
        const isSel = this.selectedId === t.id && this.dialogOpen;
        const isHov = this.hoveredActorId === t.id;

        // Scheme A: Show sleek below-desk nameplate on hover (or in 'all' mode), never redundantly when RPG dialog is already open for this task!
        let visible = false;
        if (this.labelMode === 'all') {
          visible = (t.state === 'working' || t.state === 'waiting' || isHov) && !isSel;
        } else if (this.labelMode === 'none') {
          visible = false;
        } else {
          visible = isHov && !isSel;
        }

        if (!visible) {
          el.style.display = 'none';
          return;
        }
        el.style.display = 'inline-flex';

        const atDesk = this.isActorSeatedAtDesk(actor, idx);
        const anchorX = atDesk ? (actor.seat.deskX + 19) : (pos.x + 8);
        const anchorY = atDesk ? (actor.seat.deskY + 21) : (pos.y + 33);
        let pctX = (anchorX / this.worldW) * 100;
        let pctY = (anchorY / this.worldH) * 100;

        for (const prev of placed) {
          if (Math.abs(pctX - prev.x) < 9.0 && Math.abs(pctY - prev.y) < 4.5) {
            pctY = prev.y + 4.8;
          }
        }
        pctX = Math.max(7.0, Math.min(93.0, pctX));
        pctY = Math.max(8.0, Math.min(84.5, pctY));
        placed.push({ x: pctX, y: pctY });

        el.style.left = pctX.toFixed(2) + '%';
        el.style.top = pctY.toFixed(2) + '%';

        const showPhaseBar = t.state === 'working' && !pos.walking && pos.celebTicks <= 0;
        el.className = 'npc-bubble below-desk' +
          (showPhaseBar ? ' has-phase' : '') +
          ((isSel || isHov) ? ' selected' : '') +
          (t.state === 'waiting' ? ' waiting-urgent' : '') +
          (pos.celebTicks > 0 ? ' celeb-1up' : '');

        const pal = ENGINE_PALETTES[t.engine] || ENGINE_PALETTES.unknown;
        const repoShort = (t.repo || 'task').slice(0, highCrowd && !isSel && t.state !== 'waiting' ? 8 : 12);
        const auraIcons = ['', '💙', '❤️', '🤍', '🌈'];
        const auraTag = auraIcons[actor.auraTier || 0] || '';
        const phMeta = showPhaseBar ? this.getKairoPhaseMeta(actor) : null;
        let actText = '';
        if (pos.celebTicks > 0) {
          actText = tr('act_1up');
        } else if (t.state === 'waiting') {
          actText = pos.walking
            ? tr('act_walk_wait')
            : tr('act_wait', { dur: window.formatDuration ? window.formatDuration(t.stateStartedAt) : '' }).trim();
        } else if (t.state === 'working') {
          if (pos.walking) actText = tr('act_walk_work');
          else if (t.activeSubagentCount > 0) actText = `${auraTag || '✦'}+${t.activeSubagentCount} ${phMeta ? phMeta.short : ''}`.trim();
          else if (t.toolName) actText = `${auraTag}${phMeta ? phMeta.icon : ''}${t.toolName}`;
          else actText = highCrowd ? tr('act_thinking_short') : tr('act_thinking');
        } else {
          actText = t.unread ? tr('act_new_done') : tr('act_resting');
        }

        const ck = `${pal.short}|${repoShort}|${actText}|${isSel ? 1 : 0}|${showPhaseBar ? pal.dot : ''}`;
        if (el.dataset.ck !== ck) {
          el.dataset.ck = ck;
          const esc = window.esc || ((s) => String(s || ''));
          const rowHtml = `<span class="b-row"><span class="b-dot" style="background:${pal.dot}"></span><span class="b-name">${esc(repoShort)}</span><span class="b-sep">·</span><span class="b-act">${esc(actText)}</span></span>`;
          const barHtml = showPhaseBar
            ? `<span class="b-phase-track"><span class="b-phase-fill" style="width:100%;background:${pal.dot}"></span></span>`
            : '';
          el.innerHTML = rowHtml + barHtml;
        }
      });

      if (this.morinoBubbleEl) {
        if (this.morinoBear.reactTicks <= 0) {
          this.morinoBubbleEl.style.display = 'none';
        } else {
          const ms = this.getMorinoWorldState();
          const mxPct = Math.max(14, Math.min(86, ((ms.x + ms.w / 2) / this.worldW) * 100));
          const myPct = Math.max(13, Math.min(92, ((ms.y - 3) / this.worldH) * 100));
          this.morinoBubbleEl.style.display = 'inline-flex';
          this.morinoBubbleEl.style.left = mxPct.toFixed(2) + '%';
          this.morinoBubbleEl.style.top = myPct.toFixed(2) + '%';
          if (this.morinoBubbleEl.dataset.qt !== this.morinoBear.quoteText) {
            this.morinoBubbleEl.dataset.qt = this.morinoBear.quoteText;
            this.morinoBubbleEl.textContent = this.morinoBear.quoteText;
          }
        }
      }

      this.pets.forEach((pet) => {
        const pel = this.petBubbleEls.get(pet.id);
        if (!pel) return;
        if (pet.reactTicks <= 0) {
          pel.style.display = 'none';
          return;
        }
        const ps = this.getPetWorldState(pet);
        pel.style.display = 'inline-flex';
        pel.style.left = (((ps.x + ps.w / 2) / this.worldW) * 100).toFixed(2) + '%';
        pel.style.top = (((ps.y - 4) / this.worldH) * 100).toFixed(2) + '%';
        if (pel.dataset.qt !== pet.quoteText) {
          pel.dataset.qt = pet.quoteText;
          pel.textContent = pet.quoteText;
        }
      });

      // Sync interactive decor prop bubbles when clicked!
      for (const [pid, bel] of this.propBubbleEls.entries()) {
        const eff = this.propState.effects.get(pid);
        if (!eff || eff.ticks <= 0) {
          bel.style.display = 'none';
          continue;
        }
        let anchorX = 0, anchorY = 0;
        if (pid === 'robo_vac') {
          const vp = this.getRobotVacPos();
          anchorX = vp.x + 6;
          anchorY = vp.y - 3;
        } else {
          const pr = this.decorProps.find((d) => d.id === pid);
          if (!pr) { bel.style.display = 'none'; continue; }
          anchorX = pr.x + pr.w / 2;
          anchorY = pr.isWindow ? (pr.y + pr.h + 15) : Math.max(46, pr.y - 2);
        }
        const rawPctX = Math.max(2.5, Math.min(97.5, (anchorX / this.worldW) * 100));
        const clampY = Math.max(13, Math.min(94, (anchorY / this.worldH) * 100));
        const edgeCls = rawPctX < 13 ? ' align-left' : (rawPctX > 87 ? ' align-right' : '');
        bel.className = 'npc-bubble prop-bubble' + edgeCls;
        bel.style.display = 'inline-flex';
        bel.style.left = rawPctX.toFixed(2) + '%';
        bel.style.top = clampY.toFixed(2) + '%';
        if (bel.dataset.qt !== eff.quote) {
          bel.dataset.qt = eff.quote;
          bel.textContent = eff.quote;
        }
      }
    }

    getRobotVacPos() {
      const vacPh = (this.tick * 0.035 + this.propState.vacPhaseShift) % (Math.PI * 2);
      const vacX = Math.round((3.5 + this.shiftCol + (Math.sin(vacPh) + 1) * 6.5) * TILE);
      const vacY = Math.round(18.95 * TILE);
      return { x: vacX, y: vacY, w: 12, h: 10 };
    }

    /**
     * Draw Persistent States (Flipchart Page 0/1/2, Floor Lamp Color/Glow) & Active Click Animations on Office Props!
     */
    drawInteractiveDecorEffects(ctx) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      // 1. Persistent Flipchart Page Content (0: Architecture, 1: Sprint Trend Line, 2: Pixel Smiley!)
      const fc = this.decorProps.find((p) => p.id === 'flipchart');
      if (fc) {
        const pg = this.propState.flipPage;
        if (pg === 1) {
          px(fc.x + 1, fc.y + 1, 18, 17, '#f8fafc');
          px(fc.x + 2, fc.y + 2, 16, 2, '#10b981');
          // Rising green pixel trend chart + red target line!
          px(fc.x + 3, fc.y + 14, 14, 1, '#94a3b8');
          px(fc.x + 4, fc.y + 12, 3, 2, '#22c55e');
          px(fc.x + 8, fc.y + 9,  3, 5, '#22c55e');
          px(fc.x + 12, fc.y + 6, 3, 8, '#16a34a');
        } else if (pg === 2) {
          px(fc.x + 1, fc.y + 1, 18, 17, '#fef9c3');
          px(fc.x + 2, fc.y + 2, 16, 2, '#f59e0b');
          // Cute Pixel Smiley Easter Egg!
          px(fc.x + 6, fc.y + 7, 2, 2, '#141018');
          px(fc.x + 12, fc.y + 7, 2, 2, '#141018');
          px(fc.x + 6, fc.y + 12, 2, 1, '#ef4444');
          px(fc.x + 8, fc.y + 13, 4, 1, '#ef4444');
          px(fc.x + 12, fc.y + 12, 2, 1, '#ef4444');
        }
        const fcEff = this.propState.effects.get('flipchart');
        if (fcEff && fcEff.ticks > 14) {
          px(fc.x + 1, fc.y + 3, 18, 5, '#ffffff');
        }
      }

      // 2. Persistent Floor Lamp Shade Mode (0: Warm Gold, 1: Rose Coral, 2: Off — radial light pool rendered in HD-2D lighting pass)
      const fl = this.decorProps.find((p) => p.id === 'floor_lamp');
      if (fl) {
        const lm = this.propState.lampMode;
        const shadeCol = lm === 0 ? '#fef08a' : (lm === 1 ? '#fda4af' : '#64748b');
        px(fl.x + 2, fl.y + 3, 6, 5, shadeCol);
      }

      // 3. Printer Scanner Beam & Ejecting A4 Sheet
      const prEff = this.propState.effects.get('printer');
      const pr = this.decorProps.find((p) => p.id === 'printer');
      if (pr && prEff && prEff.ticks > 0) {
        const scanX = pr.x + 2 + ((prEff.maxTicks - prEff.ticks) % 20);
        px(scanX, pr.y + 2, 3, 3, '#4ade80'); // green laser scanner sweep
        const eject = Math.min(7, Math.floor((prEff.maxTicks - prEff.ticks) / 2));
        px(pr.x + 7, pr.y + 13, 11, 2 + eject, '#ffffff');
        if (eject >= 3) {
          px(pr.x + 9, pr.y + 15, 7, 1, '#3b82f6');
          px(pr.x + 9, pr.y + 17, 5, 1, '#ef4444');
        }
      }

      // 4. Shredder Paper Confetti
      const shEff = this.propState.effects.get('shredder');
      const sh = this.decorProps.find((p) => p.id === 'shredder');
      if (sh && shEff && shEff.ticks > 0) {
        const inH = Math.max(1, Math.floor(shEff.ticks / 4));
        px(sh.x + 4, sh.y - inH, 6, inH + 1, '#fef08a');
        px(sh.x + 5 + (this.tick % 3), sh.y + 8 + (this.tick % 3), 1, 2, '#f8fafc');
        px(sh.x + 8 - (this.tick % 2), sh.y + 9 + ((this.tick + 1) % 3), 1, 2, '#93c5fd');
      }

      // 5. Credenza Golden Trophy Star Gleam
      const crEff = this.propState.effects.get('credenza');
      const cr = this.decorProps.find((p) => p.id === 'credenza');
      if (cr && crEff && crEff.ticks > 0 && this.tick % 2 === 0) {
        const tx = cr.x + 12, ty = cr.y - 2;
        px(tx, ty - 2, 1, 5, '#ffffff');
        px(tx - 2, ty, 5, 1, '#ffffff');
        px(tx, ty, 1, 1, '#fde047');
      }

      // 6. Air Purifier Rising Fresh Mint Breeze Particles
      const apEff = this.propState.effects.get('air_purifier');
      const ap = this.decorProps.find((p) => p.id === 'air_purifier');
      if (ap && apEff && apEff.ticks > 0) {
        for (let i = 0; i < 3; i++) {
          const by = ap.y - 2 - (((this.tick * 3 + i * 5) % 14));
          const bx = ap.x + 2 + i * 3 + ((this.tick + i) % 2);
          px(bx, by, 2, 2, i % 2 === 0 ? '#67e8f9' : '#6ee7b7');
        }
      }

      // 7. Soda Vending Machine Dropping Bouncing Can
      const vdEff = this.propState.effects.get('vending');
      const vd = this.decorProps.find((p) => p.id === 'vending');
      if (vd && vdEff && vdEff.ticks > 0) {
        const canColors = ['#ef4444', '#22c55e', '#f97316', '#38bdf8'];
        const cCol = canColors[vdEff.roll % canColors.length];
        const bounce = (vdEff.ticks > 12) ? (vdEff.ticks - 12) : (vdEff.ticks % 2);
        const cy = vd.y + 33 - bounce;
        px(vd.x + 8, cy, 5, 6, '#141018');
        px(vd.x + 9, cy + 1, 3, 4, cCol);
        px(vd.x + 9, cy + 1, 3, 1, '#f8fafc');
      }

      // 8. Water Cooler Rising Bubbles
      const wcEff = this.propState.effects.get('water_cooler');
      const wc = this.decorProps.find((p) => p.id === 'water_cooler');
      if (wc && wcEff && wcEff.ticks > 0) {
        const b1 = (this.tick * 2) % 7;
        const b2 = (this.tick * 2 + 4) % 7;
        px(wc.x + 5, wc.y + 8 - b1, 2, 2, '#ffffff');
        px(wc.x + 8, wc.y + 8 - b2, 1, 1, '#e0f2fe');
      }

      // 9. Espresso Machine Extra Steam Cloud + Fresh Cup
      const esEff = this.propState.effects.get('espresso');
      const es = this.decorProps.find((p) => p.id === 'espresso');
      if (es && esEff && esEff.ticks > 0) {
        for (let s = 0; s < 3; s++) {
          const sy = es.y - 2 - (((this.tick * 2 + s * 3) % 9));
          px(es.x + 8 + (s % 2) * 3, sy, 3, 2, 'rgba(255,255,255,0.85)');
        }
        px(es.x + 17, es.y + 3, 5, 5, '#141018');
        px(es.x + 18, es.y + 4, 3, 3, '#ffffff');
        px(es.x + 18, es.y + 4, 3, 1, '#92400e');
      }

      // Subtle Hover Highlight Outline on Hovered Prop
      if (this.hoveredPropId && this.hoveredPropId !== 'robo_vac') {
        const hp = this.decorProps.find((p) => p.id === this.hoveredPropId);
        if (hp && !hp.isWindow) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(hp.x) - 0.5, Math.round(hp.y) - 0.5, Math.round(hp.w) + 1, Math.round(hp.h) + 1);
        }
      }
    }

    canvasEventToWorld(e) {
      const rect = this.worldCanvas.getBoundingClientRect();
      return {
        mx: ((e.clientX - rect.left) / rect.width) * this.worldW,
        my: ((e.clientY - rect.top) / rect.height) * this.worldH
      };
    }

    hitTestStation(mx, my) {
      for (const st of this.stations) {
        if (mx >= st.x - 2 && mx <= st.x + st.w + 2 && my >= st.y && my <= st.y + st.h + 2) {
          return st;
        }
      }
      return null;
    }

    hitTestPet(mx, my) {
      for (const pet of this.pets) {
        const ps = this.getPetWorldState(pet);
        if (mx >= ps.x - 4 && mx <= ps.x + ps.w + 4 && my >= ps.y - 4 && my <= ps.y + ps.h + 4) {
          return pet;
        }
      }
      return null;
    }

    isActorSeatedAtDesk(actor, idx) {
      if (!actor || actor.task.state !== 'working' || !actor.seat) return false;
      const pos = this.getActorPixelPos(actor, idx);
      if (pos.walking) return false;
      const seatX = actor.seat.col * TILE;
      const seatY = (actor.seat.row - 1) * TILE;
      return Math.hypot(pos.x - seatX, pos.y - seatY) <= 4;
    }

    hitTestActor(mx, my) {
      let best = null, bestDist = 22;
      this.actors.forEach((actor, idx) => {
        const pos = this.getActorPixelPos(actor, idx);
        const d = Math.hypot(mx - (pos.x + 8), my - (pos.y + 16));
        if (d < bestDist) { bestDist = d; best = actor; }
      });
      if (best) return best;
      // Also match hovering/clicking anywhere on an occupied workstation desk!
      for (let i = 0; i < this.actors.length; i++) {
        const actor = this.actors[i];
        if (this.isActorSeatedAtDesk(actor, i)) {
          const dx = actor.seat.deskX, dy = actor.seat.deskY;
          if (mx >= dx - 2 && mx <= dx + 42 && my >= dy - 12 && my <= dy + 20) {
            return actor;
          }
        }
      }
      return null;
    }

    interactWithPet(pet) {
      const rawSpec = window.ORCA_CLASSIC_HEROES?.pets?.[pet.specKey];
      const spec = window.ORCA_I18N ? window.ORCA_I18N.petMeta(pet.specKey, rawSpec) : rawSpec;
      if (!spec) return;
      pet.quoteText = spec.quotes[pet.quoteIdx % spec.quotes.length];
      pet.quoteIdx++;
      pet.reactTicks = 20;
      if (this.imagesLoaded) this.renderFrame();
    }

    hitTestDecorProp(mx, my) {
      const vp = this.getRobotVacPos();
      if (mx >= vp.x - 3 && mx <= vp.x + vp.w + 3 && my >= vp.y - 3 && my <= vp.y + vp.h + 3) {
        return { id: 'robo_vac', labelKey: 'prop_vac' };
      }
      for (const p of this.decorProps) {
        if (mx >= p.x - 2 && mx <= p.x + p.w + 2 && my >= p.y - 2 && my <= p.y + p.h + 2) {
          return p;
        }
      }
      return null;
    }

    interactWithDecorProp(prop) {
      const pid = prop.id;
      const roll = (this.tick + (this.propState.effects.get(pid)?.roll ?? -1) + 1) >>> 0;
      let quote = '';
      let ticks = 20;

      if (pid === 'robo_vac') {
        this.propState.vacTurboTicks = 22;
        const msgs = [tr('pq_vac_1'), tr('pq_vac_2'), tr('pq_vac_3')];
        quote = msgs[roll % msgs.length];
        ticks = 22;
      } else if (pid === 'printer') {
        const msgs = [
          tr('pq_prn_1', { done: this.telemetry.doneCount }),
          tr('pq_prn_2')
        ];
        quote = msgs[roll % msgs.length];
        ticks = 22;
      } else if (pid === 'shredder') {
        quote = tr('pq_shred');
        ticks = 18;
      } else if (pid === 'air_purifier') {
        quote = tr('pq_purifier');
        ticks = 22;
      } else if (pid === 'flipchart') {
        this.propState.flipPage = (this.propState.flipPage + 1) % 3;
        localStorage.setItem('orca-prop-flip-page', String(this.propState.flipPage));
        const pageNames = [tr('pq_flip_0'), tr('pq_flip_1'), tr('pq_flip_2')];
        quote = pageNames[this.propState.flipPage];
        ticks = 20;
      } else if (pid === 'vending') {
        const cans = [tr('pq_vend_1'), tr('pq_vend_2'), tr('pq_vend_3')];
        quote = cans[roll % cans.length];
        ticks = 20;
      } else if (pid === 'water_cooler') {
        quote = tr('pq_cooler');
        ticks = 18;
      } else if (pid === 'espresso') {
        quote = roll % 2 === 0 ? tr('pq_esp_1') : tr('pq_esp_2');
        ticks = 20;
      } else if (pid === 'floor_lamp') {
        this.propState.lampMode = (this.propState.lampMode + 1) % 3;
        localStorage.setItem('orca-prop-lamp-mode', String(this.propState.lampMode));
        const lMsgs = [tr('pq_lamp_0'), tr('pq_lamp_1'), tr('pq_lamp_2')];
        quote = lMsgs[this.propState.lampMode];
        ticks = 18;
      } else if (prop.isWindow) {
        const period = this.getEffectiveDayPeriod();
        quote = period === 'day' ? tr('pq_win_day') : tr('pq_win_night');
        ticks = 20;
      }

      this.propState.effects.set(pid, { ticks, maxTicks: ticks, quote, roll });
      if (this.imagesLoaded) this.renderFrame();
    }

    getPlantTipOffset(sway, amp) {
      if (!sway) return 0;
      const progress = Math.min(1, sway.frame / sway.maxFrames);
      const decay = Math.pow(1 - progress, 1.55);
      return sway.dir * amp * Math.cos(sway.frame * 1.18) * decay;
    }

    getPlantScratchCanvas(minW, minH) {
      if (!this._plantScratch) {
        this._plantScratch = document.createElement('canvas');
        this._plantScratch.width = 64;
        this._plantScratch.height = 64;
      }
      if (this._plantScratch.width < minW) this._plantScratch.width = minW;
      if (this._plantScratch.height < minH) this._plantScratch.height = minH;
      const sctx = this._plantScratch.getContext('2d');
      sctx.imageSmoothingEnabled = false;
      sctx.clearRect(0, 0, this._plantScratch.width, this._plantScratch.height);
      return { canvas: this._plantScratch, sctx };
    }

    enqueueInteractivePlants(ctx, add) {
      const px = (rx, ry, rw, rh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      };

      this.plants.forEach((pl) => {
        const img = this.imgs[pl.imgKey];
        if (!img) return;
        const sway = this.plantSway.get(pl.id);
        const hovered = this.hoveredPlantId === pl.id;

        add(pl.zY, () => {
          // Soft elliptical ambient occlusion shadow grounding floor-standing plant pots
          if (pl.anchor !== 'top' && pl.id !== 'plant_center') {
            px(pl.x + 1, pl.y + pl.h - 3, pl.w - 2, 4, 'rgba(6, 9, 18, 0.22)');
            px(pl.x + 3, pl.y + pl.h - 2, Math.max(4, pl.w - 6), 3, 'rgba(6, 9, 18, 0.34)');
          }
          if (!sway) {
            if (hovered) {
              ctx.save();
              ctx.filter = 'drop-shadow(1px 0 0 #fde047) drop-shadow(-1px 0 0 #fde047) drop-shadow(0 -1px 0 #fde047)';
              ctx.drawImage(img, Math.round(pl.x), Math.round(pl.y));
              ctx.restore();
            } else {
              ctx.drawImage(img, Math.round(pl.x), Math.round(pl.y));
            }
            return;
          }

          // Composite 1px sheared rows onto an unfiltered offscreen canvas FIRST
          // so Canvas2D drop-shadow NEVER draws horizontal stripes between slices!
          const padX = 8;
          const h = img.height, w = img.width;
          const { canvas: scratch, sctx } = this.getPlantScratchCanvas(w + padX * 2, h + 4);
          const tipOff = this.getPlantTipOffset(sway, pl.amp);
          const foliageH = Math.max(4, Math.round(h * (1 - (pl.potRatio || 0))));

          for (let sy = 0; sy < h; sy++) {
            let shift = 0;
            if (pl.anchor === 'top') {
              const weight = Math.pow(sy / Math.max(1, h), 1.15);
              shift = Math.round(tipOff * weight);
            } else if (sy < foliageH) {
              const weight = Math.pow((foliageH - sy) / foliageH, 1.15);
              shift = Math.round(tipOff * weight);
            }
            sctx.drawImage(img, 0, sy, w, 1, padX + shift, sy, w, 1);
          }

          ctx.drawImage(
            scratch,
            0, 0, w + padX * 2, h,
            Math.round(pl.x - padX), Math.round(pl.y), w + padX * 2, h
          );

          // Cute blooming pink blossom on cactus crown while swaying!
          if (pl.isCactus) {
            const bx = Math.round(pl.x + w / 2 - 2 + tipOff);
            const by = Math.round(pl.y + 1);
            px(bx, by + 1, 4, 2, '#fb7185');
            px(bx + 1, by, 2, 4, '#f43f5e');
            px(bx + 1, by + 1, 2, 2, '#fde047');
          }

          // Fluttering pixel leaves / petals drifting down on click!
          if (sway.leaves) {
            sway.leaves.forEach((lf, i) => {
              const lx = lf.x + Math.sin(sway.frame * 0.65 + i * 2.1) * 2.2;
              const ly = lf.y + sway.frame * 0.85;
              if (ly < pl.y + pl.h + 2) {
                px(lx, ly, 2, 1, lf.col);
                px(lx + (sway.frame % 2), ly + 1, 1, 1, lf.subCol);
              }
            });
          }
        });
      });
    }

    hitTestPlant(mx, my) {
      for (const pl of this.plants) {
        if (mx >= pl.x - 2 && mx <= pl.x + pl.w + 2 && my >= pl.y - 2 && my <= pl.y + pl.h + 2) {
          return pl;
        }
      }
      return null;
    }

    startPlantSpringLoop() {
      if (this.plantSpringTimer) return;
      this.plantSpringTimer = setInterval(() => {
        if (document.hidden || this.plantSway.size === 0) {
          clearInterval(this.plantSpringTimer);
          this.plantSpringTimer = null;
          return;
        }
        for (const [id, st] of this.plantSway.entries()) {
          st.frame++;
          if (st.frame >= st.maxFrames) {
            this.plantSway.delete(id);
          }
        }
        if (this.imagesLoaded) this.renderFrame();
        if (this.plantSway.size === 0) {
          clearInterval(this.plantSpringTimer);
          this.plantSpringTimer = null;
        }
      }, 50);
    }

    interactWithPlant(plant, clickMx) {
      const centerX = plant.x + plant.w / 2;
      const pushDir = (typeof clickMx === 'number' && clickMx > centerX) ? -1 : 1;
      const leaves = plant.isDeskSucculent ? [] : [0, 1, 2].map((i) => ({
        x: plant.x + 3 + ((i * 6 + this.tick) % Math.max(4, plant.w - 5)),
        y: plant.y + (plant.anchor === 'top' ? Math.round(plant.h * 0.55) : Math.round(plant.h * 0.25)),
        col: plant.isCactus ? '#fb7185' : (i % 2 === 0 ? '#4ade80' : '#22c55e'),
        subCol: plant.isCactus ? '#fde047' : '#15803d'
      }));

      this.plantSway.set(plant.id, {
        frame: 0,
        maxFrames: 16,
        dir: pushDir,
        leaves
      });
      if (this.imagesLoaded) this.renderFrame();
      this.startPlantSpringLoop();
    }

    triggerDemoPlantsShowcase() {
      this.plants.forEach((pl, i) => {
        this.interactWithPlant(pl, pl.x + (i % 2 === 0 ? 0 : pl.w));
      });
    }

    triggerDemoPropsShowcase() {
      ['printer', 'robo_vac', 'flipchart', 'vending', 'air_purifier', 'win_0'].forEach((id) => {
        const p = id === 'robo_vac' ? { id: 'robo_vac' } : this.decorProps.find((d) => d.id === id);
        if (p) this.interactWithDecorProp(p);
      });
    }

    handleCanvasHover(e) {
      const { mx, my } = this.canvasEventToWorld(e);

      // Kairosoft tactile swipe-to-collect on floating R&D stat bubbles!
      const orbIdx = this.hitTestKairoOrb(mx, my);
      if (orbIdx >= 0) {
        const [orb] = this.kairoOrbs.splice(orbIdx, 1);
        this.popKairoOrb(orb, true);
        this.worldCanvas.style.cursor = 'pointer';
        if (this.imagesLoaded) this.renderFrame();
        return;
      }

      const st = this.hitTestStation(mx, my);
      const isMorino = !st && this.hitTestMorino(mx, my);
      const actorHit = (!st && !isMorino) ? this.hitTestActor(mx, my) : null;
      const petHit = (!st && !isMorino && !actorHit) ? this.hitTestPet(mx, my) : null;
      const plantHit = (!st && !isMorino && !actorHit && !petHit) ? this.hitTestPlant(mx, my) : null;
      const prop = (!st && !isMorino && !actorHit && !petHit && !plantHit)
        ? this.hitTestDecorProp(mx, my)
        : null;
      const nextHoverSt = st ? st.id : null;
      const nextHoverProp = prop ? prop.id : null;
      const nextHoverPlant = plantHit ? plantHit.id : null;
      const nextHoverActor = actorHit ? actorHit.task.id : null;

      if (nextHoverSt !== this.hoveredStationId || nextHoverProp !== this.hoveredPropId ||
          nextHoverPlant !== this.hoveredPlantId || nextHoverActor !== this.hoveredActorId) {
        this.hoveredStationId = nextHoverSt;
        this.hoveredPropId = nextHoverProp;
        this.hoveredPlantId = nextHoverPlant;
        this.hoveredActorId = nextHoverActor;
        if (this.imagesLoaded) this.renderFrame();
      }
      if (st) {
        this.worldCanvas.style.cursor = 'pointer';
        if (st.isPainting) {
          const fallbackArt = window.ORCA_CLASSIC_HEROES?.artworks?.[st.artIdx];
          const art = window.ORCA_I18N ? window.ORCA_I18N.artworkMeta(st.artIdx, fallbackArt) : fallbackArt;
          this.worldCanvas.title = tr('st_tip_painting', { title: art?.title || '' });
        } else {
          this.worldCanvas.title = tr(st.titleKey || '');
        }
        return;
      }
      if (isMorino) {
        this.worldCanvas.style.cursor = 'pointer';
        this.worldCanvas.title = tr('tip_morino');
        return;
      }
      if (petHit) {
        const rawSpec = window.ORCA_CLASSIC_HEROES?.pets?.[petHit.specKey];
        const pSpec = window.ORCA_I18N ? window.ORCA_I18N.petMeta(petHit.specKey, rawSpec) : rawSpec;
        this.worldCanvas.style.cursor = 'pointer';
        this.worldCanvas.title = tr('tip_pet', { name: pSpec?.name || 'Pet' });
        return;
      }
      if (actorHit) {
        this.worldCanvas.style.cursor = 'pointer';
        this.worldCanvas.title = tr('tip_actor');
        return;
      }
      if (plantHit) {
        this.worldCanvas.style.cursor = 'pointer';
        this.worldCanvas.title = tr('tip_plant', { name: tr(plantHit.labelKey || '') });
        return;
      }
      if (prop) {
        this.worldCanvas.style.cursor = 'pointer';
        this.worldCanvas.title = tr('tip_prop', { name: tr(prop.labelKey || '') });
      } else {
        this.worldCanvas.style.cursor = 'default';
        this.worldCanvas.title = '';
      }
    }

    handleCanvasClick(e) {
      const { mx, my } = this.canvasEventToWorld(e);
      const orbIdx = this.hitTestKairoOrb(mx, my);
      if (orbIdx >= 0) {
        const [orb] = this.kairoOrbs.splice(orbIdx, 1);
        this.popKairoOrb(orb, true);
        if (this.imagesLoaded) this.renderFrame();
        return;
      }

      const st = this.hitTestStation(mx, my);
      if (st && st.onClick) {
        st.onClick();
        return;
      }

      if (this.hitTestMorino(mx, my)) {
        this.interactWithMorino();
        return;
      }

      const pet = this.hitTestPet(mx, my);
      if (pet) {
        this.interactWithPet(pet);
        return;
      }

      const best = this.hitTestActor(mx, my);
      if (best) {
        this.selectTask(best.task.id, true);
        return;
      }

      const plant = this.hitTestPlant(mx, my);
      if (plant) {
        this.interactWithPlant(plant, mx);
        return;
      }

      const prop = this.hitTestDecorProp(mx, my);
      if (prop) {
        this.interactWithDecorProp(prop);
        return;
      }

      if (this.dialogOpen) {
        this.closeDialog();
      }
    }

    selectTask(taskId, openDialog = true) {
      if (this.selectedId === taskId && this.dialogOpen && openDialog) {
        this.closeDialog();
        return;
      }
      this.selectedId = taskId;
      this.dialogOpen = openDialog;
      this.renderHotbar();
      this.renderDialog();
      if (this.imagesLoaded) this.renderFrame();
    }

    closeDialog() {
      this.dialogOpen = false;
      if (this.dialogEl) this.dialogEl.classList.add('hidden');
      this.renderHotbar();
      if (this.imagesLoaded) this.renderFrame();
    }

    renderHotbar() {
      if (!this.hotbarEl) return;
      this.hotbarEl.innerHTML = '';

      const totalAny = (this.telemetry.waitingCount || 0) + (this.telemetry.workingCount || 0) +
        (this.rawData?.settings?.showDone ? (this.telemetry.doneCount || 0) : 0);

      if (!this.actors.length && this.activeFilter === 'all' && totalAny === 0) {
        this.hotbarEl.classList.add('hidden');
        return;
      }
      this.hotbarEl.classList.remove('hidden');

      const filterWrap = document.createElement('div');
      filterWrap.className = 'hotbar-filters';
      const filterDefs = [
        { key: 'all', label: 'ALL', dot: null },
        { key: 'antigravity', label: 'AGY', dot: ENGINE_PALETTES.antigravity.dot },
        { key: 'claude', label: 'CC', dot: ENGINE_PALETTES.claude.dot },
        { key: 'codex', label: 'CDX', dot: ENGINE_PALETTES.codex.dot }
      ];
      filterDefs.forEach((fd) => {
        const fb = document.createElement('button');
        fb.type = 'button';
        fb.className = 'hotbar-filter-btn' + (this.activeFilter === fd.key ? ' active' : '');
        fb.title = fd.key === 'all' ? tr('hb_all_tip') : tr('hb_eng_tip', { eng: fd.label });
        fb.innerHTML = fd.dot
          ? `<span class="w-2 h-2 inline-block shrink-0" style="background:${fd.dot}"></span><span>${fd.label}</span>`
          : `<span>${fd.label}</span>`;
        fb.addEventListener('click', () => window.setEngineFilter && window.setEngineFilter(fd.key));
        filterWrap.appendChild(fb);
      });
      this.hotbarEl.appendChild(filterWrap);

      this.actors.forEach((actor) => {
        const t = actor.task;
        const pal = ENGINE_PALETTES[t.engine] || ENGINE_PALETTES.unknown;
        const isSel = this.selectedId === t.id && this.dialogOpen;

        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'hotbar-slot' +
          (isSel ? ' active' : '') +
          (t.state === 'waiting' ? ' waiting' : '');
        const hMeta = (this.charStyle === 'classic' && actor.hero && window.ORCA_I18N)
          ? window.ORCA_I18N.heroMeta(actor.hero)
          : actor.hero;
        const heroPrefix = (this.charStyle === 'classic' && hMeta) ? `🌟 ${hMeta.name} · ` : '';
        slot.title = `${heroPrefix}[${pal.short}] ${t.repo} — ${t.title}`;

        const mini = document.createElement('canvas');
        mini.width = 16;
        mini.height = 20;
        const mctx = mini.getContext('2d');
        mctx.imageSmoothingEnabled = false;
        if (this.imagesLoaded) {
          const sheet = this.getCharacterSheet(actor);
          const standTop = actor.hero ? Math.max(1, 30 - actor.hero.rows.length) : 3;
          const sy = (this.charStyle === 'classic' && actor.hero) ? Math.max(0, Math.min(12, standTop - 1)) : 2;
          mctx.drawImage(sheet, 16, sy, 16, 20, 0, 0, 16, 20);
        }

        const gemColor = t.state === 'waiting' ? '#fbbf24' : t.state === 'working' ? '#60a5fa' : '#34d399';
        const badge = document.createElement('span');
        badge.className = 'slot-gem' + (t.state === 'waiting' ? ' pulse' : '');
        badge.style.background = gemColor;

        const label = document.createElement('span');
        label.className = 'slot-repo';
        label.style.borderTopColor = pal.dot;
        label.textContent = (t.repo || 'task').slice(0, 7);

        slot.appendChild(mini);
        slot.appendChild(badge);
        slot.appendChild(label);
        slot.addEventListener('mouseenter', () => {
          if (this.hoveredActorId !== t.id) {
            this.hoveredActorId = t.id;
            if (this.imagesLoaded) this.renderFrame();
          }
        });
        slot.addEventListener('mouseleave', () => {
          if (this.hoveredActorId === t.id) {
            this.hoveredActorId = null;
            if (this.imagesLoaded) this.renderFrame();
          }
        });
        slot.addEventListener('click', () => this.selectTask(t.id, true));
        this.hotbarEl.appendChild(slot);
      });
    }

    renderPortraitFrame() {
      if (!this.pCtx || !this.imagesLoaded) return;
      this.pCtx.clearRect(0, 0, 16, 28);
      const actor = this.actors.find((a) => a.task.id === this.selectedId);
      if (!actor) return;
      const sheet = this.getCharacterSheet(actor);
      let f = 1;
      if (actor.pose === 'read') f = 5 + (Math.floor(this.tick / 3) % 2);
      else if (actor.task.state === 'working') f = 3 + (this.tick % 2);
      else if (actor.walkRange) f = [0, 1, 2, 1][this.tick % 4];
      this.pCtx.drawImage(sheet, f * 16, 3, 16, 28, 0, 0, 16, 28);
    }

    renderDialog() {
      if (!this.dialogEl) return;
      const actor = this.actors.find((a) => a.task.id === this.selectedId);
      if (!this.dialogOpen || !actor) {
        this.dialogEl.classList.add('hidden');
        return;
      }
      this.dialogEl.classList.remove('hidden');

      const box = document.getElementById('rpg-dialog-body');
      if (!box) return;
      const esc = window.esc || ((s) => String(s || ''));
      const t = actor.task;
      const r = actor.recipe;
      const pal = ENGINE_PALETTES[t.engine] || ENGINE_PALETTES.unknown;

      const auraNames = ['', tr('dlg_aura_1'), tr('dlg_aura_2'), tr('dlg_aura_3'), tr('dlg_aura_4')];
      const stLabel = t.state === 'waiting'
        ? tr('dlg_wait_status', { dur: window.formatDuration(t.stateStartedAt) })
        : t.state === 'working'
          ? `${auraNames[actor.auraTier || 0] || tr('dlg_working')} · ${window.formatDuration(t.stateStartedAt)}`
          : tr('dlg_done_status', { rel: window.formatRelative(t.updatedAt) });
      const stStyle = t.state === 'waiting'
        ? 'background:#78350f;color:#fef08a;border-color:#f59e0b;'
        : t.state === 'working'
          ? 'background:#1e1b4b;color:#c7d2fe;border-color:#6366f1;'
          : 'background:#064e3b;color:#a7f3d0;border-color:#10b981;';

      const prHtml = t.linkBadge
        ? (t.linkBadge.url
          ? `<a href="${esc(t.linkBadge.url)}" target="_blank" rel="noopener" class="px-1.5 py-0.5 text-[10px] font-mono bg-sky-950 text-sky-300 border border-sky-600 hover:bg-sky-900">${esc(t.linkBadge.label)} ↗</a>`
          : `<span class="px-1.5 py-0.5 text-[10px] font-mono bg-sky-950 text-sky-300 border border-sky-700">${esc(t.linkBadge.label)}</span>`)
        : '';

      const toolText = t.state === 'working'
        ? (t.toolName
          ? `${t.toolName}${t.toolLatched ? tr('dlg_tool_latched') : ''}${t.toolInput ? ' · ' + t.toolInput : ''}`
          : tr('dlg_thinking'))
        : t.state === 'waiting'
          ? (t.toolName ? tr('dlg_wait_tool', { tool: t.toolName }) : tr('dlg_wait_generic'))
          : (t.unread ? tr('dlg_done_unread') : tr('dlg_done_idle'));

      const msgPreview = t.state === 'done' && t.lastReply
        ? `<div class="mt-1.5 text-[11px] text-slate-300/90 line-clamp-3 leading-relaxed">${esc(t.lastReply)}</div>`
        : (t.prompt && t.prompt !== t.title
          ? `<div class="mt-1.5 text-[11px] text-slate-300/90 line-clamp-3 leading-relaxed">${esc(t.prompt)}</div>`
          : '');

      const subsHtml = t.hasSubagents
        ? `<div class="pixel-inset p-2 space-y-1">
            <div class="text-[10.5px] font-bold text-violet-300 flex items-center justify-between">
              <span>${esc(tr('dlg_subagents', { count: t.subagentCount }))}</span>
              ${t.activeSubagentCount > 0 ? `<span class="font-mono text-emerald-400">${esc(tr('dlg_sub_active', { count: t.activeSubagentCount }))}</span>` : ''}
            </div>
            <div class="space-y-1 max-h-24 overflow-y-auto pr-1">
              ${t.subagents.map((s) => {
                const sc = s.state === 'working' ? '#818cf8' : s.state === 'waiting' ? '#fbbf24' : '#34d399';
                return `<div class="flex items-center justify-between gap-2 text-[10.5px] px-1.5 py-0.5 bg-black/35">
                  <span class="flex items-center gap-1.5 min-w-0 truncate text-slate-200"><span class="w-1.5 h-1.5 shrink-0" style="background:${sc}"></span>${esc(s.title)}</span>
                  <span class="font-mono text-[10px] text-slate-400 shrink-0">${esc(s.toolName || s.state)}</span>
                </div>`;
              }).join('')}
            </div>
          </div>`
        : '';

      const copyId = t.sessionId || t.id;
      const copyPath = t.path || t.repo;
      const isPinned = !!this.repoHeroPins[t.repo];
      const zoneText = actor.zoneKey ? tr(actor.zoneKey, actor.zoneVars) : (actor.zone || '');
      const hMeta = (actor.hero && window.ORCA_I18N) ? window.ORCA_I18N.heroMeta(actor.hero) : actor.hero;
      const curLang = window.ORCA_I18N ? window.ORCA_I18N.getLang() : 'zh-CN';
      const isZh = curLang.startsWith('zh');
      const officeTraits = isZh ? {
        hair: r.hairLabel, outfit: r.outfitLabel, skin: r.skinLabel, acc: r.accLabel
      } : {
        hair: (r.hair || '').replace('hair_', '').replace(/_/g, ' '),
        outfit: (r.full || r.jacket || r.top || 'casual').replace(/^(full_|jacket_|top_)/, '').replace(/_/g, ' '),
        skin: r.skin,
        acc: [r.beard, r.shades, r.hat, r.lanyard ? 'badge' : ''].filter(Boolean).map((x) => x.replace(/^(beard_|shades_|hat_)/, '')).join(' · ') || 'clean'
      };

      document.getElementById('rpg-dialog-header-title').textContent = tr('dlg_header_repo', { repo: t.repo });
      box.innerHTML = `
        <div class="space-y-2.5">
          <div>
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <span class="px-1.5 py-0.5 text-[10px] font-bold border border-white/15" style="background:${pal.badgeBg};color:${pal.badgeFg}">${esc(pal.label)}</span>
              <span class="px-1.5 py-0.5 text-[10px] font-mono border" style="${stStyle}">${esc(stLabel)}</span>
              ${prHtml}
            </div>
            <h4 class="text-[12.5px] font-bold leading-snug text-white break-words">${esc(t.title)}</h4>
            <div class="mt-0.5 text-[10.5px] font-mono text-slate-400 truncate" title="${esc(t.path || '')}">
              📂 ${esc(t.repo)}${t.branch && t.branch !== t.repo ? ` / ${esc(t.branch)}` : ''} · <span class="text-indigo-300">${esc(zoneText)}</span>
            </div>
          </div>

          <div class="pixel-inset p-2">
            <div class="font-mono text-[11px] text-cyan-200 break-all leading-relaxed">&gt; ${esc(toolText)}</div>
            ${msgPreview}
          </div>

          ${subsHtml}

          <div class="grid grid-cols-2 gap-1.5 text-[10.5px]">
            ${this.charStyle === 'classic' && hMeta ? `
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-amber-300/90 block">${esc(tr('dlg_hero_label'))} ${isPinned ? esc(tr('dlg_pinned_tag')) : ''}</span><span class="text-white font-bold">${esc(hMeta.name)}</span></div>
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-amber-300/90 block">${esc(tr('dlg_hero_title'))}</span><span class="text-slate-100 font-semibold">${esc(hMeta.title)}</span></div>
              <div class="pixel-inset px-2 py-1 col-span-2 flex items-center justify-between gap-2">
                <div class="truncate"><span class="text-[9.5px] text-slate-400 block">${esc(tr('dlg_hero_trait'))}</span><span class="text-slate-100 font-semibold">${esc(hMeta.trait)}</span></div>
                <button type="button" onclick="openArcadeModal('${esc(t.repo)}')" class="pixel-btn !px-2 !py-0.5 text-[10px] shrink-0">${esc(tr('dlg_btn_swap_hero'))}</button>
              </div>
            ` : `
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-slate-400 block">${esc(tr('dlg_hair'))}</span><span class="text-slate-100 font-semibold capitalize">${esc(officeTraits.hair)}</span></div>
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-slate-400 block">${esc(tr('dlg_outfit'))}</span><span class="text-slate-100 font-semibold capitalize">${esc(officeTraits.outfit)}</span></div>
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-slate-400 block">${esc(tr('dlg_skin'))}</span><span class="text-slate-100 font-semibold capitalize">${esc(officeTraits.skin)}</span></div>
              <div class="pixel-inset px-2 py-1 truncate"><span class="text-[9.5px] text-slate-400 block">${esc(tr('dlg_acc'))}</span><span class="text-slate-100 font-semibold capitalize">${esc(officeTraits.acc)}</span></div>
            `}
          </div>

          <div class="flex items-center gap-2 pt-0.5">
            <button type="button" onclick="copyTextWithToast('${esc(copyId)}', window.ORCA_I18N ? window.ORCA_I18N.t('toast_copied_sid') : 'Copied')" class="pixel-btn flex-1 justify-center py-1 text-[11px]">${esc(tr('dlg_copy_sid'))}</button>
            <button type="button" onclick="copyTextWithToast('${esc(copyPath)}', window.ORCA_I18N ? window.ORCA_I18N.t('toast_copied_path') : 'Copied')" class="pixel-btn flex-1 justify-center py-1 text-[11px]">${esc(tr('dlg_copy_path'))}</button>
          </div>
        </div>
      `;
      this.renderPortraitFrame();
    }
  }

  window.orcaPixelStudio = new PixelStudio();
})();
