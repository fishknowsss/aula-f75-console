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
  { name: '层 0 · Mac 默认', hint: '开机默认与 Fn + E 启用，直接按即可触发（轻按 Fn 发原生地球仪）' },
  { name: '层 1 · Mac Fn', hint: 'Mac 模式下按住 Fn 触发 · Fn + W 切 Windows，Fn + B 查电量' },
  { name: '层 2 · Win 默认', hint: '按 Fn + W 启用，完整独立 Windows 标准布局（F1–F12 优先）' },
  { name: '层 3 · Win Fn', hint: 'Windows 模式下按住 Fn 触发 · Fn + E 随时切回 Mac 模式' },
];

const TD_QUICK_OPTIONS = [
  { code: 0x0000, label: '无动作 (0x0000)' },
  { code: 0x00C2, label: '原生地球仪 (0x00C2)' },
  { code: 0x012C, label: '切输入法 ⌃Space (0x012C)' },
  { code: 0x5221, label: '按住层 1 · Mac Fn (0x5221)' },
  { code: 0x5223, label: '按住层 3 · Win Fn (0x5223)' },
  { code: 0x5240, label: '切回 Mac 模式 (0x5240)' },
  { code: 0x5242, label: '切到 Win 模式 (0x5242)' },
  { code: 0x00E6, label: '右 Option (0x00E6)' },
  { code: 0x00E7, label: '右 Command (0x00E7)' },
  { code: 0x00C1, label: '原生调度中心 (0x00C1)' },
  { code: 0x004C, label: '向前删除 Del (0x004C)' },
];

const DEFAULT_PREVIEW_KEYMAP = createPreviewKeymap();

const state = {
  connected: false,
  activeLayer: 0,
  activeCategory: 'mac',
  searchQuery: '',
  selected: { type: 'key', row: 5, col: 9, name: 'Fn右侧' },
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
  deviceMeta: document.getElementById('device-meta'),
  btnConnect: document.getElementById('btn-connect'),
  btnConnectLabel: document.getElementById('btn-connect-label'),
  btnReload: document.getElementById('btn-reload'),
  btnTheme: document.getElementById('btn-theme'),
  statusBanner: document.getElementById('status-banner'),
  statusBannerText: document.getElementById('status-banner-text'),
  btnDismissBanner: document.getElementById('btn-dismiss-banner'),
  saveStatus: document.getElementById('save-status'),
  tabs: Array.from(document.querySelectorAll('[role="tab"]')),
  panels: Array.from(document.querySelectorAll('[role="tabpanel"]')),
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
  modCtl: document.getElementById('mod-ctl'),
  modOpt: document.getElementById('mod-opt'),
  modSft: document.getElementById('mod-sft'),
  modCmd: document.getElementById('mod-cmd'),
  inputCustomHex: document.getElementById('input-custom-hex'),
  btnApplyHex: document.getElementById('btn-apply-hex'),
  inputKeySearch: document.getElementById('input-key-search'),
  pickerCategories: document.getElementById('picker-categories'),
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

function setStatus(text, isError = false) {
  el.saveStatus.textContent = text;
  if (isError) {
    el.statusBanner.hidden = false;
    el.statusBanner.classList.add('is-error');
    el.statusBannerText.textContent = text;
  } else {
    el.statusBanner.classList.remove('is-error');
  }
}

function showNotice(text) {
  el.statusBanner.hidden = false;
  el.statusBanner.classList.remove('is-error');
  el.statusBannerText.textContent = text;
}

el.btnDismissBanner.addEventListener('click', () => {
  el.statusBanner.hidden = true;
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

// ---------- Tabs (modern-web-guidance: tabs) ----------
function activateTab(tab, moveFocus = false) {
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
  if (moveFocus) tab.focus();
  tab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
}

el.tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('focus', () => activateTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activateTab(el.tabs[(idx + 1) % el.tabs.length], true);
    } else if (e.key === 'ArrowLeft') {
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
  el.panels[idx].addEventListener('beforematch', () => activateTab(tab));
});

// ---------- Dialog & Top-Layer Animation Fallbacks (modern-web-guidance) ----------
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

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
        new Promise((r) => setTimeout(r, 400)),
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
  const saved = localStorage.getItem('aula-f75-theme');
  if (saved === 'light' || saved === 'dark') {
    document.documentElement.dataset.theme = saved;
  }
  el.btnTheme.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme;
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const isDarkNow = current ? current === 'dark' : prefersDark;
    const next = isDarkNow ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('aula-f75-theme', next);
  });
}

// ---------- Keyboard Rendering ----------
function getSelectedKeycode() {
  const sel = state.selected;
  if (sel.type === 'encoder') return state.encoders[state.activeLayer][sel.dir];
  return state.keymap[state.activeLayer][sel.row][sel.col];
}

function renderKeyboard() {
  el.layerHint.textContent = LAYER_META[state.activeLayer]?.hint || '';
  el.keyboardGrid.textContent = '';
  const frag = document.createDocumentFragment();

  for (const item of PHYSICAL_KEYS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'keycap';

    const code = item.encoder
      ? state.encoders[state.activeLayer][item.encoder]
      : state.keymap[state.activeLayer][item.row][item.col];
    const info = decodeKeycode(code);

    if (item.mod) btn.classList.add('is-mod');
    if (isLayerOrSystemKey(code)) btn.classList.add('is-layer-key');
    if (code === 0x0001 && (state.activeLayer === 1 || state.activeLayer === 3)) {
      btn.classList.add('is-transparent');
    }
    if (item.isEncoderPress) btn.classList.add('is-encoder');
    if (item.encoder) btn.classList.add('is-encoder-dir');

    const isSelected = item.encoder
      ? state.selected.type === 'encoder' && state.selected.dir === item.encoder
      : state.selected.type === 'key' && state.selected.row === item.row && state.selected.col === item.col;
    if (isSelected) btn.classList.add('is-selected');

    btn.style.left = `calc(${item.x} * (var(--unit) + var(--gap)))`;
    btn.style.top = `calc(${item.y} * (var(--unit) + var(--gap)))`;
    btn.style.width = `calc(${item.w} * var(--unit) + ${Math.max(0, item.w - 1)} * var(--gap))`;
    btn.style.height = 'var(--unit)';

    // Physical top-left F1-F12 legend (MacBook Pro style)
    if (item.row === 0 && item.col >= 2 && item.col <= 13) {
      const corner = document.createElement('span');
      corner.className = 'keycap-corner';
      corner.textContent = item.name;
      btn.appendChild(corner);
    }

    const main = document.createElement('span');
    main.className = 'keycap-main';
    main.textContent = info.short;
    btn.appendChild(main);

    if (item.encoder) {
      const sub = document.createElement('span');
      sub.className = 'keycap-sub';
      sub.textContent = item.encoder === 'ccw' ? '左转' : '右转';
      btn.appendChild(sub);
    } else if (item.isEncoderPress) {
      const sub = document.createElement('span');
      sub.className = 'keycap-sub';
      sub.textContent = '旋钮';
      btn.appendChild(sub);
    } else if (code === 0x41C2 || code === 0x416D || code === 0x5700) {
      const sub = document.createElement('span');
      sub.className = 'keycap-sub';
      sub.textContent = code === 0x41C2 ? '地球仪' : code === 0x416D ? 'F18' : '输入法';
      btn.appendChild(sub);
    } else if (code === 0x0001 && state.activeLayer > 0) {
      const sub = document.createElement('span');
      sub.className = 'keycap-sub';
      sub.textContent = item.name;
      btn.appendChild(sub);
    }

    if (!item.encoder) {
      btn.dataset.rc = `${item.row},${item.col}`;
    }

    btn.title = `${item.name} · ${info.desc} (${formatHex(code)})`;
    btn.addEventListener('click', () => {
      state.selected = item.encoder
        ? { type: 'encoder', dir: item.encoder, name: item.name }
        : { type: 'key', row: item.row, col: item.col, name: item.name };
      renderKeyboard();
      renderInspectorHeader();
    });

    frag.appendChild(btn);
  }
  el.keyboardGrid.appendChild(frag);
  renderInspectorHeader();
}

function renderInspectorHeader() {
  const code = getSelectedKeycode();
  const info = decodeKeycode(code);
  const layerName = LAYER_META[state.activeLayer]?.name || `层 ${state.activeLayer}`;
  el.selectedSlotLabel.textContent = `${layerName} · ${state.selected.name}`;
  el.selectedCurrentLabel.textContent = `${info.short}（${info.desc}）`;
  el.selectedCurrentHex.textContent = formatHex(code);
  el.inputCustomHex.value = formatHex(code);
}

// ---------- Keycode Picker ----------
function renderPickerCategories() {
  el.pickerCategories.textContent = '';
  for (const cat of KEY_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn';
    btn.textContent = cat.label;
    btn.setAttribute('aria-pressed', String(cat.id === state.activeCategory && !state.searchQuery));
    btn.addEventListener('click', () => {
      state.activeCategory = cat.id;
      state.searchQuery = '';
      el.inputKeySearch.value = '';
      renderPickerCategories();
      renderPickerGrid();
    });
    el.pickerCategories.appendChild(btn);
  }
}

function applyModifierMask(baseCode) {
  let mask = 0;
  if (el.modCtl.checked) mask |= 0x0100;
  if (el.modSft.checked) mask |= 0x0200;
  if (el.modOpt.checked) mask |= 0x0400;
  if (el.modCmd.checked) mask |= 0x0800;
  if (mask && baseCode <= 0x00FF) {
    return mask | baseCode;
  }
  return baseCode;
}

function renderPickerGrid() {
  el.pickerGrid.textContent = '';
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
    empty.textContent = `未找到匹配「${state.searchQuery.trim()}」的键码，可清空搜索或在上方直接输入十六进制键码。`;
    el.pickerGrid.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const rawCode of codes) {
    const info = decodeKeycode(rawCode);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pick-key';

    const name = document.createElement('span');
    name.className = 'pick-key-name';
    name.textContent = info.short;

    const desc = document.createElement('span');
    desc.className = 'pick-key-desc';
    desc.textContent = info.desc;

    btn.append(name, desc);
    btn.addEventListener('click', () => {
      const finalCode = applyModifierMask(rawCode);
      if (finalCode !== rawCode) {
        el.modCtl.checked = false;
        el.modOpt.checked = false;
        el.modSft.checked = false;
        el.modCmd.checked = false;
      }
      assignSelectedKeycode(finalCode);
    });
    frag.appendChild(btn);
  }
  el.pickerGrid.appendChild(frag);
}

async function assignSelectedKeycode(keycode) {
  const sel = state.selected;
  if (sel.type === 'encoder') {
    state.encoders[state.activeLayer][sel.dir] = keycode;
  } else {
    state.keymap[state.activeLayer][sel.row][sel.col] = keycode;
  }
  renderKeyboard();

  if (!state.connected) {
    setStatus(`预览已更新：${decodeKeycode(keycode).short}（连接键盘后写入板载）`);
    return;
  }

  try {
    setStatus('正在写入板载 Flash…');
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

// ---------- Lighting Studio ----------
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

function renderLighting() {
  el.effectGrid.textContent = '';
  for (const fx of LIGHTING_EFFECTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'effect-btn';
    btn.setAttribute('aria-pressed', String(fx.key === state.lighting.effectKey));

    const title = document.createElement('span');
    title.className = 'effect-name';
    title.textContent = fx.name;

    const tag = document.createElement('span');
    tag.className = 'effect-tag';
    tag.textContent = fx.tag;

    btn.append(title, tag);
    btn.addEventListener('click', () => {
      state.lighting.effectKey = fx.key;
      renderLighting();
      scheduleLightingPush();
    });
    el.effectGrid.appendChild(btn);
  }

  el.rgbModeBtns.forEach((b) => {
    b.setAttribute('aria-pressed', String((b.dataset.rainbow === '1') === state.lighting.rainbow));
  });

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
  const modeDesc = state.lighting.effectKey === 'off' ? '已关闭' : state.lighting.rainbow ? '流光彩虹' : '单色';
  el.lightingPreviewCaption.textContent = `${fx?.name || ''} · ${modeDesc} · 亮度 ${state.lighting.brightnessLevel}/9 · 速度 ${state.lighting.speedLevel}/4`;

  if (isOff) {
    el.keyboardLedBar.style.background = 'var(--border-strong)';
    el.keyboardLedBar.style.opacity = '0.35';
    el.lightingPreviewFill.style.background = 'transparent';
    el.lightingPreviewFill.style.opacity = '0';
  } else {
    const bg = state.lighting.rainbow ? rainbowCss : colorCss;
    const op = 0.25 + (state.lighting.brightnessLevel / 9) * 0.75;
    el.keyboardLedBar.style.background = bg;
    el.keyboardLedBar.style.opacity = String(op);
    el.lightingPreviewFill.style.background = bg;
    el.lightingPreviewFill.style.opacity = String(0.12 + (state.lighting.brightnessLevel / 9) * 0.26);
  }
}

function renderSwatches() {
  el.presetSwatches.textContent = '';
  for (const sw of STOCK_SWATCHES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.style.background = sw.css;
    btn.title = sw.name;
    btn.setAttribute('aria-label', `预设色：${sw.name}`);
    btn.addEventListener('click', () => {
      state.lighting.rainbow = false;
      state.lighting.hue = sw.hue;
      state.lighting.sat = sw.sat;
      renderLighting();
      scheduleLightingPush();
    });
    el.presetSwatches.appendChild(btn);
  }
}

let lightingTimer = null;
function scheduleLightingPush() {
  if (!state.connected) {
    setStatus('预览灯效已更新（连接键盘后实时生效）');
    return;
  }
  clearTimeout(lightingTimer);
  lightingTimer = setTimeout(async () => {
    try {
      setStatus('正在下发灯效…');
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
function renderLayoutOptions() {
  el.optLightsIdle.value = String(state.layoutOptions.lightsIdleIdx);
  el.optSleepIdle.value = String(state.layoutOptions.sleepIdx);
  el.optKnobWake.checked = state.layoutOptions.knobWake;
  el.optIndStatus.checked = state.layoutOptions.indStatus;
  el.optIndCaps.checked = state.layoutOptions.indCaps;
  el.optIndCharge.checked = state.layoutOptions.indCharge;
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
  if (!state.connected) {
    setStatus('预览选项已更新（连接键盘后写入板载）');
    return;
  }
  try {
    setStatus('正在保存无线与指示灯设置…');
    await client.setLayoutOptions(state.layoutOptions);
    setStatus('无线休眠与指示灯设置已保存');
  } catch (err) {
    setStatus(err.message, true);
  }
}

// ---------- Tap Dance & QMK Settings ----------
function initTdPresetSelects() {
  for (const sel of el.tdPresetSelects) {
    sel.textContent = '';
    const customOpt = document.createElement('option');
    customOpt.value = '';
    customOpt.textContent = '自定义十六进制…';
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

function renderTapDance() {
  el.tdSelector.textContent = '';
  for (let i = 0; i < 8; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn';
    btn.textContent = `TD${i}`;
    btn.setAttribute('aria-pressed', String(i === state.activeTdIndex));
    btn.addEventListener('click', () => {
      state.activeTdIndex = i;
      renderTapDance();
    });
    el.tdSelector.appendChild(btn);
  }

  const td = state.tapDances[state.activeTdIndex];
  el.tdTap.value = formatHex(td.onTap);
  el.tdHold.value = formatHex(td.onHold);
  el.tdDouble.value = formatHex(td.onDoubleTap);
  el.tdTapHold.value = formatHex(td.onTapHold);
  el.tdTerm.value = String(td.tappingTerm || 200);
  syncTdLabels();
}

function syncTdLabels() {
  const syncOne = (input, labelEl) => {
    const v = parseHexInput(input.value);
    labelEl.textContent = v === null ? '无效十六进制' : decodeKeycode(v).short;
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
    setStatus('请输入合法的 16 进制键码（例如 0x012C）', true);
    return;
  }

  const entry = { onTap, onHold, onDoubleTap, onTapHold, tappingTerm };
  state.tapDances[state.activeTdIndex] = entry;
  syncTdLabels();

  if (!state.connected) {
    setStatus(`预览 TD${state.activeTdIndex} 已更新（连接键盘后写入板载）`);
    return;
  }
  try {
    setStatus(`正在保存 TD${state.activeTdIndex}…`);
    await client.setTapDance(state.activeTdIndex, entry);
    setStatus(`TD${state.activeTdIndex} 已写入板载 Flash`);
  } catch (err) {
    setStatus(err.message, true);
  }
}

function renderQmkSettings() {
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
    setStatus('预览参数已更新（连接键盘后写入板载）');
    return;
  }
  try {
    setStatus(`正在保存 ${label}…`);
    await client.setQmkSetting(qsid, val, bytes);
    setStatus(`${label}已写入板载`);
  } catch (err) {
    setStatus(err.message, true);
  }
}

// ---------- Presets ----------
const presetButtons = [
  document.getElementById('preset-mbp-ropt'),
  document.getElementById('preset-mbp-rcmd'),
  document.getElementById('preset-dual-os'),
  document.getElementById('btn-reset-confirm'),
];

function setBusy(busy) {
  presetButtons.forEach((b) => { if (b) b.disabled = busy; });
  el.btnReload.disabled = busy || !state.connected;
}

async function applyPreset({ rightKeyCode, layerCountToWrite = 2, label }) {
  const base = createPreviewKeymap();
  base[0][5][9] = rightKeyCode;

  for (let l = 0; l < layerCountToWrite; l++) {
    state.keymap[l] = base[l];
  }
  renderKeyboard();

  if (!state.connected) {
    setStatus(`已切换预览方案：${label}（连接键盘后写入板载）`);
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
          setStatus(`正在写入「${label}」(${done}/${total})…`);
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
    renderQmkSettings();
    setStatus(`已全部写入板载：${label}`);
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
    setStatus('正在从键盘读取全部配置…');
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

    renderKeyboard();
    renderLighting();
    renderLayoutOptions();
    renderQmkSettings();
    renderTapDance();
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
    el.btnConnectLabel.textContent = '浏览器不支持';
    el.deviceMeta.textContent = '离线预览模式 · 请使用桌面版 Chrome / Edge / Arc 连接键盘';
    showNotice('当前浏览器不支持 WebHID，请用桌面版 Chrome、Edge 或 Arc 打开此页面以读写键盘；离线预览与导出备份仍可正常使用。');
    return;
  }

  if (state.connected && client.info) {
    el.btnConnectLabel.textContent = '断开连接';
    el.btnConnect.classList.remove('btn-primary');
    el.deviceMeta.textContent = `已连接 · ${client.info.productName} · Vial v${client.info.protocol} · UID ${client.info.uid.slice(0, 8)}`;
  } else {
    el.btnConnectLabel.textContent = '连接键盘';
    el.btnConnect.classList.add('btn-primary');
    el.deviceMeta.textContent = '未连接 · 预览模式（插上有线 USB-C 并切中间档后点击连接）';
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
    setStatus('等待选择 AULA F75 设备…');
    await client.connect();
    state.connected = true;
    el.statusBanner.hidden = true;
    updateConnectionUI();
    await syncFromHardware();
  } catch (err) {
    state.connected = false;
    updateConnectionUI();
    if (err.message !== '未选择设备') {
      setStatus(err.message, true);
    } else {
      setStatus('已取消连接');
    }
  }
});

client.onAutoConnect = async () => {
  state.connected = true;
  el.statusBanner.hidden = true;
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
  showNotice('有线连接已断开（2.4G / 蓝牙下已写入的配置已永久生效；如需再次编辑，插回 USB-C 会自动重连）');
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
    renderKeyboard();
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
    setStatus('请输入 1–4 位十六进制键码（例如 0x00E6）', true);
    return;
  }
  assignSelectedKeycode(code);
});

el.inputCustomHex.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el.btnApplyHex.click();
});

el.inputKeySearch.addEventListener('input', () => {
  state.searchQuery = el.inputKeySearch.value;
  renderPickerCategories();
  renderPickerGrid();
});

el.inputKeySearch.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && el.inputKeySearch.value) {
    el.inputKeySearch.value = '';
    state.searchQuery = '';
    renderPickerCategories();
    renderPickerGrid();
  }
});

// Presets
document.getElementById('preset-mbp-ropt').addEventListener('click', () => {
  applyPreset({ rightKeyCode: 0x00E6, layerCountToWrite: 2, label: 'MacBook Pro（右 Option）' });
});
document.getElementById('preset-mbp-rcmd').addEventListener('click', () => {
  applyPreset({ rightKeyCode: 0x00E7, layerCountToWrite: 2, label: 'MacBook Pro（右 Command）' });
});
document.getElementById('preset-dual-os').addEventListener('click', () => {
  const currentRight = state.keymap[0][5][9] === 0x00E7 ? 0x00E7 : 0x00E6;
  applyPreset({ rightKeyCode: currentRight, layerCountToWrite: 4, label: 'Mac + Windows 完整双系统四层' });
});

// Reset dialog close handler (modern-web-guidance: reset returnValue after reading)
el.dialogReset.addEventListener('close', async () => {
  const choice = el.dialogReset.returnValue;
  el.dialogReset.returnValue = '';
  if (choice !== 'confirm') return;
  if (!state.connected) {
    state.keymap = createPreviewKeymap();
    renderKeyboard();
    setStatus('已重置预览键位');
    return;
  }
  try {
    setStatus('正在恢复固件默认键位…');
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
    renderLighting();
    scheduleLightingPush();
  });
});

el.sliderBrightness.addEventListener('input', () => {
  state.lighting.brightnessLevel = Number(el.sliderBrightness.value);
  renderLighting();
  scheduleLightingPush();
});

el.sliderSpeed.addEventListener('input', () => {
  state.lighting.speedLevel = Number(el.sliderSpeed.value);
  renderLighting();
  scheduleLightingPush();
});

el.sliderHue.addEventListener('input', () => {
  state.lighting.hue = Number(el.sliderHue.value);
  if (state.lighting.sat === 0) state.lighting.sat = 255;
  state.lighting.rainbow = false;
  renderLighting();
  scheduleLightingPush();
});

el.sliderSat.addEventListener('input', () => {
  state.lighting.sat = Number(el.sliderSat.value);
  state.lighting.rainbow = false;
  renderLighting();
  scheduleLightingPush();
});

// Wireless & Indicators
[el.optLightsIdle, el.optSleepIdle, el.optKnobWake, el.optIndStatus, el.optIndCaps, el.optIndCharge].forEach(
  (ctrl) => ctrl.addEventListener('change', pushLayoutOptions)
);

// Tap Dance controls
[el.tdTap, el.tdHold, el.tdDouble, el.tdTapHold].forEach((inp) =>
  inp.addEventListener('input', syncTdLabels)
);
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
  renderTapDance();
  await saveCurrentTapDance();
});

// QMK Settings controls
let qsTimer = null;
el.qsTappingTerm.addEventListener('input', () => {
  state.qmk.tappingTerm = Number(el.qsTappingTerm.value);
  el.valTappingTerm.textContent = `${state.qmk.tappingTerm} ms`;
  clearTimeout(qsTimer);
  qsTimer = setTimeout(() => pushQmkSetting(7, state.qmk.tappingTerm, 2, 'Tapping Term'), 180);
});
el.qsQuickTap.addEventListener('input', () => {
  state.qmk.quickTapTerm = Number(el.qsQuickTap.value);
  el.valQuickTap.textContent = `${state.qmk.quickTapTerm} ms`;
  clearTimeout(qsTimer);
  qsTimer = setTimeout(() => pushQmkSetting(25, state.qmk.quickTapTerm, 2, 'Quick Tap Term'), 180);
});
el.qsHoldOther.addEventListener('change', () => {
  state.qmk.holdOnOtherKeyPress = el.qsHoldOther.checked;
  pushQmkSetting(23, state.qmk.holdOnOtherKeyPress ? 1 : 0, 1, 'Hold On Other Key Press');
});
el.qsPermissive.addEventListener('change', () => {
  state.qmk.permissiveHold = el.qsPermissive.checked;
  pushQmkSetting(22, state.qmk.permissiveHold ? 1 : 0, 1, 'Permissive Hold');
});
el.qsRetro.addEventListener('change', () => {
  state.qmk.retroTapping = el.qsRetro.checked;
  pushQmkSetting(24, state.qmk.retroTapping ? 1 : 0, 1, 'Retro Tapping');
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
  setStatus('已导出 JSON 配置文件');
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

    renderKeyboard();
    renderLighting();
    renderLayoutOptions();
    renderQmkSettings();
    renderTapDance();
    closeDialogAnimated(el.dialogBackup);

    if (state.connected) {
      setBusy(true);
      try {
        setStatus('正在将导入的配置写入板载 Flash…');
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
        setStatus('备份配置已全部写回键盘');
      } finally {
        setBusy(false);
      }
    } else {
      setStatus('备份已载入预览（连接键盘后可写回板载）');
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
  el.liveKeyEcho.textContent = `刚刚按下：${mods.join('')}${label} (${e.code})`;

  const rc = EVENT_CODE_TO_RC[e.code];
  if (rc) {
    const cap = el.keyboardGrid.querySelector(`.keycap[data-rc="${rc}"]`);
    if (cap) {
      cap.classList.add('is-pressed');
      clearTimeout(cap._pressTimer);
      cap._pressTimer = setTimeout(() => cap.classList.remove('is-pressed'), 180);
    }
  }
});

// Silent keepalive SSE for local .app launcher (ignored cleanly on GitHub Pages)
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
  try {
    const es = new EventSource('/__keepalive');
    es.onerror = () => es.close();
    window.addEventListener('pagehide', () => es.close());
  } catch {
    // ignore on static hosts
  }
}

// Boot + auto-reconnect previously authorized AULA F75
initTheme();
initTdPresetSelects();
renderPickerCategories();
renderPickerGrid();
renderSwatches();
renderKeyboard();
renderLighting();
renderLayoutOptions();
renderQmkSettings();
renderTapDance();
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
