import {
  KEY_CATEGORIES,
  LAYER_COUNT,
  LIGHTING_EFFECTS,
  PHYSICAL_KEYS,
  STOCK_SWATCHES,
  createPreviewKeymap,
  decodeKeycode,
} from './keycodes.js';
import { AulaVialClient } from './protocol.js';

const client = new AulaVialClient();

const LAYER_META = [
  { short: 'L0', trigger: 'Fn + E' },
  { short: 'L1', trigger: '按住 Fn' },
  { short: 'L2', trigger: 'Fn + W' },
  { short: 'L3', trigger: '按住 Fn' },
];

const LIGHTS_IDLE_LABELS = ['永不熄灯', '30 秒', '1 分钟', '5 分钟'];
const SLEEP_IDLE_LABELS = ['2 分钟', '10 分钟', '30 分钟', '永不休眠'];

const TD_QUICK_OPTIONS = [
  { code: 0x0000, label: '空键 (0x0000)' },
  { code: 0x00C2, label: '地球仪 (0x00C2)' },
  { code: 0x012C, label: '⌃Space (0x012C)' },
  { code: 0x5221, label: 'MO(L1) Mac Fn (0x5221)' },
  { code: 0x5223, label: 'MO(L3) Win Fn (0x5223)' },
  { code: 0x5240, label: '切 Mac DF(0) (0x5240)' },
  { code: 0x5242, label: '切 Win DF(2) (0x5242)' },
  { code: 0x00E6, label: '右 Option (0x00E6)' },
  { code: 0x00E7, label: '右 Command (0x00E7)' },
  { code: 0x00C1, label: '调度中心 (0x00C1)' },
  { code: 0x004C, label: '向前删除 Del (0x004C)' },
];

const DEFAULT_PREVIEW_KEYMAP = createPreviewKeymap();

const state = {
  connected: false,
  activePanelId: 'panel-keymap',
  activeLayer: 0,
  activeCategory: 'mac',
  searchQuery: '',
  selected: { type: 'key', row: 5, col: 9, name: 'Fn右侧' },
  mods: { ctl: false, opt: false, sft: false, cmd: false },
  keymap: createPreviewKeymap(),
  encoders: [
    { ccw: 0x00AA, cw: 0x00A9 },
    { ccw: 0x7E43, cw: 0x7E42 },
    { ccw: 0x00AA, cw: 0x00A9 },
    { ccw: 0x7E43, cw: 0x7E42 },
  ],
  lighting: {
    effectKey: 'solid',
    rainbow: false,
    speedLevel: 2,
    brightnessLevel: 8,
    hue: 0,
    sat: 0,
  },
  layoutOptions: {
    lightsIdleIdx: 2,
    sleepIdx: 1,
    knobWake: true,
    indStatus: true,
    indCaps: true,
    indCharge: true,
  },
  qmk: {
    tappingTerm: 200,
    quickTapTerm: 120,
    holdOnOtherKeyPress: true,
    permissiveHold: true,
    retroTapping: false,
  },
  tapDances: Array.from({ length: 8 }, (_, i) =>
    i === 0
      ? { onTap: 0x012C, onHold: 0x5221, onDoubleTap: 0x0000, onTapHold: 0x0000, tappingTerm: 200 }
      : { onTap: 0, onHold: 0, onDoubleTap: 0, onTapHold: 0, tappingTerm: 200 }
  ),
  activeTdIndex: 0,
};

// DOM references
const el = {
  deviceDot: document.getElementById('device-dot'),
  deviceMeta: document.getElementById('device-meta'),
  btnConnect: document.getElementById('btn-connect'),
  btnConnectLabel: document.getElementById('btn-connect-label'),
  btnReload: document.getElementById('btn-reload'),
  btnTheme: document.getElementById('btn-theme'),
  btnPresets: document.getElementById('btn-presets'),
  popoverPresets: document.getElementById('popover-presets'),
  saveStatus: document.getElementById('save-status'),
  statusHw: document.getElementById('status-hw'),
  toast: document.getElementById('status-toast'),
  toastText: document.getElementById('status-toast-text'),
  btnDismissToast: document.getElementById('btn-dismiss-toast'),
  tabs: Array.from(document.querySelectorAll('[role="tab"]')),
  panels: Array.from(document.querySelectorAll('[role="tabpanel"]')),
  contextBars: Array.from(document.querySelectorAll('.context-bar')),
  panelOnlyEls: Array.from(document.querySelectorAll('[data-only]')),
  layerButtons: Array.from(document.querySelectorAll('#layer-switcher button')),
  layerHint: document.getElementById('layer-hint'),
  keyboardGrid: document.getElementById('keyboard-grid'),
  keyboardLedBar: document.getElementById('keyboard-led-bar'),
  liveKeyEcho: document.getElementById('live-key-echo'),
  selectedSlotLabel: document.getElementById('selected-slot-label'),
  selectedCurrentLabel: document.getElementById('selected-current-label'),
  selectedCurrentHex: document.getElementById('selected-current-hex'),
  btnQuickTrns: document.getElementById('btn-quick-trns'),
  btnQuickNone: document.getElementById('btn-quick-none'),
  btnQuickDefault: document.getElementById('btn-quick-default'),
  modBtns: {
    ctl: document.getElementById('mod-ctl'),
    opt: document.getElementById('mod-opt'),
    sft: document.getElementById('mod-sft'),
    cmd: document.getElementById('mod-cmd'),
  },
  inputCustomHex: document.getElementById('input-custom-hex'),
  btnApplyHex: document.getElementById('btn-apply-hex'),
  inputKeySearch: document.getElementById('input-key-search'),
  pickerCategories: document.getElementById('picker-categories'),
  pickerScroll: document.getElementById('picker-scroll'),
  pickerGrid: document.getElementById('picker-grid'),
  effectGrid: document.getElementById('effect-grid'),
  rgbModeBtns: Array.from(document.querySelectorAll('#rgb-color-mode button')),
  lightingPreviewFill: document.getElementById('lighting-preview-fill'),
  lightingPreviewCaption: document.getElementById('lighting-preview-caption'),
  sliderBrightness: document.getElementById('slider-brightness'),
  valBrightness: document.getElementById('val-brightness'),
  sliderSpeed: document.getElementById('slider-speed'),
  valSpeed: document.getElementById('val-speed'),
  sliderHue: document.getElementById('slider-hue'),
  valHue: document.getElementById('val-hue'),
  sliderSat: document.getElementById('slider-sat'),
  valSat: document.getElementById('val-sat'),
  colorPickerBlock: document.getElementById('color-picker-block'),
  colorSwatchPreview: document.getElementById('color-swatch-preview'),
  presetSwatches: document.getElementById('preset-swatches'),
  optLightsIdle: document.getElementById('opt-lights-idle'),
  optSleepIdle: document.getElementById('opt-sleep-idle'),
  optKnobWake: document.getElementById('opt-knob-wake'),
  optIndStatus: document.getElementById('opt-ind-status'),
  optIndCaps: document.getElementById('opt-ind-caps'),
  optIndCharge: document.getElementById('opt-ind-charge'),
  sumLightsIdle: document.getElementById('sum-lights-idle'),
  sumSleepIdle: document.getElementById('sum-sleep-idle'),
  sumKnobWake: document.getElementById('sum-knob-wake'),
  sumLeds: document.getElementById('sum-leds'),
  tdSelector: document.getElementById('td-selector'),
  tdPresetSelects: Array.from(document.querySelectorAll('.td-preset-select')),
  tdTap: document.getElementById('td-tap'),
  tdHold: document.getElementById('td-hold'),
  tdDouble: document.getElementById('td-double'),
  tdTapHold: document.getElementById('td-taphold'),
  tdTerm: document.getElementById('td-term'),
  tdTapLabel: document.getElementById('td-tap-label'),
  tdHoldLabel: document.getElementById('td-hold-label'),
  tdDoubleLabel: document.getElementById('td-double-label'),
  tdTapHoldLabel: document.getElementById('td-taphold-label'),
  tdSlotCode: document.getElementById('td-slot-code'),
  btnSaveTd: document.getElementById('btn-save-td'),
  btnSetupTd0Input: document.getElementById('btn-setup-td0-input'),
  qsTappingTerm: document.getElementById('qs-tapping-term'),
  valTappingTerm: document.getElementById('val-tapping-term'),
  qsQuickTap: document.getElementById('qs-quick-tap'),
  valQuickTap: document.getElementById('val-quick-tap'),
  qsHoldOther: document.getElementById('qs-hold-other'),
  qsPermissive: document.getElementById('qs-permissive'),
  qsRetro: document.getElementById('qs-retro'),
  dialogBackup: document.getElementById('dialog-backup'),
  dialogReset: document.getElementById('dialog-reset'),
  btnExportJson: document.getElementById('btn-export-json'),
  inputImportJson: document.getElementById('input-import-json'),
};

// Persistent DOM caches (built once at boot, updated in-place to eliminate flicker & focus loss)
const keycapNodes = [];
const categoryNodes = new Map();
const effectNodes = new Map();
const swatchNodes = [];
const tdTabNodes = [];

let toastTimer = null;

function setStatus(text, isError = false) {
  el.saveStatus.textContent = text;
  el.saveStatus.classList.toggle('is-error', isError);
  if (isError) {
    showToast(text, true);
  }
}

function showToast(text, isError = false) {
  clearTimeout(toastTimer);
  el.toast.hidden = false;
  el.toast.classList.toggle('is-error', isError);
  el.toastText.textContent = text;
  if (!isError) {
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 4500);
  }
}

el.btnDismissToast.addEventListener('click', () => {
  clearTimeout(toastTimer);
  el.toast.hidden = true;
});

function formatHex(code) {
  return `0x${(code & 0xFFFF).toString(16).toUpperCase().padStart(4, '0')}`;
}

function parseHexInput(str) {
  const cleaned = str.trim().replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]{1,4}$/.test(cleaned)) return null;
  return parseInt(cleaned, 16);
}

function qmkHsvToCss(h255, s255) {
  const h = Math.round((h255 / 255) * 360);
  const s = Math.round((s255 / 255) * 100);
  const l = Math.round(100 - s / 2);
  return `hsl(${h} ${s}% ${Math.max(46, l)}%)`;
}

function isLayerOrSystemKey(code) {
  return (
    code === 0x41C2 ||
    code === 0x416D ||
    (code >= 0x4000 && code <= 0x4FFF) ||
    (code >= 0x5220 && code <= 0x527F) ||
    (code >= 0x5700 && code <= 0x57FF)
  );
}

// ---------- Tabs & Vertical Rail Navigation ----------
function activateTab(tab, moveFocus = false) {
  const panelId = tab.getAttribute('aria-controls');
  state.activePanelId = panelId;

  el.tabs.forEach((t, idx) => {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.toggleAttribute('focusgroupstart', selected);
    const panel = el.panels[idx];
    if (selected) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', 'until-found');
    }
  });

  el.contextBars.forEach((bar) => {
    bar.hidden = bar.dataset.for !== panelId;
  });

  el.panelOnlyEls.forEach((node) => {
    node.hidden = node.dataset.only !== panelId;
  });

  if (moveFocus) tab.focus();
}

el.tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('focus', () => activateTab(tab));
  el.panels[idx].addEventListener('beforematch', () => activateTab(tab));
});

// Fallback keyboard nav when native focusgroup is unsupported
if (!('focusGroup' in HTMLElement.prototype)) {
  const nav = document.querySelector('.rail-nav');
  const setTabIndex = (activeIdx) => {
    el.tabs.forEach((t, i) => { t.tabIndex = i === activeIdx ? 0 : -1; });
  };
  setTabIndex(0);
  nav.addEventListener('focusin', ({ target }) => {
    const idx = el.tabs.indexOf(target);
    if (idx >= 0) setTabIndex(idx);
  });
  nav.addEventListener('keydown', (e) => {
    const idx = el.tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    const isNarrow = window.matchMedia('(max-width: 860px)').matches;
    const nextKey = isNarrow ? 'ArrowRight' : 'ArrowDown';
    const prevKey = isNarrow ? 'ArrowLeft' : 'ArrowUp';
    if (e.key === nextKey) {
      e.preventDefault();
      activateTab(el.tabs[(idx + 1) % el.tabs.length], true);
    } else if (e.key === prevKey) {
      e.preventDefault();
      activateTab(el.tabs[(idx - 1 + el.tabs.length) % el.tabs.length], true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activateTab(el.tabs[0], true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activateTab(el.tabs[el.tabs.length - 1], true);
    }
  });

  // Toolbar roving tabindex fallback (modern-web-guidance: toolbar)
  const dockToolbar = document.querySelector('.dock-tools');
  if (dockToolbar) {
    const items = Array.from(dockToolbar.querySelectorAll('button, input'));
    items.forEach((item, i) => { item.tabIndex = i === 0 ? 0 : -1; });
    dockToolbar.addEventListener('focusin', ({ target }) => {
      if (items.includes(target)) {
        items.forEach((item) => { item.tabIndex = item === target ? 0 : -1; });
      }
    });
    dockToolbar.addEventListener('keydown', (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      const cur = items.indexOf(document.activeElement);
      if (cur < 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        items[(cur + 1) % items.length].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        items[(cur - 1 + items.length) % items.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    });
  }
}

// ---------- Popover / Anchor Positioning & Dialog Fallbacks ----------
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

// Sync aria-expanded + anchor positioning fallback for Presets menu
el.popoverPresets.addEventListener('toggle', ({ newState }) => {
  const open = newState === 'open';
  el.btnPresets.setAttribute('aria-expanded', String(open));
  if (!open) return;
  if (!CSS.supports('position-area', 'block-end')) {
    const t = el.btnPresets.getBoundingClientRect();
    const m = el.popoverPresets.getBoundingClientRect();
    const below = t.bottom + m.height + 6 <= window.innerHeight;
    el.popoverPresets.style.top = `${below ? t.bottom + 6 : t.top - m.height - 6}px`;
    el.popoverPresets.style.left = `${Math.max(8, Math.min(t.right - m.width, window.innerWidth - m.width - 8))}px`;
  }
  el.popoverPresets.querySelector('.menu-item')?.focus();
});

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeDialogAnimated(dialog) {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const anims = dialog.getAnimations({ subtree: true });
    if (anims.length > 0) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 320)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('cancel', (ev) => {
    if (!supportsTopLayerExit()) {
      ev.preventDefault();
      closeDialogAnimated(dialog);
    }
  });
});

if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.querySelectorAll('button[command="show-modal"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.getAttribute('commandfor'))?.showModal();
    });
  });
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) closeDialogAnimated(dialog);
    });
  });
}

// ---------- Theme Toggle ----------
function initTheme() {
  el.btnTheme.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme;
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const isDarkNow = current ? current === 'dark' : prefersDark;
    const next = isDarkNow ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('aula-f75-theme', next); } catch {}
  });
}

// ---------- Keyboard Deck (Build ONCE, Update IN-PLACE) ----------
function getSelectedKeycode() {
  const sel = state.selected;
  if (sel.type === 'encoder') return state.encoders[state.activeLayer][sel.dir];
  return state.keymap[state.activeLayer][sel.row][sel.col];
}

function buildKeyboardDOM() {
  el.keyboardGrid.textContent = '';
  const frag = document.createDocumentFragment();

  for (const item of PHYSICAL_KEYS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'keycap';
    if (item.mod) btn.classList.add('is-mod');
    if (item.isEncoderPress) btn.classList.add('is-encoder');
    if (item.encoder) btn.classList.add('is-encoder-dir');

    btn.style.left = `calc(${item.x} * (var(--unit) + var(--gap)))`;
    btn.style.top = `calc(${item.y} * (var(--unit) + var(--gap)))`;
    btn.style.width = `calc(${item.w} * var(--unit) + ${Math.max(0, item.w - 1)} * var(--gap))`;
    btn.style.height = 'var(--unit)';

    if (!item.encoder) {
      btn.dataset.rc = `${item.row},${item.col}`;
    }

    if (item.row === 0 && item.col >= 2 && item.col <= 13) {
      const corner = document.createElement('span');
      corner.className = 'keycap-corner';
      corner.textContent = item.name;
      btn.appendChild(corner);
    }

    const main = document.createElement('span');
    main.className = 'keycap-main';
    btn.appendChild(main);

    const sub = document.createElement('span');
    sub.className = 'keycap-sub';
    sub.hidden = true;
    btn.appendChild(sub);

    btn.addEventListener('click', () => {
      state.selected = item.encoder
        ? { type: 'encoder', dir: item.encoder, name: item.name }
        : { type: 'key', row: item.row, col: item.col, name: item.name };
      updateKeyboardSelection();
      renderInspectorHeader();
      updatePickerActiveKey();
    });

    keycapNodes.push({ item, btn, main, sub });
    frag.appendChild(btn);
  }
  el.keyboardGrid.appendChild(frag);
}

function updateKeyboardDOM() {
  el.layerHint.textContent = LAYER_META[state.activeLayer]?.trigger || '';

  for (const entry of keycapNodes) {
    const { item, btn, main, sub } = entry;
    const code = item.encoder
      ? state.encoders[state.activeLayer][item.encoder]
      : state.keymap[state.activeLayer][item.row][item.col];
    const info = decodeKeycode(code);

    btn.classList.toggle('is-layer-key', isLayerOrSystemKey(code));
    btn.classList.toggle('is-transparent', code === 0x0001 && (state.activeLayer === 1 || state.activeLayer === 3));

    main.textContent = info.short;

    let subText = '';
    if (item.encoder) {
      subText = item.encoder === 'ccw' ? '左转' : '右转';
    } else if (item.isEncoderPress) {
      subText = '旋钮';
    } else if (code === 0x41C2 || code === 0x416D || code === 0x5700) {
      subText = code === 0x41C2 ? '地球仪' : code === 0x416D ? 'F18' : '输入法';
    } else if (code === 0x0001 && state.activeLayer > 0) {
      subText = item.name;
    }

    sub.textContent = subText;
    sub.hidden = !subText;
    btn.title = `${item.name} · ${info.desc} (${formatHex(code)})`;
  }

  updateKeyboardSelection();
  renderInspectorHeader();
  updatePickerActiveKey();
}

function updateKeyboardSelection() {
  for (const { item, btn } of keycapNodes) {
    const isSelected = item.encoder
      ? state.selected.type === 'encoder' && state.selected.dir === item.encoder
      : state.selected.type === 'key' && state.selected.row === item.row && state.selected.col === item.col;
    btn.classList.toggle('is-selected', isSelected);
  }
}

function renderInspectorHeader() {
  const code = getSelectedKeycode();
  const info = decodeKeycode(code);
  const layerShort = LAYER_META[state.activeLayer]?.short || `L${state.activeLayer}`;
  el.selectedSlotLabel.textContent = `${layerShort} · ${state.selected.name}`;
  el.selectedCurrentLabel.textContent = info.short;
  el.selectedCurrentLabel.title = `${info.short} · ${info.desc}`;
  el.selectedCurrentHex.textContent = formatHex(code);
  el.inputCustomHex.value = formatHex(code);
}

// ---------- Keycode Picker ----------
function buildCategoryDOM() {
  el.pickerCategories.textContent = '';
  for (const cat of KEY_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn';
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      state.activeCategory = cat.id;
      state.searchQuery = '';
      el.inputKeySearch.value = '';
      updateCategoryDOM();
      renderPickerGrid();
    });
    categoryNodes.set(cat.id, btn);
    el.pickerCategories.appendChild(btn);
  }
  updateCategoryDOM();
}

function updateCategoryDOM() {
  for (const [id, btn] of categoryNodes) {
    btn.setAttribute('aria-pressed', String(id === state.activeCategory && !state.searchQuery));
  }
}

function applyModifierMask(baseCode) {
  let mask = 0;
  if (state.mods.ctl) mask |= 0x0100;
  if (state.mods.sft) mask |= 0x0200;
  if (state.mods.opt) mask |= 0x0400;
  if (state.mods.cmd) mask |= 0x0800;
  if (mask && baseCode <= 0x00FF) {
    return mask | baseCode;
  }
  return baseCode;
}

function clearModifiers() {
  for (const key of Object.keys(state.mods)) {
    state.mods[key] = false;
    el.modBtns[key].setAttribute('aria-pressed', 'false');
  }
}

function renderPickerGrid() {
  el.pickerGrid.textContent = '';
  el.pickerScroll.scrollTop = 0;
  const query = state.searchQuery.trim().toLowerCase();
  let codes;
  if (query) {
    const all = new Set();
    for (const cat of KEY_CATEGORIES) {
      for (const c of cat.codes) all.add(c);
    }
    codes = Array.from(all).filter((c) => {
      const info = decodeKeycode(c);
      const hex = formatHex(c).toLowerCase();
      return info.short.toLowerCase().includes(query) || info.desc.toLowerCase().includes(query) || hex.includes(query);
    });
  } else {
    const cat = KEY_CATEGORIES.find((c) => c.id === state.activeCategory) || KEY_CATEGORIES[0];
    codes = cat.codes;
  }

  if (codes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'picker-empty';
    empty.textContent = `无匹配「${state.searchQuery.trim()}」的键码`;
    el.pickerGrid.appendChild(empty);
    return;
  }

  const currentCode = getSelectedKeycode();
  const frag = document.createDocumentFragment();
  for (const rawCode of codes) {
    const info = decodeKeycode(rawCode);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pick-key';
    btn.dataset.code = String(rawCode);
    if (rawCode === currentCode) btn.setAttribute('aria-current', 'true');
    btn.title = `${info.short} · ${info.desc} (${formatHex(rawCode)})`;

    const name = document.createElement('span');
    name.className = 'pick-key-name';
    name.textContent = info.short;

    const desc = document.createElement('span');
    desc.className = 'pick-key-desc';
    desc.textContent = info.desc;

    btn.append(name, desc);
    btn.addEventListener('click', () => {
      const finalCode = applyModifierMask(rawCode);
      if (finalCode !== rawCode) clearModifiers();
      assignSelectedKeycode(finalCode);
    });
    frag.appendChild(btn);
  }
  el.pickerGrid.appendChild(frag);
}

function updatePickerActiveKey() {
  const currentCode = String(getSelectedKeycode());
  for (const btn of el.pickerGrid.children) {
    if (!btn.dataset?.code) continue;
    if (btn.dataset.code === currentCode) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  }
}

async function assignSelectedKeycode(keycode) {
  const sel = state.selected;
  if (sel.type === 'encoder') {
    state.encoders[state.activeLayer][sel.dir] = keycode;
  } else {
    state.keymap[state.activeLayer][sel.row][sel.col] = keycode;
  }
  updateKeyboardDOM();

  if (!state.connected) {
    setStatus(`预览：${sel.name} → ${decodeKeycode(keycode).short}`);
    return;
  }

  try {
    setStatus('写入中…');
    if (sel.type === 'encoder') {
      await client.setEncoder(state.activeLayer, sel.dir, keycode);
    } else {
      await client.setKeycode(state.activeLayer, sel.row, sel.col, keycode);
    }
    setStatus(`已保存：${sel.name} → ${decodeKeycode(keycode).short}`);
  } catch (err) {
    setStatus(err.message, true);
  }
}

// ---------- Lighting (Build ONCE, Update IN-PLACE) ----------
function findEffectByModeId(modeId) {
  for (const fx of LIGHTING_EFFECTS) {
    if (fx.solidId === modeId) return { effectKey: fx.key, rainbow: false };
    if (fx.rainbowId === modeId) return { effectKey: fx.key, rainbow: true };
  }
  return { effectKey: 'lake', rainbow: false };
}

function getCurrentModeId() {
  const fx = LIGHTING_EFFECTS.find((e) => e.key === state.lighting.effectKey) || LIGHTING_EFFECTS[0];
  if (fx.key === 'off') return 0;
  return state.lighting.rainbow ? fx.rainbowId : fx.solidId;
}

function buildLightingDOM() {
  el.effectGrid.textContent = '';
  for (const fx of LIGHTING_EFFECTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'effect-btn';

    const title = document.createElement('span');
    title.className = 'effect-name';
    title.textContent = fx.name;

    const tag = document.createElement('span');
    tag.className = 'effect-tag';
    tag.textContent = fx.tag;

    btn.append(title, tag);
    btn.addEventListener('click', () => {
      state.lighting.effectKey = fx.key;
      updateLightingDOM();
      scheduleLightingPush();
    });
    effectNodes.set(fx.key, btn);
    el.effectGrid.appendChild(btn);
  }

  el.presetSwatches.textContent = '';
  for (const sw of STOCK_SWATCHES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.style.background = sw.css;
    btn.title = sw.name;
    btn.setAttribute('aria-label', sw.name);
    btn.addEventListener('click', () => {
      state.lighting.rainbow = false;
      state.lighting.hue = sw.hue;
      state.lighting.sat = sw.sat;
      if (state.lighting.effectKey === 'off') state.lighting.effectKey = 'solid';
      updateLightingDOM();
      scheduleLightingPush();
    });
    swatchNodes.push({ sw, btn });
    el.presetSwatches.appendChild(btn);
  }
}

function updateLightingDOM() {
  for (const [key, btn] of effectNodes) {
    btn.setAttribute('aria-pressed', String(key === state.lighting.effectKey));
  }

  el.rgbModeBtns.forEach((b) => {
    b.setAttribute('aria-pressed', String((b.dataset.rainbow === '1') === state.lighting.rainbow));
  });

  for (const { sw, btn } of swatchNodes) {
    const active = !state.lighting.rainbow && state.lighting.effectKey !== 'off' &&
      state.lighting.hue === sw.hue && state.lighting.sat === sw.sat;
    btn.setAttribute('aria-pressed', String(active));
  }

  el.sliderBrightness.value = String(state.lighting.brightnessLevel);
  el.valBrightness.textContent = `${state.lighting.brightnessLevel} / 9`;
  el.sliderSpeed.value = String(state.lighting.speedLevel);
  el.valSpeed.textContent = `${state.lighting.speedLevel} / 4`;
  el.sliderHue.value = String(state.lighting.hue);
  el.valHue.textContent = `${Math.round((state.lighting.hue / 255) * 360)}°`;
  el.sliderSat.value = String(state.lighting.sat);
  el.valSat.textContent = `${Math.round((state.lighting.sat / 255) * 100)}%`;

  const colorCss = qmkHsvToCss(state.lighting.hue, state.lighting.sat);
  const rainbowCss = 'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #d946ef)';
  el.colorSwatchPreview.style.background = colorCss;
  const isOff = state.lighting.effectKey === 'off' || state.lighting.brightnessLevel === 0;
  el.colorPickerBlock.classList.toggle('is-disabled', state.lighting.rainbow || state.lighting.effectKey === 'off');

  const fx = LIGHTING_EFFECTS.find((e) => e.key === state.lighting.effectKey);
  const modeDesc = state.lighting.effectKey === 'off' ? '已关闭' : state.lighting.rainbow ? '彩虹' : '单色';
  el.lightingPreviewCaption.textContent = `${fx?.name || ''} · ${modeDesc} · 亮度 ${state.lighting.brightnessLevel}/9 · 速度 ${state.lighting.speedLevel}/4`;

  if (isOff) {
    el.keyboardLedBar.style.background = 'var(--border-strong)';
    el.keyboardLedBar.style.opacity = '0.3';
    el.lightingPreviewFill.style.background = 'transparent';
    el.lightingPreviewFill.style.opacity = '0';
  } else {
    const bg = state.lighting.rainbow ? rainbowCss : colorCss;
    const op = 0.25 + (state.lighting.brightnessLevel / 9) * 0.75;
    el.keyboardLedBar.style.background = bg;
    el.keyboardLedBar.style.opacity = String(op);
    el.lightingPreviewFill.style.background = bg;
    el.lightingPreviewFill.style.opacity = String(0.12 + (state.lighting.brightnessLevel / 9) * 0.24);
  }
}

let lightingTimer = null;
function scheduleLightingPush() {
  if (!state.connected) {
    const fx = LIGHTING_EFFECTS.find((e) => e.key === state.lighting.effectKey);
    setStatus(`预览灯效：${fx?.name || ''}`);
    return;
  }
  clearTimeout(lightingTimer);
  lightingTimer = setTimeout(async () => {
    try {
      setStatus('下发灯效…');
      await client.setLighting({
        modeId: getCurrentModeId(),
        speedLevel: state.lighting.speedLevel,
        hue: state.lighting.hue,
        sat: state.lighting.sat,
        brightnessLevel: state.lighting.brightnessLevel,
      });
      const fx = LIGHTING_EFFECTS.find((e) => e.key === state.lighting.effectKey);
      setStatus(`灯效已保存：${fx?.name || ''} · 亮度 ${state.lighting.brightnessLevel}/9`);
    } catch (err) {
      setStatus(err.message, true);
    }
  }, 110);
}

// ---------- Wireless & Indicators ----------
function updateLayoutOptionsDOM() {
  const o = state.layoutOptions;
  el.optLightsIdle.value = String(o.lightsIdleIdx);
  el.optSleepIdle.value = String(o.sleepIdx);
  el.optKnobWake.checked = o.knobWake;
  el.optIndStatus.checked = o.indStatus;
  el.optIndCaps.checked = o.indCaps;
  el.optIndCharge.checked = o.indCharge;

  el.sumLightsIdle.textContent = LIGHTS_IDLE_LABELS[o.lightsIdleIdx] || '—';
  el.sumSleepIdle.textContent = SLEEP_IDLE_LABELS[o.sleepIdx] || '—';
  el.sumKnobWake.textContent = o.knobWake ? '开启' : '关闭';
  const onCount = [o.indStatus, o.indCaps, o.indCharge].filter(Boolean).length;
  el.sumLeds.textContent = `${onCount} / 3 开启`;
}

async function pushLayoutOptions() {
  state.layoutOptions = {
    lightsIdleIdx: Number(el.optLightsIdle.value),
    sleepIdx: Number(el.optSleepIdle.value),
    knobWake: el.optKnobWake.checked,
    indStatus: el.optIndStatus.checked,
    indCaps: el.optIndCaps.checked,
    indCharge: el.optIndCharge.checked,
  };
  updateLayoutOptionsDOM();

  if (!state.connected) {
    setStatus('预览：无线与指示灯已更新');
    return;
  }
  try {
    setStatus('保存无线与指示灯…');
    await client.setLayoutOptions(state.layoutOptions);
    setStatus('无线与指示灯已保存');
  } catch (err) {
    setStatus(err.message, true);
  }
}

// ---------- Tap Dance & QMK Settings (Build ONCE, Update IN-PLACE) ----------
function initTdPresetSelects() {
  for (const sel of el.tdPresetSelects) {
    sel.textContent = '';
    const customOpt = document.createElement('option');
    customOpt.value = '';
    customOpt.textContent = '自定义…';
    sel.appendChild(customOpt);
    for (const opt of TD_QUICK_OPTIONS) {
      const o = document.createElement('option');
      o.value = formatHex(opt.code);
      o.textContent = opt.label;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => {
      if (!sel.value) return;
      const target = document.getElementById(sel.dataset.target);
      if (target) {
        target.value = sel.value;
        syncTdLabels();
      }
    });
  }
}

function buildTdSelectorDOM() {
  el.tdSelector.textContent = '';
  for (let i = 0; i < 8; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'td-tab-btn';

    const dot = document.createElement('span');
    dot.className = 'td-dot';
    dot.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.textContent = `TD${i}`;

    btn.append(dot, label);
    btn.addEventListener('click', () => {
      state.activeTdIndex = i;
      updateTapDanceDOM();
    });
    tdTabNodes.push(btn);
    el.tdSelector.appendChild(btn);
  }
}

function updateTapDanceDOM() {
  tdTabNodes.forEach((btn, i) => {
    const entry = state.tapDances[i];
    const hasBinding = Boolean(entry && (entry.onTap || entry.onHold || entry.onDoubleTap || entry.onTapHold));
    btn.setAttribute('aria-pressed', String(i === state.activeTdIndex));
    btn.classList.toggle('has-binding', hasBinding);
  });

  const td = state.tapDances[state.activeTdIndex];
  el.tdTap.value = formatHex(td.onTap);
  el.tdHold.value = formatHex(td.onHold);
  el.tdDouble.value = formatHex(td.onDoubleTap);
  el.tdTapHold.value = formatHex(td.onTapHold);
  el.tdTerm.value = String(td.tappingTerm || 200);
  el.btnSaveTd.textContent = `保存 TD${state.activeTdIndex}`;
  el.tdSlotCode.textContent = formatHex(0x5700 + state.activeTdIndex);
  syncTdLabels();
}

function syncTdLabels() {
  const syncOne = (input, labelEl) => {
    const v = parseHexInput(input.value);
    labelEl.textContent = v === null ? '格式无效' : decodeKeycode(v).short;
    const sel = el.tdPresetSelects.find((s) => s.dataset.target === input.id);
    if (sel) {
      const hex = v === null ? '' : formatHex(v);
      const hasMatch = Array.from(sel.options).some((o) => o.value === hex);
      sel.value = hasMatch ? hex : '';
    }
  };
  syncOne(el.tdTap, el.tdTapLabel);
  syncOne(el.tdHold, el.tdHoldLabel);
  syncOne(el.tdDouble, el.tdDoubleLabel);
  syncOne(el.tdTapHold, el.tdTapHoldLabel);
}

async function saveCurrentTapDance() {
  const onTap = parseHexInput(el.tdTap.value);
  const onHold = parseHexInput(el.tdHold.value);
  const onDoubleTap = parseHexInput(el.tdDouble.value);
  const onTapHold = parseHexInput(el.tdTapHold.value);
  const tappingTerm = Math.max(50, Math.min(600, Number(el.tdTerm.value) || 200));

  if ([onTap, onHold, onDoubleTap, onTapHold].some((v) => v === null)) {
    setStatus('请输入合法的 16 进制键码（如 0x012C）', true);
    return;
  }

  const entry = { onTap, onHold, onDoubleTap, onTapHold, tappingTerm };
  state.tapDances[state.activeTdIndex] = entry;
  updateTapDanceDOM();

  if (!state.connected) {
    setStatus(`预览：TD${state.activeTdIndex} 已更新`);
    return;
  }
  try {
    setStatus(`保存 TD${state.activeTdIndex}…`);
    await client.setTapDance(state.activeTdIndex, entry);
    setStatus(`TD${state.activeTdIndex} 已保存`);
  } catch (err) {
    setStatus(err.message, true);
  }
}

function updateQmkSettingsDOM() {
  el.qsTappingTerm.value = String(state.qmk.tappingTerm);
  el.valTappingTerm.textContent = `${state.qmk.tappingTerm} ms`;
  el.qsQuickTap.value = String(state.qmk.quickTapTerm);
  el.valQuickTap.textContent = `${state.qmk.quickTapTerm} ms`;
  el.qsHoldOther.checked = state.qmk.holdOnOtherKeyPress;
  el.qsPermissive.checked = state.qmk.permissiveHold;
  el.qsRetro.checked = state.qmk.retroTapping;
}

async function pushQmkSetting(qsid, val, bytes = 1, label = '') {
  if (!state.connected) {
    setStatus(`预览：${label} 已更新`);
    return;
  }
  try {
    setStatus(`保存 ${label}…`);
    await client.setQmkSetting(qsid, val, bytes);
    setStatus(`${label} 已保存`);
  } catch (err) {
    setStatus(err.message, true);
  }
}

// ---------- Presets ----------
const busyButtons = [
  el.btnPresets,
  document.getElementById('preset-mbp-ropt'),
  document.getElementById('preset-mbp-rcmd'),
  document.getElementById('preset-dual-os'),
  document.getElementById('btn-reset-confirm'),
];

function setBusy(busy) {
  busyButtons.forEach((b) => { if (b) b.disabled = busy; });
  el.btnReload.disabled = busy || !state.connected;
}

function hidePresetMenu() {
  try { el.popoverPresets.hidePopover(); } catch {}
}

async function applyPreset({ rightKeyCode, layerCountToWrite = 2, label }) {
  hidePresetMenu();
  const base = createPreviewKeymap();
  base[0][5][9] = rightKeyCode;

  for (let l = 0; l < layerCountToWrite; l++) {
    state.keymap[l] = base[l];
  }
  updateKeyboardDOM();

  if (!state.connected) {
    setStatus(`预览方案：${label}`);
    return;
  }

  setBusy(true);
  try {
    const keyItems = PHYSICAL_KEYS.filter((i) => !i.encoder);
    const total = keyItems.length * layerCountToWrite;
    let done = 0;
    for (let l = 0; l < layerCountToWrite; l++) {
      for (const item of keyItems) {
        await client.setKeycode(l, item.row, item.col, state.keymap[l][item.row][item.col]);
        done++;
        if (done % 18 === 0 || done === total) {
          setStatus(`写入「${label}」(${done}/${total})…`);
        }
      }
      if (layerCountToWrite === 4) {
        await client.setEncoder(l, 'ccw', state.encoders[l].ccw);
        await client.setEncoder(l, 'cw', state.encoders[l].cw);
      }
    }
    await client.setQmkSetting(22, 1, 1);
    await client.setQmkSetting(23, 1, 1);
    state.qmk.permissiveHold = true;
    state.qmk.holdOnOtherKeyPress = true;
    updateQmkSettingsDOM();
    setStatus(`已写入：${label}`);
  } catch (err) {
    setStatus(err.message, true);
  } finally {
    setBusy(false);
  }
}

// ---------- Connect / Sync ----------
async function syncFromHardware() {
  setBusy(true);
  try {
    setStatus('读取板载配置…');
    const [keymap, encoders, lighting, layoutOptions, qmk, tapDances] = await Promise.all([
      client.readKeymap(),
      client.readEncoders(),
      client.readLighting(),
      client.readLayoutOptions(),
      client.readQmkSettings(),
      client.readTapDances(),
    ]);

    state.keymap = keymap;
    state.encoders = encoders;
    const fx = findEffectByModeId(lighting.modeId);
    state.lighting = {
      effectKey: fx.effectKey,
      rainbow: fx.rainbow,
      speedLevel: lighting.speedLevel,
      brightnessLevel: lighting.brightnessLevel,
      hue: lighting.hue,
      sat: lighting.sat,
    };
    state.layoutOptions = layoutOptions;
    state.qmk = qmk;
    state.tapDances = tapDances;

    updateKeyboardDOM();
    updateLightingDOM();
    updateLayoutOptionsDOM();
    updateQmkSettingsDOM();
    updateTapDanceDOM();
    setStatus('已同步板载配置');
  } finally {
    setBusy(false);
  }
}

function updateConnectionUI() {
  const supported = AulaVialClient.isSupported();
  el.btnReload.disabled = !state.connected;
  el.btnConnect.disabled = !supported;

  if (!supported) {
    el.btnConnectLabel.textContent = '不支持 HID';
    el.deviceDot.className = 'state-dot is-error';
    el.deviceMeta.textContent = '不支持 WebHID';
    el.statusHw.textContent = '仅支持 Chrome / Edge / Arc';
    showToast('当前浏览器不支持 WebHID，请使用桌面版 Chrome / Edge / Arc 连接键盘。', true);
    return;
  }

  if (state.connected && client.info) {
    el.btnConnectLabel.textContent = '断开连接';
    el.btnConnect.classList.remove('btn-primary');
    el.deviceDot.className = 'state-dot is-online';
    el.deviceMeta.textContent = `USB-C · Vial v${client.info.protocol}`;
    el.statusHw.textContent = `${client.info.productName} · Vial v${client.info.protocol} · ${client.info.uid.slice(0, 8)}`;
  } else {
    el.btnConnectLabel.textContent = '连接键盘';
    el.btnConnect.classList.add('btn-primary');
    el.deviceDot.className = 'state-dot';
    el.deviceMeta.textContent = '未连接 · 预览';
    el.statusHw.textContent = '预览模式 · 4 层双系统';
  }
}

// ---------- Event Bindings ----------
el.btnConnect.addEventListener('click', async () => {
  if (state.connected) {
    await client.disconnect();
    state.connected = false;
    updateConnectionUI();
    setStatus('已断开连接');
    return;
  }
  try {
    setStatus('等待选择设备…');
    await client.connect();
    state.connected = true;
    el.toast.hidden = true;
    updateConnectionUI();
    await syncFromHardware();
  } catch (err) {
    state.connected = false;
    updateConnectionUI();
    if (err.message !== '未选择设备') {
      setStatus(err.message, true);
    } else {
      setStatus('就绪');
    }
  }
});

client.onAutoConnect = async () => {
  state.connected = true;
  el.toast.hidden = true;
  updateConnectionUI();
  try {
    await syncFromHardware();
  } catch (err) {
    setStatus(err.message, true);
  }
};

client.onDisconnect = () => {
  state.connected = false;
  updateConnectionUI();
  setStatus('USB-C 已断开');
  showToast('有线连接已断开，板载配置已在无线模式生效。');
};

el.btnReload.addEventListener('click', async () => {
  if (!state.connected) return;
  try {
    await syncFromHardware();
  } catch (err) {
    setStatus(err.message, true);
  }
});

el.layerButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeLayer = Number(btn.dataset.layer);
    el.layerButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    updateKeyboardDOM();
  });
});

// Modifier toggles
Object.entries(el.modBtns).forEach(([key, btn]) => {
  btn.addEventListener('click', () => {
    state.mods[key] = !state.mods[key];
    btn.setAttribute('aria-pressed', String(state.mods[key]));
  });
});

// Quick slot actions
el.btnQuickTrns.addEventListener('click', () => assignSelectedKeycode(0x0001));
el.btnQuickNone.addEventListener('click', () => assignSelectedKeycode(0x0000));
el.btnQuickDefault.addEventListener('click', () => {
  const sel = state.selected;
  if (sel.type === 'encoder') {
    const defEnc = state.activeLayer % 2 === 0
      ? (sel.dir === 'ccw' ? 0x00AA : 0x00A9)
      : (sel.dir === 'ccw' ? 0x7E43 : 0x7E42);
    assignSelectedKeycode(defEnc);
  } else {
    assignSelectedKeycode(DEFAULT_PREVIEW_KEYMAP[state.activeLayer][sel.row][sel.col]);
  }
});

el.btnApplyHex.addEventListener('click', () => {
  const code = parseHexInput(el.inputCustomHex.value);
  if (code === null) {
    setStatus('请输入合法的 16 进制键码（如 0x00E6）', true);
    return;
  }
  assignSelectedKeycode(code);
});

el.inputCustomHex.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el.btnApplyHex.click();
});

el.inputKeySearch.addEventListener('input', () => {
  state.searchQuery = el.inputKeySearch.value;
  updateCategoryDOM();
  renderPickerGrid();
});

el.inputKeySearch.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && el.inputKeySearch.value) {
    el.inputKeySearch.value = '';
    state.searchQuery = '';
    updateCategoryDOM();
    renderPickerGrid();
  }
});

// Presets
document.getElementById('preset-mbp-ropt').addEventListener('click', () => {
  applyPreset({ rightKeyCode: 0x00E6, layerCountToWrite: 2, label: 'MacBook Pro · 右 Option' });
});
document.getElementById('preset-mbp-rcmd').addEventListener('click', () => {
  applyPreset({ rightKeyCode: 0x00E7, layerCountToWrite: 2, label: 'MacBook Pro · 右 Command' });
});
document.getElementById('preset-dual-os').addEventListener('click', () => {
  const currentRight = state.keymap[0][5][9] === 0x00E7 ? 0x00E7 : 0x00E6;
  applyPreset({ rightKeyCode: currentRight, layerCountToWrite: 4, label: '完整双系统（4 层）' });
});
document.getElementById('btn-reset-confirm').addEventListener('click', hidePresetMenu);

// Reset dialog
el.dialogReset.addEventListener('close', async () => {
  const choice = el.dialogReset.returnValue;
  el.dialogReset.returnValue = '';
  if (choice !== 'confirm') return;
  if (!state.connected) {
    state.keymap = createPreviewKeymap();
    updateKeyboardDOM();
    setStatus('预览键位已重置');
    return;
  }
  try {
    setStatus('恢复固件默认…');
    await client.resetKeymap();
    await syncFromHardware();
    setStatus('已恢复固件默认键位');
  } catch (err) {
    setStatus(err.message, true);
  }
});

// Lighting controls
el.rgbModeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.lighting.rainbow = btn.dataset.rainbow === '1';
    if (state.lighting.effectKey === 'off') state.lighting.effectKey = 'solid';
    updateLightingDOM();
    scheduleLightingPush();
  });
});

el.sliderBrightness.addEventListener('input', () => {
  state.lighting.brightnessLevel = Number(el.sliderBrightness.value);
  updateLightingDOM();
  scheduleLightingPush();
});

el.sliderSpeed.addEventListener('input', () => {
  state.lighting.speedLevel = Number(el.sliderSpeed.value);
  updateLightingDOM();
  scheduleLightingPush();
});

el.sliderHue.addEventListener('input', () => {
  state.lighting.hue = Number(el.sliderHue.value);
  if (state.lighting.sat === 0) state.lighting.sat = 255;
  state.lighting.rainbow = false;
  updateLightingDOM();
  scheduleLightingPush();
});

el.sliderSat.addEventListener('input', () => {
  state.lighting.sat = Number(el.sliderSat.value);
  state.lighting.rainbow = false;
  updateLightingDOM();
  scheduleLightingPush();
});

// Wireless & Indicators
[el.optLightsIdle, el.optSleepIdle, el.optKnobWake, el.optIndStatus, el.optIndCaps, el.optIndCharge].forEach(
  (ctrl) => ctrl.addEventListener('change', pushLayoutOptions)
);

// Tap Dance controls
[el.tdTap, el.tdHold, el.tdDouble, el.tdTapHold].forEach((inp) => {
  inp.addEventListener('input', syncTdLabels);
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveCurrentTapDance();
  });
});
el.tdTerm.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveCurrentTapDance();
});
el.btnSaveTd.addEventListener('click', saveCurrentTapDance);
el.btnSetupTd0Input.addEventListener('click', async () => {
  state.activeTdIndex = 0;
  state.tapDances[0] = {
    onTap: 0x012C,
    onHold: 0x5221,
    onDoubleTap: 0x0000,
    onTapHold: 0x0000,
    tappingTerm: 200,
  };
  updateTapDanceDOM();
  await saveCurrentTapDance();
});

// QMK Settings controls
let qsTimer = null;
el.qsTappingTerm.addEventListener('input', () => {
  state.qmk.tappingTerm = Number(el.qsTappingTerm.value);
  el.valTappingTerm.textContent = `${state.qmk.tappingTerm} ms`;
  clearTimeout(qsTimer);
  qsTimer = setTimeout(() => pushQmkSetting(7, state.qmk.tappingTerm, 2, '长按阈值'), 180);
});
el.qsQuickTap.addEventListener('input', () => {
  state.qmk.quickTapTerm = Number(el.qsQuickTap.value);
  el.valQuickTap.textContent = `${state.qmk.quickTapTerm} ms`;
  clearTimeout(qsTimer);
  qsTimer = setTimeout(() => pushQmkSetting(25, state.qmk.quickTapTerm, 2, '连击间隔'), 180);
});
el.qsHoldOther.addEventListener('change', () => {
  state.qmk.holdOnOtherKeyPress = el.qsHoldOther.checked;
  pushQmkSetting(23, state.qmk.holdOnOtherKeyPress ? 1 : 0, 1, '组合键即刻切层');
});
el.qsPermissive.addEventListener('change', () => {
  state.qmk.permissiveHold = el.qsPermissive.checked;
  pushQmkSetting(22, state.qmk.permissiveHold ? 1 : 0, 1, '宽容长按判定');
});
el.qsRetro.addEventListener('change', () => {
  state.qmk.retroTapping = el.qsRetro.checked;
  pushQmkSetting(24, state.qmk.retroTapping ? 1 : 0, 1, '超时回退轻按');
});

// Export / Import JSON
el.btnExportJson.addEventListener('click', () => {
  const payload = {
    format: 'aula-f75-console-v2',
    exportedAt: new Date().toISOString(),
    keymap: state.keymap,
    encoders: state.encoders,
    lighting: state.lighting,
    layoutOptions: state.layoutOptions,
    qmk: state.qmk,
    tapDances: state.tapDances,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `aula-f75-config-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  closeDialogAnimated(el.dialogBackup);
  setStatus('已导出配置文件');
});

el.inputImportJson.addEventListener('change', async () => {
  const file = el.inputImportJson.files?.[0];
  el.inputImportJson.value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.keymap) || data.keymap.length !== LAYER_COUNT) {
      throw new Error('备份文件格式不匹配');
    }
    state.keymap = data.keymap;
    if (Array.isArray(data.encoders)) state.encoders = data.encoders;
    if (data.lighting) state.lighting = { ...state.lighting, ...data.lighting };
    if (data.layoutOptions) state.layoutOptions = { ...state.layoutOptions, ...data.layoutOptions };
    if (data.qmk) state.qmk = { ...state.qmk, ...data.qmk };
    if (Array.isArray(data.tapDances)) state.tapDances = data.tapDances;

    updateKeyboardDOM();
    updateLightingDOM();
    updateLayoutOptionsDOM();
    updateQmkSettingsDOM();
    updateTapDanceDOM();
    closeDialogAnimated(el.dialogBackup);

    if (state.connected) {
      setBusy(true);
      try {
        setStatus('写入备份配置…');
        const keyItems = PHYSICAL_KEYS.filter((i) => !i.encoder);
        for (let l = 0; l < LAYER_COUNT; l++) {
          for (const item of keyItems) {
            await client.setKeycode(l, item.row, item.col, state.keymap[l][item.row][item.col]);
          }
          await client.setEncoder(l, 'ccw', state.encoders[l].ccw);
          await client.setEncoder(l, 'cw', state.encoders[l].cw);
        }
        await client.setLighting({
          modeId: getCurrentModeId(),
          speedLevel: state.lighting.speedLevel,
          hue: state.lighting.hue,
          sat: state.lighting.sat,
          brightnessLevel: state.lighting.brightnessLevel,
        });
        await client.setLayoutOptions(state.layoutOptions);
        for (let i = 0; i < Math.min(8, state.tapDances.length); i++) {
          await client.setTapDance(i, state.tapDances[i]);
        }
        setStatus('备份已写回键盘');
      } finally {
        setBusy(false);
      }
    } else {
      setStatus('预览：已载入备份');
    }
  } catch (err) {
    setStatus(`导入失败：${err.message}`, true);
  }
});

// Live key echo + tactile keycap highlight on physical press
const EVENT_CODE_TO_RC = {
  Escape: '0,0', F1: '0,2', F2: '0,3', F3: '0,4', F4: '0,5', F5: '0,6', F6: '0,7',
  F7: '0,8', F8: '0,9', F9: '0,10', F10: '0,11', F11: '0,12', F12: '0,13',
  Backquote: '1,0', Digit1: '1,1', Digit2: '1,2', Digit3: '1,3', Digit4: '1,4',
  Digit5: '1,5', Digit6: '1,6', Digit7: '1,7', Digit8: '1,8', Digit9: '1,9',
  Digit0: '1,10', Minus: '1,11', Equal: '1,12', Backspace: '1,13', Delete: '1,14',
  Tab: '2,0', KeyQ: '2,1', KeyW: '2,2', KeyE: '2,3', KeyR: '2,4', KeyT: '2,5',
  KeyY: '2,6', KeyU: '2,7', KeyI: '2,8', KeyO: '2,9', KeyP: '2,10',
  BracketLeft: '2,11', BracketRight: '2,12', Backslash: '2,13', PageUp: '2,14',
  CapsLock: '3,0', KeyA: '3,1', KeyS: '3,2', KeyD: '3,3', KeyF: '3,4', KeyG: '3,5',
  KeyH: '3,6', KeyJ: '3,7', KeyK: '3,8', KeyL: '3,9', Semicolon: '3,10',
  Quote: '3,11', Enter: '3,13', PageDown: '3,14',
  ShiftLeft: '4,0', KeyZ: '4,1', KeyX: '4,2', KeyC: '4,3', KeyV: '4,4', KeyB: '4,5',
  KeyN: '4,6', KeyM: '4,7', Comma: '4,8', Period: '4,9', Slash: '4,10',
  ShiftRight: '4,11', ArrowUp: '4,13', End: '4,14',
  ControlLeft: '5,0', AltLeft: '5,1', MetaLeft: '5,2', Space: '5,5',
  AltRight: '5,9', MetaRight: '5,9', ControlRight: '5,9',
  ArrowLeft: '5,12', ArrowDown: '5,13', ArrowRight: '5,14',
};

window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  const mods = [];
  if (e.ctrlKey) mods.push('⌃');
  if (e.altKey) mods.push('⌥');
  if (e.shiftKey) mods.push('⇧');
  if (e.metaKey) mods.push('⌘');
  const label = e.key === ' ' ? 'Space' : e.key;
  el.liveKeyEcho.textContent = `按键测试：${mods.join('')}${label}`;

  const rc = EVENT_CODE_TO_RC[e.code];
  if (rc) {
    const cap = el.keyboardGrid.querySelector(`.keycap[data-rc="${rc}"]`);
    if (cap) {
      cap.classList.add('is-pressed');
      clearTimeout(cap._pressTimer);
      cap._pressTimer = setTimeout(() => cap.classList.remove('is-pressed'), 160);
    }
  }
});

// Silent keepalive SSE for local .app launcher (ignored cleanly on GitHub Pages)
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
  try {
    const es = new EventSource('/__keepalive');
    es.onerror = () => es.close();
    window.addEventListener('pagehide', () => es.close());
  } catch {}
}

// Boot once + update in-place
initTheme();
initTdPresetSelects();
buildKeyboardDOM();
buildCategoryDOM();
buildLightingDOM();
buildTdSelectorDOM();

updateKeyboardDOM();
renderPickerGrid();
updateLightingDOM();
updateLayoutOptionsDOM();
updateQmkSettingsDOM();
updateTapDanceDOM();
updateConnectionUI();

client.enableHotplug();
client.tryAutoConnect().then(async (info) => {
  if (!info) return;
  state.connected = true;
  updateConnectionUI();
  try {
    await syncFromHardware();
  } catch (err) {
    setStatus(err.message, true);
  }
}).catch(() => {});
