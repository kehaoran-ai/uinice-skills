(function () {
'use strict';

const TW = 512;
const TH = 738;
const FONT_SANS = '-apple-system,"PingFang SC","Helvetica Neue",sans-serif';

const DEFAULT_PALETTE = {
  primary: '#5a4bc4',
  secondary: '#3B2F8F',
  dark: '#1E1A52',
};

const DEFAULT_PACK = {
  title: 'Booster Pack',
  subtitle: '5 cards inside · Series 01',
  serial: 'No. 0001 / 5000',
  badge: 'NEW',
  tearHint: 'TEAR HERE ▸',
  sideText: 'SERIES 01 · DESIGN SKILLS',
  ringText: '· DESIGN SKILLS · SERIES 01 · UINICE PACK ',
  backTitle: 'UINice Skills',
  backSubtitle: 'Contains 5 cards · Collect all 60',
  backCode: '0 12345 67890 5',
  tags: [
    { label: 'N', color: '#e5e5e5' },
    { label: 'R', color: '#9cc0ff' },
    { label: 'SR', color: '#d0b2ff' },
    { label: 'SSR', color: '#ffc56b' },
    { label: 'UR', color: '#ffa9d6' },
  ],
};

const DEFAULT_CARD = {
  title: 'Aurora Sprite',
  description: 'Leaves a trail of soft light on every screen it passes.',
  quote: '"Good motion is felt, not noticed."',
  typeLeft: 'Design Spirit · Motion',
  typeRight: '◆ Light',
  footer: 'No. 07 / 60 · Series 01',
  backSymbol: '✦',
  backLabel: 'UINICE SKILLS',
};

const I18N = {
  en: {
    idle: 'Drag the seal to the right to tear it open',
    opened: 'Move to see the foil · Click the card to flip',
    rarity: {
      N: 'Common · 60%',
      R: 'Rare · 27%',
      SR: 'Super Rare · 9%',
      SSR: 'Special Rare · 3%',
      UR: 'Legendary · 1%',
    },
  },
  zh: {
    idle: '按住封口往右拉，撕开卡包',
    opened: '移动鼠标看反光 · 点卡片翻面',
    rarity: {
      N: '普通 · 60% 的概率',
      R: '稀有 · 27% 的概率',
      SR: '超级稀有 · 9% 的概率',
      SSR: '特级稀有 · 3% 的概率',
      UR: '传说 · 1% 的概率',
    },
  },
  ja: {
    idle: '封を右に引いて開ける',
    opened: '動かして光沢を見る · クリックで裏返す',
    rarity: {
      N: 'コモン · 60%',
      R: 'レア · 27%',
      SR: 'スーパーレア · 9%',
      SSR: 'スペシャルレア · 3%',
      UR: 'レジェンド · 1%',
    },
  },
};

const RAY = {
  N: ['#d9d6e8', '#ffffff', '#b3afc9'],
  R: ['#4f7df5', '#8fb0ff', '#c4d5ff'],
  SR: ['#7b4fe0', '#b08cff', '#e07bc0'],
  SSR: ['#ff9d2e', '#ffc56b', '#ffe2a8'],
  UR: ['#4f7df5', '#22b8c8', '#ffb347', '#ff7ab8', '#9a6bff', '#3ccf8e'],
};

const GLOW = {
  N: [0.85, 0.84, 0.92],
  R: [0.3, 0.5, 0.98],
  SR: [0.55, 0.32, 0.9],
  SSR: [0.98, 0.62, 0.2],
  UR: [0.85, 0.45, 0.75],
};

const RV = {
  N: { c: ['#cfcbe0', '#8d8aa3', '#efedf7'], f: ['#e9e7f2', '#a7a3bd'], ho: 0.12, star: '★', st: [52, 48, 61] },
  R: { c: ['#8fb0ff', '#4f7df5', '#d6e2ff'], f: ['#c4d5ff', '#4f7df5'], ho: 0.25, star: '★★', st: [67, 71, 64] },
  SR: { c: ['#c6a8ff', '#7b4fe0', '#f0d0ff'], f: ['#e5d4ff', '#7b4fe0'], ho: 0.38, star: '★★★', st: [79, 84, 72] },
  SSR: { c: ['#ffc56b', '#e0602f', '#ffe2a8'], f: ['#fff1c9', '#e39a2c'], ho: 0.5, star: '★★★★', st: [88, 92, 76] },
  UR: { c: ['#ff9ad0', '#6b5bff', '#ffe0f3'], f: ['#ffffff', '#c27aff'], ho: 0.72, star: '★★★★★', st: [99, 97, 95] },
};

const VS = [
  'attribute vec3 aP;uniform mat3 uM;uniform float uTear,uPass,uFly,uAspect,uK,uScale;',
  'varying vec2 vUV;varying float vSide,vTh;',
  'const float HH=1.4423;const float TOP=.115;',
  'float bulge(vec2 uv){float x=abs(uv.x*2.-1.);float a=pow(max(1.-x*x*x,0.),.7);float b=smoothstep(.08,.22,uv.y)*smoothstep(.92,.78,uv.y);return .16*a*b+.004;}',
  'void main(){vec2 uv=aP.xy;vec3 p=vec3(uv.x*2.-1.,(1.-2.*uv.y)*HH,aP.z*bulge(uv));float th=0.;',
  ' if(uPass>.5){float px=uTear*2.-1.;float yl=(1.-2.*TOP)*HH;float d=max(0.,px-p.x);float h=p.y-yl;th=uK*d;',
  '  if(d>0.){p.x=px-sin(th)/uK+h*sin(th);p.y=yl+(1.-cos(th))/uK+h*cos(th);p.z+=d*.22;}',
  '  p.xy+=uFly*vec2(1.4,2.6);p.z+=uFly;}',
  ' vTh=th;vUV=uv;vSide=aP.z;vec3 q=uM*(p*uScale);float w=9.-q.z;',
  ' gl_Position=vec4(q.x*4./uAspect,q.y*4.,-q.z*.3,w);}',
].join('\n');

const FS = [
  'precision highp float;',
  'uniform sampler2D uTex,uTexB,uTexM;uniform mat3 uM;uniform float uTear,uPass,uAlpha,uTime;uniform vec3 uGlow,uInner;',
  'varying vec2 vUV;varying float vSide,vTh;',
  'const float HH=1.4423;const float TOP=.115;',
  'float tri(float x){return abs(fract(x)-.5)*2.;}',
  'float bulge(vec2 uv){float x=abs(uv.x*2.-1.);float a=pow(max(1.-x*x*x,0.),.7);float b=smoothstep(.08,.22,uv.y)*smoothstep(.92,.78,uv.y);return .16*a*b+.004;}',
  'float coin(vec2 uv){vec2 p=vec2(uv.x*2.-1.,(1.-2.*uv.y)*HH)-vec2(0.,.27);float r2=dot(p,p)/.3025;return r2<1.?.12*sqrt(1.-r2):0.;}',
  'float hgt(vec2 uv,float s){float h=bulge(uv);float seal=1.-smoothstep(.08,.09,uv.y)*smoothstep(.92,.91,uv.y);',
  ' h+=seal*.006*sin(uv.x*280.);h+=.003*sin(uv.x*7.+uv.y*5.+sin(uv.y*11.)*2.);if(s>0.)h+=coin(uv);return h;}',
  'void main(){vec2 uv=vUV;float zz=.011*tri(uv.x*26.);if(uv.y<zz||uv.y>1.-zz)discard;',
  ' float jag=TOP+.008*(tri(uv.x*23.7)-.5)+.005*(tri(uv.x*61.3+.3)-.5);bool strip=uv.y<jag;',
  ' if(uPass<.5){if(strip&&uv.x<uTear)discard;}else{if(!strip||uv.x>uTear)discard;}',
  ' float e=.0022;float hx=(hgt(uv+vec2(e,0.),vSide)-hgt(uv-vec2(e,0.),vSide))/(4.*e);',
  ' float hy=-(hgt(uv+vec2(0.,e),vSide)-hgt(uv-vec2(0.,e),vSide))/(4.*e*HH);',
  ' vec3 N=normalize(vec3(-hx,-hy,1.));',
  ' if(uPass>.5){float c=cos(vTh),s=sin(vTh);N.xy=vec2(N.x*c+N.y*s,-N.x*s+N.y*c);}',
  ' if(vSide<0.)N=-N;vec3 W=normalize(uM*N);bool inner=W.z<0.;if(inner)W=-W;',
  ' vec3 alb=vSide>0.?texture2D(uTex,uv).rgb:texture2D(uTexB,vec2(1.-uv.x,uv.y)).rgb;',
  ' float foil=vSide>0.?texture2D(uTexM,uv).r:0.;',
  ' vec3 L1=normalize(vec3(-.5,.75,.8)),L2=normalize(vec3(.75,.15,.5)),V=vec3(0.,0.,1.);',
  ' float dif=.55+.5*max(dot(W,L1),0.)+.12*max(dot(W,L2),0.);',
  ' float sp=pow(max(dot(W,normalize(L1+V)),0.),70.)*1.1+pow(max(dot(W,normalize(L2+V)),0.),22.)*.25;',
  ' vec3 R=reflect(-V,W);float env=pow(.5+.5*sin(R.y*7.+R.x*3.5+1.2),7.)*.3+pow(.5+.5*sin(R.x*5.-R.y*2.+3.),10.)*.14;',
  ' vec3 holo=.5+.5*cos(6.2831*(R.x*.8+R.y*.6+uv.y*1.4+uv.x*.6+vec3(0.,.33,.67)));',
  ' float fr=pow(1.-W.z,3.);',
  ' vec3 col=alb*dif+(sp+env)*mix(vec3(1.),holo,.35)+fr*holo*.28;',
  ' col+=foil*(holo*(.22+.6*env+.5*sp)-alb*.08);',
  ' float sw=fract(uTime*.16)*3.-.8;float band=uv.x*.8+uv.y*.55;float sheen=smoothstep(.07,0.,abs(band-sw));',
  ' col+=sheen*(.1+.4*foil)*mix(vec3(1.),holo,.5);',
  ' if(inner)col=uInner*(.3+.45*dif)+uGlow*.8+sp*.3;',
  ' float edge=smoothstep(.0055,0.,abs(uv.y-jag))*step(uv.x,uTear+.004);col=mix(col,vec3(1.),edge*.85);',
  ' gl_FragColor=vec4(col*uAlpha,uAlpha);}',
].join('\n');

let instanceSeq = 0;

function parseHex(hex, fallback) {
  if (typeof hex !== 'string') return fallback;
  let s = hex.trim().replace(/^#/, '');
  if (s.length === 3) {
    s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return fallback;
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function mixHex(hexA, hexB, t) {
  const a = parseHex(hexA, [90, 75, 196]);
  const b = parseHex(hexB, [0, 0, 0]);
  return rgbToHex(
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  );
}

function hexA(hex, alpha) {
  const rgb = parseHex(hex, [255, 255, 255]);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamped.toFixed(3)})`;
}

function hexToRgb01(hex) {
  const rgb = parseHex(hex, [200, 200, 220]);
  return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
}

function normalizeHex(hex, fallback) {
  const rgb = parseHex(hex, null);
  return rgb ? rgbToHex(rgb[0], rgb[1], rgb[2]) : fallback;
}

function resolveTheme(paletteOpt) {
  const hasCustom = Boolean(
    paletteOpt && (
      paletteOpt.primary ||
      paletteOpt.secondary ||
      paletteOpt.dark ||
      paletteOpt.rays ||
      paletteOpt.accent ||
      paletteOpt.seal
    ),
  );

  const primary = normalizeHex(paletteOpt && paletteOpt.primary, DEFAULT_PALETTE.primary);
  const secondary = normalizeHex(
    paletteOpt && paletteOpt.secondary,
    hasCustom && paletteOpt && paletteOpt.primary ? mixHex(primary, '#000000', 0.28) : DEFAULT_PALETTE.secondary,
  );
  const dark = normalizeHex(
    paletteOpt && paletteOpt.dark,
    hasCustom && paletteOpt && paletteOpt.primary ? mixHex(secondary, '#000000', 0.55) : DEFAULT_PALETTE.dark,
  );

  const isDefaultAurora = !hasCustom || (
    primary.toLowerCase() === DEFAULT_PALETTE.primary.toLowerCase() &&
    secondary.toLowerCase() === DEFAULT_PALETTE.secondary.toLowerCase() &&
    dark.toLowerCase() === DEFAULT_PALETTE.dark.toLowerCase() &&
    !(paletteOpt && (paletteOpt.rays || paletteOpt.accent || paletteOpt.seal || paletteOpt.emblem || paletteOpt.ring))
  );

  if (isDefaultAurora) {
    return {
      isCustom: false,
      body: ['#5a4bc4', '#3B2F8F', '#1E1A52'],
      seal: '#16123d',
      emb: ['#fff4dc', '#F6C98A', '#b9608f'],
      ring: '#E9A3C9',
      ringTextColor: 'rgba(42,34,104,.9)',
      back: '#2a2268',
      inner: [0.93, 0.9, 1],
      dim: ['#2b2170', '#16113f', '#0d0a2a'],
      cardSurface: ['#221d55', '#151236'],
      logoRing: 'rgba(233,163,201,.5)',
      shadowRgb: '30, 26, 82',
      pillInk: '#1b1640',
      artSkyTop: '#1b1650',
      artRibbonA: '#7affd4',
      artRibbonB: '#E9A3C9',
      artGem: ['#ffffff', '#E9A3C9', '#5a4bc4'],
      artGemShade: '#2a2268',
      artMountA: '#140f3a',
      artMountB: '#0b0826',
      rays: null,
      glow: null,
      accent: null,
      frame: null,
    };
  }

  const light = mixHex(primary, '#ffffff', 0.42);
  const bright = mixHex(primary, '#ffffff', 0.78);
  const softGlow = mixHex(primary, '#ffffff', 0.2);
  const darkRgb = parseHex(dark, [30, 26, 82]);
  const emb = Array.isArray(paletteOpt && paletteOpt.emblem) && paletteOpt.emblem.length >= 3
    ? paletteOpt.emblem
    : [mixHex(primary, '#ffffff', 0.9), mixHex(primary, '#ffffff', 0.5), secondary];
  const ring = normalizeHex(paletteOpt && paletteOpt.ring, mixHex(primary, '#ffffff', 0.58));

  return {
    isCustom: true,
    body: [primary, secondary, dark],
    seal: normalizeHex(paletteOpt && paletteOpt.seal, mixHex(dark, '#000000', 0.28)),
    emb,
    ring,
    ringTextColor: hexA(dark, 0.92),
    back: normalizeHex(paletteOpt && paletteOpt.back, mixHex(secondary, dark, 0.48)),
    inner: hexToRgb01(mixHex(primary, '#ffffff', 0.86)),
    dim: Array.isArray(paletteOpt && paletteOpt.dim) && paletteOpt.dim.length >= 3
      ? paletteOpt.dim
      : [mixHex(secondary, dark, 0.35), mixHex(dark, '#000000', 0.25), mixHex(dark, '#000000', 0.62)],
    cardSurface: Array.isArray(paletteOpt && paletteOpt.cardSurface) && paletteOpt.cardSurface.length >= 2
      ? paletteOpt.cardSurface
      : [mixHex(secondary, dark, 0.52), mixHex(dark, '#000000', 0.22)],
    logoRing: hexA(ring, 0.5),
    shadowRgb: `${darkRgb[0]}, ${darkRgb[1]}, ${darkRgb[2]}`,
    pillInk: mixHex(dark, '#000000', 0.2),
    artSkyTop: dark,
    artRibbonA: bright,
    artRibbonB: light,
    artGem: ['#ffffff', bright, primary],
    artGemShade: dark,
    artMountA: mixHex(dark, '#000000', 0.25),
    artMountB: mixHex(dark, '#000000', 0.55),
    rays: Array.isArray(paletteOpt && paletteOpt.rays) && paletteOpt.rays.length >= 2
      ? paletteOpt.rays
      : [primary, light, bright],
    glow: Array.isArray(paletteOpt && paletteOpt.glow) && paletteOpt.glow.length >= 3
      ? paletteOpt.glow
      : hexToRgb01(softGlow),
    accent: Array.isArray(paletteOpt && paletteOpt.accent) && paletteOpt.accent.length >= 3
      ? paletteOpt.accent
      : [light, primary, bright],
    frame: Array.isArray(paletteOpt && paletteOpt.frame) && paletteOpt.frame.length >= 2
      ? paletteOpt.frame
      : [bright, primary],
  };
}

function resolvePack(packOpt) {
  if (!packOpt) return { ...DEFAULT_PACK };
  const title = packOpt.title !== undefined ? String(packOpt.title) : DEFAULT_PACK.title;
  const subtitle = packOpt.subtitle !== undefined ? String(packOpt.subtitle) : '';
  const serial = packOpt.serial !== undefined ? String(packOpt.serial) : '';
  const upperTitle = title.toUpperCase() || 'PACK';
  const defaultRing = `· ${upperTitle} · ${upperTitle} · `.slice(0, 46);
  return {
    title,
    subtitle,
    serial,
    badge: packOpt.badge !== undefined ? String(packOpt.badge) : 'NEW',
    tearHint: packOpt.tearHint !== undefined ? String(packOpt.tearHint) : DEFAULT_PACK.tearHint,
    sideText: packOpt.sideText !== undefined ? String(packOpt.sideText) : (serial || upperTitle),
    ringText: packOpt.ringText !== undefined ? String(packOpt.ringText) : defaultRing,
    backTitle: packOpt.backTitle !== undefined ? String(packOpt.backTitle) : title,
    backSubtitle: packOpt.backSubtitle !== undefined ? String(packOpt.backSubtitle) : subtitle,
    backCode: packOpt.backCode !== undefined ? String(packOpt.backCode) : (serial || DEFAULT_PACK.backCode),
    tags: Array.isArray(packOpt.tags) ? packOpt.tags : [],
  };
}

function resolveRarityPreset(options) {
  const candidate = (options && options.rarity) || (options && options.card && options.card.rarity) || 'SSR';
  const key = String(candidate).toUpperCase();
  return Object.prototype.hasOwnProperty.call(RV, key) ? key : 'SSR';
}

function resolveLang(langOpt) {
  let raw = '';
  if (typeof langOpt === 'string' && langOpt.trim()) {
    raw = langOpt;
  } else if (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.lang === 'string') {
    raw = document.documentElement.lang;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized.startsWith('zh')) return 'zh';
  if (normalized.startsWith('ja')) return 'ja';
  return 'en';
}

function resolveText(options, lang) {
  const base = I18N[lang] || I18N.en;
  const textOpt = options && options.text;
  const tipsOpt = options && options.tips;
  const rarityOpt = textOpt && textOpt.rarity;
  const pickRarity = (key) => {
    if (rarityOpt && rarityOpt[key] !== undefined) return { value: String(rarityOpt[key]), explicit: true };
    if (textOpt && textOpt[key] !== undefined) return { value: String(textOpt[key]), explicit: true };
    return { value: base.rarity[key], explicit: false };
  };
  const rarity = {};
  const explicitRarity = {};
  ['N', 'R', 'SR', 'SSR', 'UR'].forEach((k) => {
    const picked = pickRarity(k);
    rarity[k] = picked.value;
    explicitRarity[k] = picked.explicit;
  });
  const idle = textOpt && textOpt.idle !== undefined
    ? String(textOpt.idle)
    : (tipsOpt && tipsOpt.idle !== undefined ? String(tipsOpt.idle) : base.idle);
  const opened = textOpt && textOpt.opened !== undefined
    ? String(textOpt.opened)
    : (tipsOpt && tipsOpt.opened !== undefined ? String(tipsOpt.opened) : base.opened);
  return { idle, opened, rarity, explicitRarity };
}

function resolveCard(options, rarityPreset, copy) {
  const rv = RV[rarityPreset];
  const cardOpt = options && options.card;
  if (!cardOpt) {
    return {
      isDefault: true,
      customRootNode: null,
      title: DEFAULT_CARD.title,
      description: DEFAULT_CARD.description,
      quote: DEFAULT_CARD.quote,
      rarityText: rarityPreset,
      rarityLabel: copy.rarity[rarityPreset],
      stars: rv.star,
      typeLeft: DEFAULT_CARD.typeLeft,
      typeRight: DEFAULT_CARD.typeRight,
      stats: [
        { label: 'FLOW', value: rv.st[0] },
        { label: 'GLOW', value: rv.st[1] },
        { label: 'EASE', value: rv.st[2] },
      ],
      footer: DEFAULT_CARD.footer,
      image: null,
      node: null,
      backSymbol: DEFAULT_CARD.backSymbol,
      backLabel: DEFAULT_CARD.backLabel,
    };
  }

  const isNodeOnly = Boolean(
    cardOpt.node &&
    cardOpt.title === undefined &&
    cardOpt.description === undefined &&
    cardOpt.stats === undefined,
  );

  const rarityText = cardOpt.rarity !== undefined ? String(cardOpt.rarity) : rarityPreset;
  const rarityLabel = cardOpt.rarityLabel !== undefined
    ? String(cardOpt.rarityLabel)
    : (copy.explicitRarity[rarityPreset] ? copy.rarity[rarityPreset] : '');

  return {
    isDefault: false,
    customRootNode: isNodeOnly ? cardOpt.node : null,
    title: cardOpt.title !== undefined ? String(cardOpt.title) : DEFAULT_CARD.title,
    description: cardOpt.description !== undefined ? String(cardOpt.description) : '',
    quote: cardOpt.quote !== undefined ? String(cardOpt.quote) : '',
    rarityText,
    rarityLabel,
    stars: cardOpt.stars !== undefined ? String(cardOpt.stars) : rv.star,
    typeLeft: cardOpt.typeLeft !== undefined ? String(cardOpt.typeLeft) : '',
    typeRight: cardOpt.typeRight !== undefined ? String(cardOpt.typeRight) : '',
    stats: Array.isArray(cardOpt.stats) ? cardOpt.stats : [],
    footer: cardOpt.footer !== undefined ? String(cardOpt.footer) : '',
    image: typeof cardOpt.image === 'string' && cardOpt.image.trim() ? cardOpt.image.trim() : null,
    node: !isNodeOnly && cardOpt.node ? cardOpt.node : null,
    backSymbol: cardOpt.backSymbol !== undefined ? String(cardOpt.backSymbol) : DEFAULT_CARD.backSymbol,
    backLabel: cardOpt.backLabel !== undefined ? String(cardOpt.backLabel) : DEFAULT_CARD.backLabel,
  };
}

function star4(c, x, y, r, a, col) {
  c.save();
  c.globalAlpha = a;
  c.fillStyle = col || '#fff';
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
  c.restore();
}

function rrect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function paintSeals(c, dark, mask) {
  [[0, 76], [TH - 76, 76]].forEach((b) => {
    c.fillStyle = mask ? '#000' : dark;
    c.fillRect(0, b[0], TW, b[1]);
    if (mask) return;
    for (let x = 0; x < TW; x += 6) {
      c.fillStyle = x % 12 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.28)';
      c.fillRect(x, b[0], 3, b[1]);
    }
  });
}

function circleText(c, str, cx, cy, r, size, col) {
  if (!str) return;
  c.save();
  c.font = `600 ${size}px Menlo,monospace`;
  c.fillStyle = col;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const n = str.length;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    c.save();
    c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    c.rotate(a + Math.PI / 2);
    c.fillText(str[i], 0, 0);
    c.restore();
  }
  c.restore();
}

function paintFront(theme, pack, mask) {
  const cv = document.createElement('canvas');
  cv.width = TW;
  cv.height = TH;
  const c = cv.getContext('2d');
  const W = '#fff';

  if (mask) {
    c.fillStyle = '#000';
    c.fillRect(0, 0, TW, TH);
  } else {
    const g = c.createLinearGradient(0, 0, TW, TH);
    g.addColorStop(0, theme.body[0]);
    g.addColorStop(0.5, theme.body[1]);
    g.addColorStop(1, theme.body[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, TW, TH);

    const hg = c.createLinearGradient(0, TH, TW, 0);
    hg.addColorStop(0, 'rgba(255,170,220,0)');
    hg.addColorStop(0.45, 'rgba(255,170,220,.14)');
    hg.addColorStop(0.55, 'rgba(150,220,255,.14)');
    hg.addColorStop(1, 'rgba(150,220,255,0)');
    c.fillStyle = hg;
    c.fillRect(0, 0, TW, TH);

    c.strokeStyle = 'rgba(255,255,255,.055)';
    c.lineWidth = 1;
    for (let k = 0; k < 26; k++) {
      c.beginPath();
      for (let x = 0; x <= TW; x += 8) {
        const y = 90 + k * 22 + Math.sin(x * 0.028 + k * 0.55) * 9;
        if (x) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }

    c.fillStyle = 'rgba(255,255,255,.07)';
    for (let y = 96; y < TH - 90; y += 14) {
      for (let x = 8; x < TW; x += 14) {
        c.beginPath();
        c.arc(x, y, 1.2, 0, 7);
        c.fill();
      }
    }

    const rg = c.createRadialGradient(256, 300, 10, 256, 300, 260);
    rg.addColorStop(0, 'rgba(255,255,255,.22)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, TW, TH);

    for (let i = 0; i < 5000; i++) {
      c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)';
      c.fillRect(Math.random() * TW, Math.random() * TH, 1.4, 1.4);
    }
  }

  paintSeals(c, theme.seal, mask);

  if (!mask) {
    c.save();
    c.setLineDash([7, 6]);
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(14, 86);
    c.lineTo(TW - 14, 86);
    c.stroke();
    c.restore();
  }

  const hb = c.createLinearGradient(0, 96, 0, 140);
  hb.addColorStop(0, mask ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.26)');
  hb.addColorStop(1, 'rgba(255,255,255,0)');
  rrect(c, 24, 96, TW - 48, 44, 20);
  c.fillStyle = hb;
  c.fill();

  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = mask ? W : 'rgba(255,255,255,.85)';
  c.font = '700 15px Menlo,monospace';
  c.fillText(pack.tearHint, 42, 118);

  if (pack.sideText) {
    const lx = 34;
    c.fillStyle = mask ? W : 'rgba(255,255,255,.16)';
    rrect(c, lx - 8, 170, 16, 330, 8);
    c.fill();
    c.save();
    c.translate(lx, 335);
    c.rotate(-Math.PI / 2);
    c.fillStyle = mask ? '#000' : 'rgba(255,255,255,.8)';
    c.font = '700 11px Menlo,monospace';
    c.textAlign = 'center';
    c.fillText(pack.sideText, 0, 1, 310);
    c.restore();
  }

  const cx = 256;
  const cy = 300;
  const R = 140;
  if (mask) {
    c.globalAlpha = 0.75;
    c.beginPath();
    c.arc(cx, cy, R, 0, 7);
    c.fillStyle = W;
    c.fill();
    c.globalAlpha = 1;
  } else {
    const cg = c.createRadialGradient(cx - 44, cy - 52, 8, cx, cy, R);
    cg.addColorStop(0, theme.emb[0]);
    cg.addColorStop(0.55, theme.emb[1]);
    cg.addColorStop(1, theme.emb[2]);
    c.beginPath();
    c.arc(cx, cy, R, 0, 7);
    c.fillStyle = cg;
    c.fill();

    c.save();
    c.beginPath();
    c.arc(cx, cy, R - 30, 0, 7);
    c.clip();
    c.strokeStyle = 'rgba(120,60,90,.16)';
    c.lineWidth = 2;
    for (let a = 0; a < 72; a++) {
      const an = (a / 72) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(an) * 20, cy + Math.sin(an) * 20);
      c.lineTo(cx + Math.cos(an) * (R - 30), cy + Math.sin(an) * (R - 30));
      c.stroke();
    }
    c.restore();

    c.lineWidth = 22;
    c.strokeStyle = theme.ring;
    c.globalAlpha = 0.9;
    c.beginPath();
    c.arc(cx, cy, R - 14, 0, 7);
    c.stroke();
    c.globalAlpha = 1;

    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.arc(cx, cy, R - 27, 0, 7);
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, R - 2, 0, 7);
    c.stroke();
  }

  c.strokeStyle = mask ? W : 'rgba(60,30,70,.45)';
  c.lineWidth = 2;
  for (let t = 0; t < 96; t++) {
    const at = (t / 96) * Math.PI * 2;
    const l = t % 8 ? 4 : 9;
    c.beginPath();
    c.moveTo(cx + Math.cos(at) * (R - 27), cy + Math.sin(at) * (R - 27));
    c.lineTo(cx + Math.cos(at) * (R - 27 - l), cy + Math.sin(at) * (R - 27 - l));
    c.stroke();
  }

  circleText(c, pack.ringText, cx, cy, R - 14, 12, mask ? W : theme.ringTextColor);
  star4(c, cx, cy, 60, 1, mask ? W : 'rgba(255,255,255,.96)');
  star4(c, cx + 40, cy - 44, 14, 0.9, mask ? W : '#fff');
  star4(c, cx - 46, cy + 40, 10, 0.8, mask ? W : '#fff');
  [[92, 190, 12], [428, 250, 9], [420, 440, 13], [84, 520, 8], [440, 600, 10]].forEach((p) => {
    star4(c, p[0], p[1], p[2], mask ? 1 : 0.75);
  });

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const maxTitleW = TW - 84;
  if (!mask) {
    c.fillStyle = 'rgba(20,14,60,.45)';
    c.font = `800 58px ${FONT_SANS}`;
    c.fillText(pack.title, 257, 520, maxTitleW);
  }
  c.fillStyle = mask ? W : '#fdfcff';
  c.font = `800 58px ${FONT_SANS}`;
  c.fillText(pack.title, 256, 516, maxTitleW);

  if (!mask && pack.subtitle) {
    c.fillStyle = 'rgba(253,252,255,.62)';
    c.font = `500 21px ${FONT_SANS}`;
    c.fillText(pack.subtitle, 256, 560, TW - 64);
  }

  if (pack.tags && pack.tags.length > 0) {
    c.font = '600 16px Menlo,monospace';
    const widths = pack.tags.map((t) => {
      const label = typeof t === 'string' ? t : t.label;
      return label.length * 10 + 14;
    });
    const totalW = widths.reduce((sum, w) => sum + w, 0) + (widths.length - 1) * 6;
    let x = Math.round((TW - totalW) / 2);
    pack.tags.forEach((t, idx) => {
      const label = typeof t === 'string' ? t : t.label;
      const color = typeof t === 'string' ? '#ffffff' : (t.color || '#ffffff');
      const w = widths[idx];
      rrect(c, x, 592, w, 24, 12);
      c.fillStyle = mask ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.14)';
      c.fill();
      if (!mask) {
        c.fillStyle = color;
        c.fillText(label, x + w / 2, 605);
      }
      x += w + 6;
    });
  }

  if (pack.badge) {
    rrect(c, 392, 98, 86, 40, 20);
    c.fillStyle = mask ? W : '#fdfcff';
    c.fill();
    if (!mask) {
      c.fillStyle = theme.body[2];
      c.font = `800 20px ${FONT_SANS}`;
      c.fillText(pack.badge, 435, 119, 74);
    }
  }

  if (!mask && pack.serial) {
    c.font = '600 14px Menlo,monospace';
    const boxW = Math.max(160, Math.min(TW - 80, c.measureText(pack.serial).width + 36));
    rrect(c, (TW - boxW) / 2, TH - 58, boxW, 34, 17);
    c.fillStyle = 'rgba(255,255,255,.14)';
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillText(pack.serial, 256, TH - 41, boxW - 20);
  }

  return cv;
}

function paintBack(theme, pack) {
  const cv = document.createElement('canvas');
  cv.width = TW;
  cv.height = TH;
  const c = cv.getContext('2d');
  c.fillStyle = theme.back;
  c.fillRect(0, 0, TW, TH);

  for (let y = 130; y < TH - 100; y += 90) {
    for (let x = ((y / 90) % 2) * 45 + 40; x < TW; x += 90) {
      star4(c, x, y, 14, 0.12);
    }
  }

  c.textAlign = 'center';
  c.fillStyle = 'rgba(253,252,255,.88)';
  c.font = `700 30px ${FONT_SANS}`;
  c.fillText(pack.backTitle, 256, 300, TW - 80);

  if (pack.backSubtitle) {
    c.fillStyle = 'rgba(253,252,255,.6)';
    c.font = `500 17px ${FONT_SANS}`;
    c.fillText(pack.backSubtitle, 256, 336, TW - 80);
  }

  c.fillStyle = '#fff';
  let bx = 176;
  for (let i = 0; i < 42; i++) {
    const w = ((i * 7) % 5) % 3 + 1;
    if (i % 3) c.fillRect(bx, 560, w * 1.6, 48);
    bx += w * 1.6 + 2;
  }

  if (pack.backCode) {
    c.fillStyle = 'rgba(253,252,255,.6)';
    c.font = '500 12px Menlo,monospace';
    c.fillText(pack.backCode, 256, 626, TW - 80);
  }

  paintSeals(c, theme.seal, false);
  return cv;
}

function buildDefaultArtMarkup(id, theme) {
  const sky = `pt-${id}-sky`;
  const orb = `pt-${id}-orb`;
  const halo = `pt-${id}-halo`;
  const gem = `pt-${id}-gem`;
  return (
    `<svg viewBox="0 0 200 142" preserveAspectRatio="xMidYMid slice">` +
    `<defs>` +
    `<linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" style="stop-color:${theme.artSkyTop}"/>` +
    `<stop offset=".55" style="stop-color:var(--pack-tear-c2)"/>` +
    `<stop offset="1" style="stop-color:var(--pack-tear-c3)"/>` +
    `</linearGradient>` +
    `<radialGradient id="${orb}" cx=".4" cy=".35" r=".7">` +
    `<stop offset="0" stop-color="#fff"/>` +
    `<stop offset=".5" style="stop-color:var(--pack-tear-c3)"/>` +
    `<stop offset="1" style="stop-color:var(--pack-tear-c1)"/>` +
    `</radialGradient>` +
    `<radialGradient id="${halo}" cx=".5" cy=".5" r=".5">` +
    `<stop offset="0" style="stop-color:var(--pack-tear-c3);stop-opacity:.9"/>` +
    `<stop offset="1" style="stop-color:var(--pack-tear-c3);stop-opacity:0"/>` +
    `</radialGradient>` +
    `<linearGradient id="${gem}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${theme.artGem[0]}"/>` +
    `<stop offset=".45" stop-color="${theme.artGem[1]}"/>` +
    `<stop offset="1" stop-color="${theme.artGem[2]}"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="200" height="142" fill="url(#${sky})"/>` +
    `<g fill="#fff" opacity=".8"><circle cx="18" cy="16" r=".9"/><circle cx="44" cy="30" r=".6"/><circle cx="160" cy="14" r="1"/><circle cx="182" cy="40" r=".7"/><circle cx="130" cy="26" r=".5"/><circle cx="70" cy="10" r=".7"/><circle cx="102" cy="8" r=".5"/><circle cx="12" cy="52" r=".6"/></g>` +
    `<path d="M0 58 C40 40 70 70 110 50 S170 30 200 44" fill="none" stroke="${theme.artRibbonA}" stroke-width="6" opacity=".22"/>` +
    `<path d="M0 66 C50 50 80 78 120 60 S175 42 200 54" fill="none" stroke="${theme.artRibbonB}" stroke-width="4" opacity=".25"/>` +
    `<circle cx="150" cy="38" r="17" fill="url(#${orb})"/>` +
    `<ellipse cx="150" cy="38" rx="27" ry="6" fill="none" stroke="#fff" stroke-width="1" opacity=".55" transform="rotate(-18 150 38)"/>` +
    `<circle cx="100" cy="74" r="38" fill="url(#${halo})"/>` +
    `<g transform="translate(100 74)">` +
    `<path d="M0 -30 L14 -6 L0 26 L-14 -6 Z" fill="url(#${gem})"/>` +
    `<path d="M0 -30 L14 -6 L0 -2 Z" fill="#fff" opacity=".55"/>` +
    `<path d="M-14 -6 L0 -2 L0 26 Z" fill="${theme.artGemShade}" opacity=".25"/>` +
    `<path d="M-26 -14 Q-20 -12 -18 -6 Q-16 -12 -10 -14 Q-16 -16 -18 -22 Q-20 -16 -26 -14Z" fill="#fff"/>` +
    `<path d="M16 12 Q20 13 21 17 Q22 13 26 12 Q22 11 21 7 Q20 11 16 12Z" fill="#fff" opacity=".85"/>` +
    `</g>` +
    `<path d="M0 142 L0 108 L28 92 L52 106 L80 86 L112 110 L140 94 L170 104 L200 90 L200 142Z" fill="${theme.artMountA}" opacity=".85"/>` +
    `<path d="M0 142 L0 122 L36 112 L70 124 L104 114 L146 126 L178 116 L200 120 L200 142Z" fill="${theme.artMountB}"/>` +
    `</svg>`
  );
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function createPackTear(container, options = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new TypeError('createPackTear: container must be a DOM element');
  }

  const id = ++instanceSeq;
  const lang = resolveLang(options.lang);
  const copy = resolveText(options, lang);
  const theme = resolveTheme(options.palette);
  const pack = resolvePack(options.pack);
  const rarityPreset = resolveRarityPreset(options);
  const card = resolveCard(options, rarityPreset, copy);
  const tips = {
    idle: copy.idle,
    opened: copy.opened,
  };
  const onOpen = typeof options.onOpen === 'function' ? options.onOpen : null;

  const mql = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const isReducedMotion = () => Boolean(mql && mql.matches);

  // Build isolated stage DOM
  const root = el('div', 'pack-tear');
  root.style.setProperty('--pack-tear-dim-0', theme.dim[0]);
  root.style.setProperty('--pack-tear-dim-1', theme.dim[1]);
  root.style.setProperty('--pack-tear-dim-2', theme.dim[2]);
  root.style.setProperty('--pack-tear-card-top', theme.cardSurface[0]);
  root.style.setProperty('--pack-tear-card-bot', theme.cardSurface[1]);
  root.style.setProperty('--pack-tear-back-bg', theme.back);
  root.style.setProperty('--pack-tear-logo-0', theme.emb[0]);
  root.style.setProperty('--pack-tear-logo-1', theme.emb[1]);
  root.style.setProperty('--pack-tear-logo-2', theme.emb[2]);
  root.style.setProperty('--pack-tear-logo-ring', theme.logoRing);
  root.style.setProperty('--pack-tear-shadow-rgb', theme.shadowRgb);
  root.style.setProperty('--pack-tear-pill-ink', theme.pillInk);

  const dots = el('div', 'pack-tear-dots');
  const dim = el('div', 'pack-tear-dim');
  const packShadow = el('div', 'pack-tear-shadow');
  const packWrap = el('div', 'pack-tear-wrap');
  const packCanvas = el('canvas');
  packCanvas.width = 560;
  packCanvas.height = 784;
  packWrap.appendChild(packCanvas);

  const hint = el('div', 'pack-tear-hint');

  // Reveal DOM
  const reveal = el('div', 'pack-tear-reveal');
  const revealBg = el('div', 'pack-tear-bg');
  const revealBurst = el('div', 'pack-tear-burst');
  const revealFlash = el('div', 'pack-tear-flash');
  const cwrap = el('div', 'pack-tear-cwrap');
  const flip = el('div', 'pack-tear-flip');
  const card3d = el('div', 'pack-tear-card3d');
  const frontFace = el('div', 'pack-tear-face pack-tear-front');
  const inner = el('div', card.customRootNode ? 'pack-tear-inner is-custom-root' : 'pack-tear-inner');

  let mountedCustomNode = null;
  if (card.customRootNode) {
    mountedCustomNode = card.customRootNode;
    inner.appendChild(mountedCustomNode);
  } else {
    const head = el('div', 'pack-tear-c-head');
    head.appendChild(el('span', 'pack-tear-c-name', card.title));
    if (card.stars) {
      head.appendChild(el('span', 'pack-tear-c-star', card.stars));
    }
    inner.appendChild(head);

    const art = el('div', 'pack-tear-c-art');
    if (card.node) {
      mountedCustomNode = card.node;
      art.appendChild(mountedCustomNode);
    } else if (card.image) {
      const img = el('img');
      img.src = card.image;
      img.alt = card.title;
      art.appendChild(img);
    } else {
      art.innerHTML = buildDefaultArtMarkup(id, theme);
    }
    inner.appendChild(art);

    if (card.typeLeft || card.typeRight) {
      const typeBar = el('div', 'pack-tear-c-type');
      typeBar.appendChild(el('span', '', card.typeLeft));
      typeBar.appendChild(el('span', '', card.typeRight));
      inner.appendChild(typeBar);
    }

    if (card.description || card.quote) {
      const textBox = el('div', 'pack-tear-c-text');
      if (card.description) {
        textBox.appendChild(document.createTextNode(card.description));
      }
      if (card.quote) {
        textBox.appendChild(el('i', '', card.quote));
      }
      inner.appendChild(textBox);
    }

    if (card.stats && card.stats.length > 0) {
      const statRow = el('div', 'pack-tear-c-stat');
      card.stats.forEach((st) => {
        const cell = el('span');
        cell.appendChild(document.createTextNode(String(st.label || '')));
        cell.appendChild(el('b', '', st.value !== undefined ? st.value : ''));
        statRow.appendChild(cell);
      });
      inner.appendChild(statRow);
    }

    if (card.footer || card.rarityText) {
      const foot = el('div', 'pack-tear-c-foot');
      foot.appendChild(el('span', '', card.footer));
      if (card.rarityText) {
        foot.appendChild(el('span', 'pack-tear-c-pill', card.rarityText));
      }
      inner.appendChild(foot);
    }
  }

  inner.appendChild(el('div', 'pack-tear-holo'));
  inner.appendChild(el('div', 'pack-tear-spark'));
  inner.appendChild(el('div', 'pack-tear-glare'));
  frontFace.appendChild(inner);

  const backFace = el('div', 'pack-tear-face pack-tear-backf');
  backFace.appendChild(el('div', 'pack-tear-logo', card.backSymbol));
  if (card.backLabel) {
    backFace.appendChild(el('div', 'pack-tear-bt', card.backLabel));
  }

  card3d.appendChild(frontFace);
  card3d.appendChild(backFace);
  flip.appendChild(card3d);
  cwrap.appendChild(flip);

  const rLabel = el('div', 'pack-tear-r-label');
  const rLabelHeading = el('b', '', card.rarityText);
  const rLabelSub = el('span', '', card.rarityLabel);
  rLabel.appendChild(rLabelHeading);
  if (card.rarityLabel) {
    rLabel.appendChild(rLabelSub);
  }

  reveal.appendChild(revealBg);
  reveal.appendChild(revealBurst);
  reveal.appendChild(revealFlash);
  reveal.appendChild(cwrap);
  reveal.appendChild(rLabel);

  const raysCanvas = el('canvas', 'pack-tear-rays');
  const tip = el('div', 'pack-tear-tip', tips.idle);

  root.appendChild(dots);
  root.appendChild(dim);
  root.appendChild(packShadow);
  root.appendChild(packWrap);
  root.appendChild(hint);
  root.appendChild(reveal);
  root.appendChild(raysCanvas);
  root.appendChild(tip);
  container.appendChild(root);

  // Runtime state (strictly per-instance)
  const rayColors = theme.rays || RAY[rarityPreset];
  const glowColor = theme.glow || GLOW[rarityPreset];
  const rv = RV[rarityPreset];
  const accentColors = theme.accent || rv.c;
  const frameColors = theme.frame || rv.f;

  const P = {
    ok: false,
    tear: 0,
    grip: false,
    face: 0,
    spin: isReducedMotion() ? 0 : 1,
    flyStart: 0,
    last: 0,
    glow: glowColor,
    gl: null,
    u: null,
    tex: [],
    buf: null,
    pr: null,
    shaders: [],
    count: 0,
    img: null,
  };

  // Initialize WebGL or gracefully degrade to 2D foil image
  try {
    const gl = packCanvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('no webgl');

    const compileShader = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const msg = gl.getShaderInfoLog(sh) || 'shader compile error';
        gl.deleteShader(sh);
        throw new Error(msg);
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VS);
    const fs = compileShader(gl.FRAGMENT_SHADER, FS);
    const pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.bindAttribLocation(pr, 0, 'aP');
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      const msg = gl.getProgramInfoLog(pr) || 'program link error';
      gl.deleteProgram(pr);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      throw new Error(msg);
    }
    gl.useProgram(pr);

    const NU = 44;
    const NV = 72;
    const verts = [];
    [1, -1].forEach((s) => {
      for (let j = 0; j < NV; j++) {
        for (let i = 0; i < NU; i++) {
          const u0 = i / NU;
          const u1 = (i + 1) / NU;
          const v0 = j / NV;
          const v1 = (j + 1) / NV;
          verts.push(u0, v0, s, u1, v0, s, u1, v1, s, u0, v0, s, u1, v1, s, u0, v1, s);
        }
      }
    });

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const u = {};
    ['uM', 'uTear', 'uPass', 'uFly', 'uAspect', 'uK', 'uScale', 'uAlpha', 'uGlow', 'uInner', 'uTime', 'uTex', 'uTexB', 'uTexM']
      .forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });

    const tex = [gl.createTexture(), gl.createTexture(), gl.createTexture()];
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uTexB, 1);
    gl.uniform1i(u.uTexM, 2);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    [paintFront(theme, pack, false), paintBack(theme, pack), paintFront(theme, pack, true)].forEach((cv, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });

    P.gl = gl;
    P.u = u;
    P.tex = tex;
    P.buf = buf;
    P.pr = pr;
    P.shaders = [vs, fs];
    P.count = verts.length / 3;
    P.ok = true;
  } catch {
    P.ok = false;
    packCanvas.style.display = 'none';
    const im = new Image();
    im.alt = pack.title;
    try {
      im.src = paintFront(theme, pack, false).toDataURL();
    } catch {
      // Ignore if 2D canvas unavailable in headless stub
    }
    packWrap.appendChild(im);
    P.img = im;
  }

  let motes = [];
  let mLast = 0;
  let opened = false;
  let destroyed = false;
  let drag = null;
  let tweenRafId = 0;
  let loopRafId = 0;
  const timers = new Set();

  const TL = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0 };

  function schedule(fn, ms) {
    const tid = setTimeout(() => {
      timers.delete(tid);
      if (!destroyed) fn();
    }, ms);
    timers.add(tid);
    return tid;
  }

  function clearTimers() {
    timers.forEach((tid) => clearTimeout(tid));
    timers.clear();
  }

  function cancelTween() {
    if (tweenRafId) {
      cancelAnimationFrame(tweenRafId);
      tweenRafId = 0;
    }
  }

  function drawPack(now) {
    if (!P.ok) return;
    const gl = P.gl;
    const u = P.u;
    const t = now / 1000;
    const dt = P.last ? Math.min(0.05, Math.max(0, (now - P.last) / 1000)) : 0.016;
    P.last = now;

    const reduced = isReducedMotion();
    const target = P.grip || P.tear > 0 || reduced ? 1 : 0;
    P.face += (target - P.face) * (reduced ? 1 : (1 - Math.exp(-dt * 11)));
    P.spin = reduced ? 0 : P.spin * Math.exp(-dt * 3.4);
    if (P.spin < 0.001) P.spin = 0;

    const loose = 1 - P.face;
    const yaw = 0.42 * Math.sin(t * 0.9) * loose - 6.2 * P.spin * P.spin;
    const pitch = (0.08 * Math.sin(t * 0.65 + 1) - 0.04) * loose;
    const roll = -0.06 * loose;

    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cx = Math.cos(pitch);
    const sx = Math.sin(pitch);
    const cz = Math.cos(roll);
    const sz = Math.sin(roll);
    const m = [
      cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz,
      sy * cx, -sx, cy * cx,
    ];

    const fly = P.flyStart ? Math.min(1, Math.pow((now - P.flyStart) / 430, 1.4)) : 0;
    gl.viewport(0, 0, packCanvas.width, packCanvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.uM, false, m);
    gl.uniform1f(u.uAspect, packCanvas.width / packCanvas.height);
    gl.uniform1f(u.uTear, P.tear);
    gl.uniform1f(u.uK, 0.55 + 1.25 * P.tear);
    gl.uniform1f(u.uScale, 1 - 0.45 * P.spin);
    gl.uniform1f(u.uTime, reduced ? 0 : t);
    gl.uniform3f(u.uInner, theme.inner[0], theme.inner[1], theme.inner[2]);
    const sh = reduced ? 0 : Math.min(1, P.tear * 3);
    gl.uniform3f(u.uGlow, P.glow[0] * sh, P.glow[1] * sh, P.glow[2] * sh);
    gl.uniform1f(u.uPass, 0);
    gl.uniform1f(u.uFly, 0);
    gl.uniform1f(u.uAlpha, 1);
    gl.drawArrays(gl.TRIANGLES, 0, P.count);

    if (P.tear > 0 && fly < 1 && !reduced) {
      gl.uniform1f(u.uPass, 1);
      gl.uniform1f(u.uFly, fly);
      gl.uniform1f(u.uAlpha, 1 - fly);
      gl.drawArrays(gl.TRIANGLES, 0, P.count);
    }
  }

  function drawRays(now) {
    const box = raysCanvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(box.width * dpr);
    const h = Math.round(box.height * dpr);
    if (raysCanvas.width !== w || raysCanvas.height !== h) {
      raysCanvas.width = w;
      raysCanvas.height = h;
    }
    const x = raysCanvas.getContext('2d');
    if (!x) return;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, box.width, box.height);

    const dt = mLast ? Math.min(0.05, Math.max(0, (now - mLast) / 1000)) : 0.016;
    mLast = now;

    if (!P.ok || isReducedMotion()) {
      motes = [];
      dim.style.opacity = '0';
      root.classList.remove('is-dark');
      return;
    }

    const cols = rayColors;
    if (opened) {
      const cb = card3d.getBoundingClientRect();
      const n2 = dt * (rarityPreset === 'N' ? 6 : rarityPreset === 'UR' ? 30 : 16);
      for (let q = 0; q < n2; q++) {
        motes.push({
          x: cb.left - box.left + Math.random() * cb.width,
          y: cb.top - box.top + cb.height * (0.2 + Math.random() * 0.8),
          vx: (Math.random() - 0.5) * 30,
          vy: -30 - Math.random() * 60,
          life: 0,
          max: 1 + Math.random() * 1.2,
          r: 0.8 + Math.random() * 1.6,
          c: cols[(Math.random() * cols.length) | 0],
          star: Math.random() < 0.25,
          tw: Math.random() * 6,
          streak: false,
        });
      }
    } else if (P.tear > 0) {
      dim.style.transition = 'none';
      root.classList.add('is-dark');
      dim.style.opacity = (Math.min(1, P.tear * 1.8) * 0.92).toFixed(3);

      const pw = packWrap.getBoundingClientRect();
      const pcx = pw.left + pw.width / 2 - box.left;
      const pcy = pw.top + pw.height / 2 - box.top;
      const PW = 222;
      const PH = 322;
      const left = pcx - PW / 2;
      const my = pcy - PH / 2 + PH * 0.115;

      const burst = P.flyStart ? Math.min(1, (now - P.flyStart) / 520) : 0;
      const eb = 1 - Math.pow(1 - burst, 3);
      const x0 = left + PW * 0.03;
      const x1 = left + PW * Math.max(0.08, P.tear * 0.98);
      const span = x1 - x0;
      const gcx = (x0 + x1) / 2;
      const shine = Math.min(1, P.tear * 2.5) * (1 - burst * 0.55);
      const pulse = 0.85 + 0.15 * Math.sin(now * 0.009);

      x.globalCompositeOperation = 'lighter';

      const gr = span * 0.6 + 70 + eb * 160;
      const rg = x.createRadialGradient(gcx, my, 0, gcx, my, gr);
      rg.addColorStop(0, hexA(cols[1], (0.5 * shine + 0.12 * eb) * pulse));
      rg.addColorStop(0.4, hexA(cols[0], 0.18 * shine + 0.05 * eb));
      rg.addColorStop(1, hexA(cols[0], 0));
      x.fillStyle = rg;
      x.fillRect(gcx - gr, my - gr, gr * 2, gr * 2);

      const NR = 14;
      for (let i = 0; i < NR; i++) {
        const f = (i + 0.5) / NR + Math.sin(i * 12.9) * 0.02;
        const bx = x0 + span * f;
        const col = cols[i % cols.length];
        const a = -Math.PI / 2 + (f - 0.5) * (0.6 + eb * 0.9) + Math.sin(now * 0.0011 + i * 2.3) * 0.06;
        const L = PH * (0.35 + 0.65 * P.tear) * (0.75 + 0.35 * Math.sin(now * 0.0023 + i * 1.9)) + eb * 760;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const nx = -dy;
        const ny = dx;
        const nw = (span / NR) * 0.5 + 3 + eb * 14;
        const flick = 0.65 + 0.35 * Math.sin(now * 0.007 + i * 3.7);
        [[2.8, 0.08], [1.5, 0.16], [0.5, 0.42]].forEach((l) => {
          const bw = nw * l[0] * 0.45;
          const tw = nw * l[0] * 2.2;
          const al = l[1] * shine * flick + l[1] * eb * 0.25;
          const g = x.createLinearGradient(bx, my, bx + dx * L, my + dy * L);
          g.addColorStop(0, hexA(col, al));
          g.addColorStop(0.55, hexA(col, al * 0.35));
          g.addColorStop(1, hexA(col, 0));
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(bx - bw * nx, my - bw * ny);
          x.lineTo(bx + bw * nx, my + bw * ny);
          x.lineTo(bx + dx * L + tw * nx, my + dy * L + tw * ny);
          x.lineTo(bx + dx * L - tw * nx, my + dy * L - tw * ny);
          x.fill();
        });
      }

      if (burst < 1) {
        const sa = (1 - burst) * Math.min(1, P.tear * 4);
        x.beginPath();
        for (let sx = x0; sx <= x1; sx += 4) {
          const sy = my + Math.sin(sx * 0.9 + now * 0.02) * 0.8;
          if (sx === x0) x.moveTo(sx, sy);
          else x.lineTo(sx, sy);
        }
        x.shadowColor = cols[1];
        x.shadowBlur = 18;
        x.lineCap = 'round';
        x.strokeStyle = hexA(cols[1], 0.55 * sa);
        x.lineWidth = 7;
        x.stroke();
        x.strokeStyle = hexA('#ffffff', 0.95 * sa);
        x.lineWidth = 2;
        x.stroke();
        x.shadowBlur = 0;

        const hx = x1;
        const hg = x.createRadialGradient(hx, my, 0, hx, my, 26);
        hg.addColorStop(0, hexA('#ffffff', 0.9 * sa));
        hg.addColorStop(0.3, hexA(cols[1], 0.5 * sa));
        hg.addColorStop(1, hexA(cols[0], 0));
        x.fillStyle = hg;
        x.fillRect(hx - 26, my - 26, 52, 52);
      }

      if (burst > 0 && burst < 1) {
        const fa = 1 - burst;
        const fr = 40 + eb * 240;
        const fg = x.createRadialGradient(gcx, my, 0, gcx, my, fr);
        fg.addColorStop(0, hexA('#ffffff', fa));
        fg.addColorStop(0.25, hexA(cols[1], 0.7 * fa));
        fg.addColorStop(1, hexA(cols[0], 0));
        x.fillStyle = fg;
        x.fillRect(gcx - fr, my - fr, fr * 2, fr * 2);

        x.beginPath();
        x.arc(gcx, my, 30 + eb * 340, 0, 7);
        x.strokeStyle = hexA(cols[2] || cols[1], 0.7 * fa);
        x.lineWidth = 2 + 10 * fa;
        x.stroke();

        x.save();
        x.translate(gcx, my);
        x.scale(1, 0.02);
        const sg = x.createRadialGradient(0, 0, 0, 0, 0, 140 + eb * 420);
        sg.addColorStop(0, hexA('#ffffff', 0.9 * fa));
        sg.addColorStop(1, hexA(cols[1], 0));
        x.fillStyle = sg;
        x.beginPath();
        x.arc(0, 0, 140 + eb * 420, 0, 7);
        x.fill();
        x.restore();
      }

      x.globalCompositeOperation = 'source-over';
      const n = 14 * dt * 10 + (burst > 0 && burst < 0.4 ? 12 : 0);
      for (let k = 0; k < n; k++) {
        motes.push({
          x: x0 + Math.random() * span,
          y: my,
          vx: (Math.random() - 0.5) * (burst > 0 ? 260 : 70),
          vy: -50 - Math.random() * 170 - (burst > 0 ? 260 : 0),
          life: 0,
          max: 0.7 + Math.random() * 0.9,
          r: 0.7 + Math.random() * 1.7,
          c: Math.random() < 0.3 ? '#ffffff' : cols[(Math.random() * cols.length) | 0],
          star: Math.random() < 0.3,
          tw: Math.random() * 6,
          streak: burst > 0 && Math.random() < 0.5,
        });
      }
    } else {
      dim.style.opacity = '0';
      root.classList.remove('is-dark');
    }

    x.globalCompositeOperation = opened ? 'source-over' : 'lighter';
    motes = motes.filter((m) => {
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vy *= 0.982;
      m.vx *= 0.985;
      const a = 1 - m.life / m.max;
      if (a <= 0) return false;
      x.globalAlpha = a * (0.6 + 0.4 * Math.sin(now * 0.02 + m.tw));
      x.fillStyle = m.c;
      x.strokeStyle = m.c;
      if (m.streak) {
        x.lineWidth = m.r;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(m.x, m.y);
        x.lineTo(m.x - m.vx * 0.05, m.y - m.vy * 0.05);
        x.stroke();
      } else if (m.star) {
        const r = m.r * 3;
        x.beginPath();
        x.moveTo(m.x, m.y - r);
        x.quadraticCurveTo(m.x, m.y, m.x + r, m.y);
        x.quadraticCurveTo(m.x, m.y, m.x, m.y + r);
        x.quadraticCurveTo(m.x, m.y, m.x - r, m.y);
        x.quadraticCurveTo(m.x, m.y, m.x, m.y - r);
        x.fill();
      } else {
        x.beginPath();
        x.arc(m.x, m.y, m.r, 0, 7);
        x.fill();
      }
      return true;
    });
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }

  function tilt(now) {
    if (!opened) return;
    if (isReducedMotion()) {
      TL.x = 0.5;
      TL.y = 0.5;
      card3d.style.setProperty('--pack-tear-rx', '0deg');
      card3d.style.setProperty('--pack-tear-ry', '0deg');
      card3d.style.setProperty('--pack-tear-mx', '50%');
      card3d.style.setProperty('--pack-tear-my', '50%');
      return;
    }
    const t = now / 1000;
    if (!TL.hover) {
      TL.tx = 0.5 + 0.3 * Math.sin(t * 0.8);
      TL.ty = 0.5 + 0.22 * Math.cos(t * 0.6);
    }
    TL.x += (TL.tx - TL.x) * 0.1;
    TL.y += (TL.ty - TL.y) * 0.1;
    card3d.style.setProperty('--pack-tear-rx', `${((TL.y - 0.5) * -22).toFixed(2)}deg`);
    card3d.style.setProperty('--pack-tear-ry', `${((TL.x - 0.5) * 28).toFixed(2)}deg`);
    card3d.style.setProperty('--pack-tear-mx', `${(TL.x * 100).toFixed(1)}%`);
    card3d.style.setProperty('--pack-tear-my', `${(TL.y * 100).toFixed(1)}%`);
  }

  function loop(now) {
    if (destroyed) return;
    drawPack(now);
    drawRays(now);
    tilt(now);
    loopRafId = requestAnimationFrame(loop);
  }
  loopRafId = requestAnimationFrame(loop);

  function tweenTo(to, ms, cb) {
    cancelTween();
    const from = P.tear;
    const t0 = performance.now();
    const step = (now) => {
      if (destroyed) return;
      const k = Math.min(1, (now - t0) / ms);
      const ease = 1 - Math.pow(1 - k, 3);
      P.tear = from + (to - from) * ease;
      if (k < 1) {
        tweenRafId = requestAnimationFrame(step);
      } else {
        tweenRafId = 0;
        if (cb) cb();
      }
    };
    tweenRafId = requestAnimationFrame(step);
  }

  function showCard() {
    if (destroyed) return;
    const reduced = isReducedMotion();
    const cs = reveal.style;
    cs.setProperty('--pack-tear-c1', accentColors[0]);
    cs.setProperty('--pack-tear-c2', accentColors[1]);
    cs.setProperty('--pack-tear-c3', accentColors[2]);
    cs.setProperty('--pack-tear-f1', frameColors[0]);
    cs.setProperty('--pack-tear-f2', frameColors[1]);
    cs.setProperty('--pack-tear-ho', String(rv.ho));

    card3d.classList.remove('is-back');
    const classes = ['pack-tear-reveal', 'is-show', `pack-tear-r-${rarityPreset}`];
    if (/SSR|UR/.test(rarityPreset) && !reduced && P.ok) {
      classes.push('is-rare');
    }
    if (!P.ok) {
      classes.push('is-fallback');
    }
    if (reduced) {
      classes.push('is-reduced');
    }
    reveal.className = classes.join(' ');
    opened = true;
    root.classList.add('is-opened');
    root.classList.remove('is-dark');
    dim.style.transition = reduced ? 'none' : 'opacity .7s ease';
    dim.style.opacity = '0';
    tip.textContent = tips.opened;

    if (onOpen) {
      onOpen({
        rarity: card.rarityText,
        preset: rarityPreset,
        card: {
          title: card.title,
          description: card.description,
          rarity: card.rarityText,
        },
        reducedMotion: reduced,
        webgl: P.ok,
      });
    }
  }

  function finishTear() {
    if (P.flyStart || opened || destroyed) return;
    P.tear = 1;
    const reduced = isReducedMotion();

    if (reduced) {
      P.flyStart = performance.now();
      packWrap.className = 'pack-tear-wrap is-gone is-reduced';
      packShadow.style.opacity = '0';
      showCard();
      return;
    }

    if (!P.ok) {
      P.flyStart = performance.now();
      packWrap.className = 'pack-tear-wrap is-gone is-fallback';
      packShadow.style.opacity = '0';
      schedule(showCard, 240);
      return;
    }

    const rare = /SR|UR/.test(rarityPreset);
    const delay = rare ? 400 : 0;
    schedule(() => {
      P.flyStart = performance.now();
      if (rare && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(30);
        } catch {
          // Ignore vibration errors
        }
      }
    }, delay);
    schedule(() => {
      packWrap.className = 'pack-tear-wrap is-gone';
      packShadow.style.opacity = '0';
    }, delay + 330);
    schedule(showCard, delay + 640);
  }

  function onStagePointerMove(e) {
    if (!opened) return;
    const r = card3d.getBoundingClientRect();
    if (!r.width || !r.height) return;
    TL.tx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    TL.ty = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    TL.hover = 1;
  }

  function onStagePointerLeave() {
    TL.hover = 0;
  }

  function onCardClick() {
    card3d.classList.toggle('is-back');
  }

  function onPackPointerDown(e) {
    if (P.flyStart || tweenRafId || opened || destroyed) return;
    P.glow = glowColor;
    drag = { x: e.clientX, t0: P.tear, moved: 0 };
    P.grip = true;
    hint.style.display = 'none';
    try {
      packWrap.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }
  }

  function onPackPointerMove(e) {
    if (!drag) return;
    const d = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(d));
    P.tear = Math.max(0, Math.min(1, drag.t0 + d / (222 * 0.85)));
    if (P.tear >= 1) {
      drag = null;
      P.grip = false;
      finishTear();
    }
  }

  function onPackRelease() {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    P.grip = false;
    if (isReducedMotion()) {
      if (moved < 6 || P.tear > 0.35) {
        finishTear();
      } else {
        P.tear = 0;
      }
      return;
    }
    if (!P.ok) {
      if (moved < 6 || P.tear > 0.35) {
        finishTear();
      } else {
        P.tear = 0;
      }
      return;
    }
    if (moved < 6 && P.tear < 0.05) {
      tweenTo(1, 500, finishTear);
    } else if (P.tear > 0.45) {
      tweenTo(1, 200, finishTear);
    } else {
      tweenTo(0, 300);
    }
  }

  root.addEventListener('pointermove', onStagePointerMove);
  root.addEventListener('pointerleave', onStagePointerLeave);
  card3d.addEventListener('click', onCardClick);
  packWrap.addEventListener('pointerdown', onPackPointerDown);
  packWrap.addEventListener('pointermove', onPackPointerMove);
  packWrap.addEventListener('pointerup', onPackRelease);
  packWrap.addEventListener('pointercancel', onPackRelease);

  function reset() {
    if (destroyed) return;
    clearTimers();
    cancelTween();
    drag = null;
    opened = false;
    motes = [];
    P.tear = 0;
    P.flyStart = 0;
    P.spin = isReducedMotion() ? 0 : 1;
    P.grip = false;
    P.face = 0;
    TL.x = 0.5;
    TL.y = 0.5;
    TL.tx = 0.5;
    TL.ty = 0.5;
    TL.hover = 0;
    root.classList.remove('is-dark', 'is-opened');
    dim.style.transition = 'none';
    dim.style.opacity = '0';
    packWrap.className = 'pack-tear-wrap';
    packShadow.style.opacity = '1';
    reveal.className = 'pack-tear-reveal';
    card3d.classList.remove('is-back');
    tip.textContent = tips.idle;
    hint.style.display = '';
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    clearTimers();
    cancelTween();
    if (loopRafId) {
      cancelAnimationFrame(loopRafId);
      loopRafId = 0;
    }
    root.removeEventListener('pointermove', onStagePointerMove);
    root.removeEventListener('pointerleave', onStagePointerLeave);
    card3d.removeEventListener('click', onCardClick);
    packWrap.removeEventListener('pointerdown', onPackPointerDown);
    packWrap.removeEventListener('pointermove', onPackPointerMove);
    packWrap.removeEventListener('pointerup', onPackRelease);
    packWrap.removeEventListener('pointercancel', onPackRelease);

    if (P.ok && P.gl) {
      const gl = P.gl;
      P.tex.forEach((tx) => gl.deleteTexture(tx));
      if (P.buf) gl.deleteBuffer(P.buf);
      if (P.pr) gl.deleteProgram(P.pr);
      P.shaders.forEach((sh) => gl.deleteShader(sh));
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      if (loseCtx) loseCtx.loseContext();
      P.gl = null;
      P.ok = false;
    }

    if (mountedCustomNode && mountedCustomNode.parentNode) {
      mountedCustomNode.parentNode.removeChild(mountedCustomNode);
      mountedCustomNode = null;
    }

    if (root.parentNode) {
      root.parentNode.removeChild(root);
    }
  }

  return { reset, destroy };
}

globalThis.PackTear = { createPackTear };
})();
