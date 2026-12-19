// Complete verified QMK / Vial / AULA F75 (SMK v0.1.7) keycode & layout definitions

export const MATRIX_ROWS = 6;
export const MATRIX_COLS = 15;
export const LAYER_COUNT = 4;

// Exact physical ANSI AULA F75 80-key + rotary encoder geometry (in 1u keycap units)
export const PHYSICAL_KEYS = [
  // Row 0: Esc, F1-F12, Encoder CCW / Press / CW
  { row: 0, col: 0, x: 0, y: 0, w: 1, mod: true, name: 'Esc' },
  { row: 0, col: 2, x: 1.25, y: 0, w: 1, name: 'F1' },
  { row: 0, col: 3, x: 2.25, y: 0, w: 1, name: 'F2' },
  { row: 0, col: 4, x: 3.25, y: 0, w: 1, name: 'F3' },
  { row: 0, col: 5, x: 4.25, y: 0, w: 1, name: 'F4' },
  { row: 0, col: 6, x: 5.5, y: 0, w: 1, name: 'F5' },
  { row: 0, col: 7, x: 6.5, y: 0, w: 1, name: 'F6' },
  { row: 0, col: 8, x: 7.5, y: 0, w: 1, name: 'F7' },
  { row: 0, col: 9, x: 8.5, y: 0, w: 1, name: 'F8' },
  { row: 0, col: 10, x: 9.75, y: 0, w: 1, name: 'F9' },
  { row: 0, col: 11, x: 10.75, y: 0, w: 1, name: 'F10' },
  { row: 0, col: 12, x: 11.75, y: 0, w: 1, name: 'F11' },
  { row: 0, col: 13, x: 12.75, y: 0, w: 1, name: 'F12' },
  { encoder: 'ccw', x: 14.0, y: 0, w: 0.72, mod: true, name: '旋钮左转' },
  { row: 0, col: 14, x: 14.77, y: 0, w: 0.72, mod: true, isEncoderPress: true, name: '旋钮按下' },
  { encoder: 'cw', x: 15.53, y: 0, w: 0.72, mod: true, name: '旋钮右转' },

  // Row 1: Numbers + Backspace + Del
  { row: 1, col: 0, x: 0, y: 1.25, w: 1, name: '`' },
  { row: 1, col: 1, x: 1, y: 1.25, w: 1, name: '1' },
  { row: 1, col: 2, x: 2, y: 1.25, w: 1, name: '2' },
  { row: 1, col: 3, x: 3, y: 1.25, w: 1, name: '3' },
  { row: 1, col: 4, x: 4, y: 1.25, w: 1, name: '4' },
  { row: 1, col: 5, x: 5, y: 1.25, w: 1, name: '5' },
  { row: 1, col: 6, x: 6, y: 1.25, w: 1, name: '6' },
  { row: 1, col: 7, x: 7, y: 1.25, w: 1, name: '7' },
  { row: 1, col: 8, x: 8, y: 1.25, w: 1, name: '8' },
  { row: 1, col: 9, x: 9, y: 1.25, w: 1, name: '9' },
  { row: 1, col: 10, x: 10, y: 1.25, w: 1, name: '0' },
  { row: 1, col: 11, x: 11, y: 1.25, w: 1, name: '-' },
  { row: 1, col: 12, x: 12, y: 1.25, w: 1, name: '=' },
  { row: 1, col: 13, x: 13, y: 1.25, w: 2, mod: true, name: 'Backspace' },
  { row: 1, col: 14, x: 15.25, y: 1.25, w: 1, mod: true, name: 'Del' },

  // Row 2: Tab + QWERTY + PgUp
  { row: 2, col: 0, x: 0, y: 2.25, w: 1.5, mod: true, name: 'Tab' },
  { row: 2, col: 1, x: 1.5, y: 2.25, w: 1, name: 'Q' },
  { row: 2, col: 2, x: 2.5, y: 2.25, w: 1, name: 'W' },
  { row: 2, col: 3, x: 3.5, y: 2.25, w: 1, name: 'E' },
  { row: 2, col: 4, x: 4.5, y: 2.25, w: 1, name: 'R' },
  { row: 2, col: 5, x: 5.5, y: 2.25, w: 1, name: 'T' },
  { row: 2, col: 6, x: 6.5, y: 2.25, w: 1, name: 'Y' },
  { row: 2, col: 7, x: 7.5, y: 2.25, w: 1, name: 'U' },
  { row: 2, col: 8, x: 8.5, y: 2.25, w: 1, name: 'I' },
  { row: 2, col: 9, x: 9.5, y: 2.25, w: 1, name: 'O' },
  { row: 2, col: 10, x: 10.5, y: 2.25, w: 1, name: 'P' },
  { row: 2, col: 11, x: 11.5, y: 2.25, w: 1, name: '[' },
  { row: 2, col: 12, x: 12.5, y: 2.25, w: 1, name: ']' },
  { row: 2, col: 13, x: 13.5, y: 2.25, w: 1.5, mod: true, name: '\\' },
  { row: 2, col: 14, x: 15.25, y: 2.25, w: 1, mod: true, name: 'PgUp' },

  // Row 3: Caps + ASDF + Enter + PgDn
  { row: 3, col: 0, x: 0, y: 3.25, w: 1.75, mod: true, name: 'Caps' },
  { row: 3, col: 1, x: 1.75, y: 3.25, w: 1, name: 'A' },
  { row: 3, col: 2, x: 2.75, y: 3.25, w: 1, name: 'S' },
  { row: 3, col: 3, x: 3.75, y: 3.25, w: 1, name: 'D' },
  { row: 3, col: 4, x: 4.75, y: 3.25, w: 1, name: 'F' },
  { row: 3, col: 5, x: 5.75, y: 3.25, w: 1, name: 'G' },
  { row: 3, col: 6, x: 6.75, y: 3.25, w: 1, name: 'H' },
  { row: 3, col: 7, x: 7.75, y: 3.25, w: 1, name: 'J' },
  { row: 3, col: 8, x: 8.75, y: 3.25, w: 1, name: 'K' },
  { row: 3, col: 9, x: 9.75, y: 3.25, w: 1, name: 'L' },
  { row: 3, col: 10, x: 10.75, y: 3.25, w: 1, name: ';' },
  { row: 3, col: 11, x: 11.75, y: 3.25, w: 1, name: '\'' },
  { row: 3, col: 13, x: 12.75, y: 3.25, w: 2.25, mod: true, name: 'Enter' },
  { row: 3, col: 14, x: 15.25, y: 3.25, w: 1, mod: true, name: 'PgDn' },

  // Row 4: Shift + ZXCV + RShift + Up + End
  { row: 4, col: 0, x: 0, y: 4.25, w: 2.25, mod: true, name: 'LShift' },
  { row: 4, col: 1, x: 2.25, y: 4.25, w: 1, name: 'Z' },
  { row: 4, col: 2, x: 3.25, y: 4.25, w: 1, name: 'X' },
  { row: 4, col: 3, x: 4.25, y: 4.25, w: 1, name: 'C' },
  { row: 4, col: 4, x: 5.25, y: 4.25, w: 1, name: 'V' },
  { row: 4, col: 5, x: 6.25, y: 4.25, w: 1, name: 'B' },
  { row: 4, col: 6, x: 7.25, y: 4.25, w: 1, name: 'N' },
  { row: 4, col: 7, x: 8.25, y: 4.25, w: 1, name: 'M' },
  { row: 4, col: 8, x: 9.25, y: 4.25, w: 1, name: ',' },
  { row: 4, col: 9, x: 10.25, y: 4.25, w: 1, name: '.' },
  { row: 4, col: 10, x: 11.25, y: 4.25, w: 1, name: '/' },
  { row: 4, col: 11, x: 12.25, y: 4.25, w: 1.75, mod: true, name: 'RShift' },
  { row: 4, col: 13, x: 14.25, y: 4.25, w: 1, mod: true, name: '↑' },
  { row: 4, col: 14, x: 15.25, y: 4.25, w: 1, mod: true, name: 'End' },

  // Row 5: Bottom modifiers + Space + Fn + Right Mod + Arrows
  { row: 5, col: 0, x: 0, y: 5.25, w: 1.25, mod: true, name: '左 Ctrl' },
  { row: 5, col: 1, x: 1.25, y: 5.25, w: 1.25, mod: true, name: '左 Win' },
  { row: 5, col: 2, x: 2.5, y: 5.25, w: 1.25, mod: true, name: '左 Alt' },
  { row: 5, col: 5, x: 3.75, y: 5.25, w: 6.25, name: 'Space' },
  { row: 5, col: 8, x: 10.0, y: 5.25, w: 1, mod: true, name: 'Fn' },
  { row: 5, col: 9, x: 11.0, y: 5.25, w: 1, mod: true, name: 'Fn右侧' },
  { row: 5, col: 12, x: 13.25, y: 5.25, w: 1, mod: true, name: '←' },
  { row: 5, col: 13, x: 14.25, y: 5.25, w: 1, mod: true, name: '↓' },
  { row: 5, col: 14, x: 15.25, y: 5.25, w: 1, mod: true, name: '→' },
];

export const BASIC_KEYCODES = {
  0x0000: { short: '空键', desc: '无输出' },
  0x0001: { short: '▽', desc: '穿透至下层' },
  0x0004: { short: 'A', desc: '字母 A' },
  0x0005: { short: 'B', desc: '字母 B' },
  0x0006: { short: 'C', desc: '字母 C' },
  0x0007: { short: 'D', desc: '字母 D' },
  0x0008: { short: 'E', desc: '字母 E' },
  0x0009: { short: 'F', desc: '字母 F' },
  0x000A: { short: 'G', desc: '字母 G' },
  0x000B: { short: 'H', desc: '字母 H' },
  0x000C: { short: 'I', desc: '字母 I' },
  0x000D: { short: 'J', desc: '字母 J' },
  0x000E: { short: 'K', desc: '字母 K' },
  0x000F: { short: 'L', desc: '字母 L' },
  0x0010: { short: 'M', desc: '字母 M' },
  0x0011: { short: 'N', desc: '字母 N' },
  0x0012: { short: 'O', desc: '字母 O' },
  0x0013: { short: 'P', desc: '字母 P' },
  0x0014: { short: 'Q', desc: '字母 Q' },
  0x0015: { short: 'R', desc: '字母 R' },
  0x0016: { short: 'S', desc: '字母 S' },
  0x0017: { short: 'T', desc: '字母 T' },
  0x0018: { short: 'U', desc: '字母 U' },
  0x0019: { short: 'V', desc: '字母 V' },
  0x001A: { short: 'W', desc: '字母 W' },
  0x001B: { short: 'X', desc: '字母 X' },
  0x001C: { short: 'Y', desc: '字母 Y' },
  0x001D: { short: 'Z', desc: '字母 Z' },
  0x001E: { short: '1', desc: '1 / !' },
  0x001F: { short: '2', desc: '2 / @' },
  0x0020: { short: '3', desc: '3 / #' },
  0x0021: { short: '4', desc: '4 / $' },
  0x0022: { short: '5', desc: '5 / %' },
  0x0023: { short: '6', desc: '6 / ^' },
  0x0024: { short: '7', desc: '7 / &' },
  0x0025: { short: '8', desc: '8 / *' },
  0x0026: { short: '9', desc: '9 / (' },
  0x0027: { short: '0', desc: '0 / )' },
  0x0028: { short: 'Enter', desc: '回车' },
  0x0029: { short: 'Esc', desc: '退出' },
  0x002A: { short: '⌫', desc: 'Backspace' },
  0x002B: { short: 'Tab', desc: '制表符' },
  0x002C: { short: 'Space', desc: '空格' },
  0x002D: { short: '-', desc: '- / _' },
  0x002E: { short: '=', desc: '= / +' },
  0x002F: { short: '[', desc: '[ / {' },
  0x0030: { short: ']', desc: '] / }' },
  0x0031: { short: '\\', desc: '\\ / |' },
  0x0033: { short: ';', desc: '; / :' },
  0x0034: { short: '\'', desc: '\' / "' },
  0x0035: { short: '`', desc: '` / ~' },
  0x0036: { short: ',', desc: ', / <' },
  0x0037: { short: '.', desc: '. / >' },
  0x0038: { short: '/', desc: '/ / ?' },
  0x0039: { short: 'Caps', desc: '大小写锁定' },
  0x003A: { short: 'F1', desc: '标准 F1' },
  0x003B: { short: 'F2', desc: '标准 F2' },
  0x003C: { short: 'F3', desc: '标准 F3' },
  0x003D: { short: 'F4', desc: '标准 F4' },
  0x003E: { short: 'F5', desc: '标准 F5' },
  0x003F: { short: 'F6', desc: '标准 F6' },
  0x0040: { short: 'F7', desc: '标准 F7' },
  0x0041: { short: 'F8', desc: '标准 F8' },
  0x0042: { short: 'F9', desc: '标准 F9' },
  0x0043: { short: 'F10', desc: '标准 F10' },
  0x0044: { short: 'F11', desc: '标准 F11' },
  0x0045: { short: 'F12', desc: '标准 F12' },
  0x0046: { short: 'PrtSc', desc: 'Print Screen' },
  0x0047: { short: 'ScrLk', desc: 'Scroll Lock' },
  0x0048: { short: 'Pause', desc: 'Pause' },
  0x0049: { short: 'Ins', desc: 'Insert' },
  0x004A: { short: 'Home', desc: '行首' },
  0x004B: { short: 'PgUp', desc: '上翻页' },
  0x004C: { short: 'Del', desc: '向前删除' },
  0x004D: { short: 'End', desc: '行尾' },
  0x004E: { short: 'PgDn', desc: '下翻页' },
  0x004F: { short: '→', desc: '右方向' },
  0x0050: { short: '←', desc: '左方向' },
  0x0051: { short: '↓', desc: '下方向' },
  0x0052: { short: '↑', desc: '上方向' },
  0x0068: { short: 'F13', desc: '功能 F13' },
  0x0069: { short: 'F14', desc: '功能 F14' },
  0x006A: { short: 'F15', desc: '功能 F15' },
  0x006B: { short: 'F16', desc: '功能 F16' },
  0x006C: { short: 'F17', desc: '功能 F17' },
  0x006D: { short: 'F18', desc: '功能 F18' },
  0x006E: { short: 'F19', desc: '功能 F19' },

  // Consumer / Media
  0x00A8: { short: '静音', desc: '音量静音' },
  0x00A9: { short: 'Vol+', desc: '音量加' },
  0x00AA: { short: 'Vol-', desc: '音量减' },
  0x00AB: { short: '下曲', desc: '下一曲' },
  0x00AC: { short: '上曲', desc: '上一曲' },
  0x00AE: { short: '播放', desc: '播放 / 暂停' },
  0x00B4: { short: '聚焦', desc: 'Spotlight' },
  0x00BD: { short: '亮+', desc: '屏幕亮度加' },
  0x00BE: { short: '亮-', desc: '屏幕亮度减' },
  0x00C1: { short: '调度', desc: 'Mission Control' },
  0x00C2: { short: '地球仪', desc: 'Apple Globe' },

  // Modifiers
  0x00E0: { short: '⌃ Ctrl', desc: '左 Control' },
  0x00E1: { short: '⇧ Shift', desc: '左 Shift' },
  0x00E2: { short: '⌥ Opt', desc: '左 Option / Alt' },
  0x00E3: { short: '⌘ Cmd', desc: '左 Command / Win' },
  0x00E4: { short: '右⌃', desc: '右 Control' },
  0x00E5: { short: '右⇧', desc: '右 Shift' },
  0x00E6: { short: '右⌥', desc: '右 Option / Alt' },
  0x00E7: { short: '右⌘', desc: '右 Command / Win' },

  // Common Mac combos
  0x0152: { short: '⌃↑', desc: '调度中心快捷键' },
  0x012C: { short: '⌃Space', desc: '切换输入法' },
  0x082C: { short: '⌘Space', desc: 'Spotlight 快捷键' },
  0x092C: { short: '⌃⌘Space', desc: '表情面板' },

  // Layer tap & dual-OS default layer switch
  0x41C2: { short: 'Fn', desc: '轻按地球仪 / 长按 L1' },
  0x416D: { short: 'Fn·F18', desc: '轻按 F18 / 长按 L1' },
  0x5221: { short: 'MO(L1)', desc: '按住切 Mac Fn' },
  0x5222: { short: 'MO(L2)', desc: '按住切层 2' },
  0x5223: { short: 'MO(L3)', desc: '按住切 Win Fn' },
  0x5240: { short: '切Mac', desc: 'DF(0) Mac 层' },
  0x5242: { short: '切Win', desc: 'DF(2) Win 层' },
  0x5700: { short: 'TD0', desc: 'Tap Dance 0' },
  0x5701: { short: 'TD1', desc: 'Tap Dance 1' },
  0x5702: { short: 'TD2', desc: 'Tap Dance 2' },
  0x5703: { short: 'TD3', desc: 'Tap Dance 3' },

  // AULA F75 Custom Keycodes (QK_USER = 0x7E40)
  0x7E40: { short: '灯效+', desc: '下个灯效' },
  0x7E41: { short: '灯效-', desc: '上个灯效' },
  0x7E42: { short: '背光+', desc: '背光亮度加' },
  0x7E43: { short: '背光-', desc: '背光亮度减' },
  0x7E44: { short: '灯速+', desc: '灯效速度加' },
  0x7E45: { short: '灯速-', desc: '灯效速度减' },
  0x7E46: { short: '换色', desc: '单色 / 彩虹' },
  0x7E47: { short: '灯向', desc: '流动方向' },
  0x7E48: { short: '蓝牙1', desc: '蓝牙通道 1' },
  0x7E49: { short: '蓝牙2', desc: '蓝牙通道 2' },
  0x7E4A: { short: '蓝牙3', desc: '蓝牙通道 3' },
  0x7E4B: { short: '重配对', desc: '2.4G / 蓝牙配对' },
  0x7E4C: { short: '射频灯', desc: '射频状态灯' },
  0x7E4D: { short: '防休眠', desc: '自动保活' },
  0x7E4E: { short: '查电量', desc: '1–0 电量灯条' },
  0x7E4F: { short: '锁⌘键', desc: '锁定 Command' },
  0x7E50: { short: 'WASD换', desc: 'WASD / 方向互换' },
  0x7E51: { short: 'Win饰', desc: '固件 Win 修饰' },
  0x7E52: { short: 'And饰', desc: '固件 Android' },
  0x7E53: { short: 'Mac饰', desc: '固件 Mac 修饰' },
  0x7E54: { short: 'iOS饰', desc: '固件 iOS' },
  0x7E55: { short: '重置', desc: '长按恢复出厂' },
  0x7E56: { short: '状态灯', desc: 'Esc/F1 状态灯' },
  0x7E57: { short: '大写灯', desc: 'Caps 指示灯' },
  0x7E58: { short: '电量灯', desc: '充电指示灯' },
  0x7842: { short: '开关灯', desc: '开关背光' },
};

export function decodeKeycode(code) {
  if (BASIC_KEYCODES[code]) {
    return BASIC_KEYCODES[code];
  }
  if (code >= 0x4000 && code <= 0x4FFF) {
    const layer = (code >> 8) & 0x0F;
    const tap = code & 0xFF;
    const tapInfo = BASIC_KEYCODES[tap] || { short: `0x${tap.toString(16).toUpperCase()}` };
    return { short: `LT${layer} ${tapInfo.short}`, desc: `轻按 ${tapInfo.short} / 长按 L${layer}` };
  }
  if (code >= 0x5220 && code <= 0x523F) {
    const n = code & 0x1F;
    return { short: `MO(L${n})`, desc: `按住切层 ${n}` };
  }
  if (code >= 0x5240 && code <= 0x525F) {
    const n = code & 0x1F;
    return { short: `DF(L${n})`, desc: `默认层 ${n}` };
  }
  if (code >= 0x5260 && code <= 0x527F) {
    const n = code & 0x1F;
    return { short: `TG(L${n})`, desc: `点按切层 ${n}` };
  }
  if (code >= 0x5700 && code <= 0x57FF) {
    const n = code & 0xFF;
    return { short: `TD${n}`, desc: `Tap Dance ${n}` };
  }
  if (code >= 0x0100 && code <= 0x1FFF) {
    const mods = (code >> 8) & 0x1F;
    const base = code & 0xFF;
    const baseInfo = BASIC_KEYCODES[base] || { short: `0x${base.toString(16).toUpperCase()}` };
    const prefix = [];
    if (mods & 0x01) prefix.push('⌃');
    if (mods & 0x02) prefix.push('⇧');
    if (mods & 0x04) prefix.push('⌥');
    if (mods & 0x08) prefix.push('⌘');
    return { short: `${prefix.join('')}${baseInfo.short}`, desc: `${prefix.join(' + ')} + ${baseInfo.short}` };
  }
  const hex = `0x${code.toString(16).toUpperCase().padStart(4, '0')}`;
  return { short: hex, desc: `自定义码 ${hex}` };
}

export const KEY_CATEGORIES = [
  {
    id: 'mac',
    label: 'Mac / 媒体',
    codes: [
      0x00BE, 0x00BD, 0x00C1, 0x00B4, 0x082C, 0x7E43, 0x7E42,
      0x00AC, 0x00AE, 0x00AB, 0x00A8, 0x00AA, 0x00A9,
      0x00E0, 0x00E2, 0x00E3, 0x00E6, 0x00E7, 0x00E4,
      0x41C2, 0x00C2, 0x0152, 0x5700, 0x012C, 0x092C, 0x004C, 0x004A, 0x004D, 0x004B, 0x004E,
    ],
  },
  {
    id: 'aula',
    label: 'F75 硬件',
    codes: [
      0x7842, 0x7E40, 0x7E41, 0x7E42, 0x7E43, 0x7E44, 0x7E45, 0x7E46, 0x7E47,
      0x7E4E, 0x7E48, 0x7E49, 0x7E4A, 0x7E4B, 0x7E4F, 0x7E50, 0x7E56, 0x7E57, 0x7E58, 0x7E55,
    ],
  },
  {
    id: 'fnrow',
    label: 'F1–F19',
    codes: [
      0x003A, 0x003B, 0x003C, 0x003D, 0x003E, 0x003F,
      0x0040, 0x0041, 0x0042, 0x0043, 0x0044, 0x0045,
      0x0068, 0x0069, 0x006A, 0x006B, 0x006C, 0x006D, 0x006E,
    ],
  },
  {
    id: 'basic',
    label: '字母与符号',
    codes: [
      0x0029, 0x0035, 0x001E, 0x001F, 0x0020, 0x0021, 0x0022, 0x0023, 0x0024, 0x0025, 0x0026, 0x0027,
      0x002D, 0x002E, 0x002A, 0x002B, 0x0039, 0x0028, 0x002C,
      0x0004, 0x0005, 0x0006, 0x0007, 0x0008, 0x0009, 0x000A, 0x000B, 0x000C, 0x000D, 0x000E, 0x000F, 0x0010,
      0x0011, 0x0012, 0x0013, 0x0014, 0x0015, 0x0016, 0x0017, 0x0018, 0x0019, 0x001A, 0x001B, 0x001C, 0x001D,
      0x002F, 0x0030, 0x0031, 0x0033, 0x0034, 0x0036, 0x0037, 0x0038,
    ],
  },
  {
    id: 'nav',
    label: '导航与修饰',
    codes: [
      0x0052, 0x0051, 0x0050, 0x004F, 0x004A, 0x004D, 0x004B, 0x004E, 0x004C, 0x0049, 0x0046,
      0x00E0, 0x00E1, 0x00E2, 0x00E3, 0x00E4, 0x00E5, 0x00E6, 0x00E7,
    ],
  },
  {
    id: 'layers',
    label: '切层 / TD',
    codes: [
      0x0001, 0x0000, 0x5240, 0x5242, 0x5221, 0x5222, 0x5223, 0x41C2, 0x416D,
      0x5700, 0x5701, 0x5702, 0x5703, 0x5704, 0x5705, 0x5706, 0x5707,
    ],
  },
];

// Exact 15 AULA F75 VialRGB effects from aula_vialrgb.c
export const LIGHTING_EFFECTS = [
  { key: 'solid',    name: '常亮背光', tag: '静态',     solidId: 2,  rainbowId: 13 },
  { key: 'shimmer',  name: '呼吸微光', tag: '起伏',     solidId: 6,  rainbowId: 26 },
  { key: 'hwave',    name: '横向波浪', tag: '水平流动', solidId: 5,  rainbowId: 14 },
  { key: 'vwave',    name: '纵向波浪', tag: '垂直流动', solidId: 4,  rainbowId: 15 },
  { key: 'radial',   name: '径向扩散', tag: '中心旋转', solidId: 12, rainbowId: 17 },
  { key: 'vrainbow', name: '纵向彩虹', tag: '条带流光', solidId: 7,  rainbowId: 16 },
  { key: 'keywave',  name: '按键波浪', tag: '行波律动', solidId: 10, rainbowId: 28 },
  { key: 'reactive', name: '单键响应', tag: '触发点亮', solidId: 31, rainbowId: 32 },
  { key: 'ripple',   name: '单键涟漪', tag: '触发扩散', solidId: 41, rainbowId: 39 },
  { key: 'lake',     name: '湖面扩散', tag: '触发波纹', solidId: 42, rainbowId: 40 },
  { key: 'rain',     name: '数字落雨', tag: '雨滴垂落', solidId: 30, rainbowId: 24 },
  { key: 'twinkle',  name: '繁星闪烁', tag: '随机微闪', solidId: 43, rainbowId: 25 },
  { key: 'snake',    name: '贪吃蛇',   tag: '轨迹游走', solidId: 44, rainbowId: 23 },
  { key: 'gaming',   name: '游戏区域', tag: '高亮 WASD', solidId: 3, rainbowId: 22 },
  { key: 'off',      name: '关闭背光', tag: '节能',     solidId: 0,  rainbowId: 0 },
];

export const STOCK_SWATCHES = [
  { name: '纯白',   hue: 0,   sat: 0,   css: '#f5f6f8' },
  { name: '暖琥珀', hue: 28,  sat: 220, css: '#f59e0b' },
  { name: '朱红',   hue: 0,   sat: 255, css: '#ef4444' },
  { name: '翡翠绿', hue: 85,  sat: 255, css: '#22c55e' },
  { name: '冰青',   hue: 128, sat: 255, css: '#06b6d4' },
  { name: '钴蓝',   hue: 170, sat: 255, css: '#3b82f6' },
  { name: '洋红',   hue: 213, sat: 255, css: '#d946ef' },
];

// Default MacBook Pro + Windows Dual-OS 4-layer layout
export function createPreviewKeymap() {
  const layers = Array.from({ length: LAYER_COUNT }, () =>
    Array.from({ length: MATRIX_ROWS }, () => Array(MATRIX_COLS).fill(0x0001))
  );
  const L0 = [
    [0x0029, 0x0000, 0x00BE, 0x00BD, 0x00C1, 0x00B4, 0x7E43, 0x7E42, 0x00AC, 0x00AE, 0x00AB, 0x00A8, 0x00AA, 0x00A9, 0x00A8],
    [0x0035, 0x001E, 0x001F, 0x0020, 0x0021, 0x0022, 0x0023, 0x0024, 0x0025, 0x0026, 0x0027, 0x002D, 0x002E, 0x002A, 0x004C],
    [0x002B, 0x0014, 0x001A, 0x0008, 0x0015, 0x0017, 0x001C, 0x0018, 0x000C, 0x0012, 0x0013, 0x002F, 0x0030, 0x0031, 0x004B],
    [0x0039, 0x0004, 0x0016, 0x0007, 0x0009, 0x000A, 0x000B, 0x000D, 0x000E, 0x000F, 0x0033, 0x0034, 0x0000, 0x0028, 0x004E],
    [0x00E1, 0x001D, 0x001B, 0x0006, 0x0019, 0x0005, 0x0011, 0x0010, 0x0036, 0x0037, 0x0038, 0x00E5, 0x0000, 0x0052, 0x004D],
    [0x00E0, 0x00E2, 0x00E3, 0x0000, 0x0000, 0x002C, 0x0000, 0x0000, 0x41C2, 0x00E6, 0x0000, 0x0000, 0x0050, 0x0051, 0x004F],
  ];
  const L1 = [
    [0x7E55, 0x0000, 0x003A, 0x003B, 0x003C, 0x003D, 0x003E, 0x003F, 0x0040, 0x0041, 0x0042, 0x0043, 0x0044, 0x0045, 0x0001],
    [0x7E4B, 0x7E48, 0x7E49, 0x7E4A, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x7E45, 0x7E44, 0x004C, 0x0049],
    [0x0001, 0x0001, 0x5242, 0x5240, 0x0001, 0x7E50, 0x0001, 0x0046, 0x0047, 0x0048, 0x0001, 0x7E43, 0x7E42, 0x0001, 0x0001],
    [0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0000, 0x0001, 0x0001],
    [0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x7E4E, 0x0001, 0x0001, 0x7E41, 0x7E40, 0x7E46, 0x7E47, 0x0000, 0x004B, 0x004A],
    [0x0001, 0x7E4F, 0x0001, 0x0000, 0x0000, 0x0001, 0x0000, 0x0000, 0x0001, 0x0001, 0x0000, 0x0000, 0x004A, 0x004E, 0x004D],
  ];
  const L2 = [
    [0x0029, 0x0000, 0x003A, 0x003B, 0x003C, 0x003D, 0x003E, 0x003F, 0x0040, 0x0041, 0x0042, 0x0043, 0x0044, 0x0045, 0x00A8],
    [0x0035, 0x001E, 0x001F, 0x0020, 0x0021, 0x0022, 0x0023, 0x0024, 0x0025, 0x0026, 0x0027, 0x002D, 0x002E, 0x002A, 0x004C],
    [0x002B, 0x0014, 0x001A, 0x0008, 0x0015, 0x0017, 0x001C, 0x0018, 0x000C, 0x0012, 0x0013, 0x002F, 0x0030, 0x0031, 0x004B],
    [0x0039, 0x0004, 0x0016, 0x0007, 0x0009, 0x000A, 0x000B, 0x000D, 0x000E, 0x000F, 0x0033, 0x0034, 0x0000, 0x0028, 0x004E],
    [0x00E1, 0x001D, 0x001B, 0x0006, 0x0019, 0x0005, 0x0011, 0x0010, 0x0036, 0x0037, 0x0038, 0x00E5, 0x0000, 0x0052, 0x004D],
    [0x00E0, 0x00E3, 0x00E2, 0x0000, 0x0000, 0x002C, 0x0000, 0x0000, 0x5223, 0x00E4, 0x0000, 0x0000, 0x0050, 0x0051, 0x004F],
  ];
  const L3 = [
    [0x7E55, 0x0000, 0x00BE, 0x00BD, 0x0001, 0x0001, 0x0001, 0x0001, 0x00AC, 0x00AE, 0x00AB, 0x00A8, 0x00AA, 0x00A9, 0x0001],
    [0x7E4B, 0x7E48, 0x7E49, 0x7E4A, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x7E45, 0x7E44, 0x0001, 0x0049],
    [0x0001, 0x0001, 0x5242, 0x5240, 0x0001, 0x7E50, 0x0001, 0x0046, 0x0047, 0x0048, 0x0001, 0x7E43, 0x7E42, 0x0001, 0x0001],
    [0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x0000, 0x0001, 0x0001],
    [0x0001, 0x0001, 0x0001, 0x0001, 0x0001, 0x7E4E, 0x0001, 0x0001, 0x7E41, 0x7E40, 0x7E46, 0x7E47, 0x0000, 0x0001, 0x004A],
    [0x0001, 0x7E4F, 0x0001, 0x0000, 0x0000, 0x0001, 0x0000, 0x0000, 0x0001, 0x0001, 0x0000, 0x0000, 0x7E45, 0x0001, 0x7E44],
  ];
  layers[0] = L0;
  layers[1] = L1;
  layers[2] = L2;
  layers[3] = L3;
  return layers;
}
