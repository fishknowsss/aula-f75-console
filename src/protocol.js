// Hardened WebHID Vial / VIA protocol client for AULA F75 (SMK v0.1.7-mac-globe)
// Features: auto-reconnect authorized device, hot-plug connect/disconnect,
// active stale-EP2-IN packet drain, serialized queue, and automatic transient retry.

import { LAYER_COUNT, MATRIX_COLS, MATRIX_ROWS } from './keycodes.js';

const VENDOR_ID = 0x258A;
const PRODUCT_ID = 0x010C;
const USAGE_PAGE = 0xFF60;
const USAGE = 0x61;
const PACKET_SIZE = 32;

function matchesF75RawHid(dev) {
  if (dev.vendorId !== VENDOR_ID || dev.productId !== PRODUCT_ID) return false;
  return dev.collections?.some((c) => c.usagePage === USAGE_PAGE && c.usage === USAGE);
}

export class AulaVialClient {
  constructor() {
    this.device = null;
    this._pendingResolve = null;
    this._pendingReject = null;
    this._queue = Promise.resolve();
    this._onInputReport = this._handleInputReport.bind(this);
    this._hotplugBound = false;
    this.onDisconnect = null;
    this.onAutoConnect = null;
    this.info = null;
  }

  static isSupported() {
    return typeof navigator !== 'undefined' && 'hid' in navigator;
  }

  get connected() {
    return Boolean(this.device && this.device.opened);
  }

  enableHotplug() {
    if (!AulaVialClient.isSupported() || this._hotplugBound) return;
    this._hotplugBound = true;
    navigator.hid.addEventListener('disconnect', this._handleDisconnect);
    navigator.hid.addEventListener('connect', this._handleConnect);
  }

  async tryAutoConnect() {
    if (!AulaVialClient.isSupported() || this.connected) return null;
    const devices = await navigator.hid.getDevices();
    const dev = devices.find(matchesF75RawHid);
    if (!dev) return null;
    return this._openDevice(dev);
  }

  async connect() {
    if (!AulaVialClient.isSupported()) {
      throw new Error('当前浏览器不支持 WebHID，请使用桌面版 Chrome / Edge / Arc 打开。');
    }

    const devices = await navigator.hid.requestDevice({
      filters: [{ vendorId: VENDOR_ID, productId: PRODUCT_ID, usagePage: USAGE_PAGE, usage: USAGE }],
    });
    if (!devices.length) {
      throw new Error('未选择设备');
    }
    return this._openDevice(devices[0]);
  }

  async _openDevice(dev) {
    if (this.device && this.device !== dev) {
      await this.disconnect();
    }
    if (!dev.opened) {
      await dev.open();
    }
    this.device = dev;
    dev.addEventListener('inputreport', this._onInputReport);
    this.enableHotplug();

    // Active stale-packet drain: flush any leftover SH68F90 EP2 IN reply from previous tools
    await new Promise((r) => setTimeout(r, 40));
    await this._syncProtocol();

    const idResp = await this.sendRecv([0xFE, 0x00]);
    const protocol =
      idResp[0] | (idResp[1] << 8) | (idResp[2] << 16) | ((idResp[3] << 24) >>> 0);
    const uid = Array.from(idResp.slice(4, 12))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    this.info = {
      productName: dev.productName || 'AULA F75',
      protocol,
      uid,
    };
    return this.info;
  }

  async _syncProtocol() {
    for (let attempt = 0; attempt < 4; attempt++) {
      const resp = await this.sendRecv([0x01], 800, 0);
      if (resp[0] === 0x01) {
        return;
      }
      await new Promise((r) => setTimeout(r, 30));
    }
  }

  async disconnect() {
    if (this.device) {
      this.device.removeEventListener('inputreport', this._onInputReport);
      try {
        if (this.device.opened) await this.device.close();
      } catch {
        // ignore close errors
      }
      this.device = null;
      this.info = null;
    }
  }

  _handleConnect = async (ev) => {
    if (this.connected || !matchesF75RawHid(ev.device)) return;
    try {
      await new Promise((r) => setTimeout(r, 350));
      const info = await this._openDevice(ev.device);
      this.onAutoConnect?.(info);
    } catch {
      // ignore transient hotplug errors
    }
  };

  _handleDisconnect = (ev) => {
    if (ev.device === this.device) {
      this.device.removeEventListener('inputreport', this._onInputReport);
      this.device = null;
      this.info = null;
      if (this._pendingReject) {
        this._pendingReject(new Error('键盘有线连接已断开'));
        this._pendingResolve = null;
        this._pendingReject = null;
      }
      this.onDisconnect?.();
    }
  };

  _handleInputReport(ev) {
    const bytes = new Uint8Array(ev.data.buffer, ev.data.byteOffset, ev.data.byteLength);
    if (this._pendingResolve) {
      const resolve = this._pendingResolve;
      this._pendingResolve = null;
      this._pendingReject = null;
      resolve(bytes);
    }
  }

  sendRecv(payload, timeoutMs = 1500, retries = 1) {
    const task = this._queue.then(() => this._sendRecvWithRetry(payload, timeoutMs, retries));
    this._queue = task.catch(() => {});
    return task;
  }

  async _sendRecvWithRetry(payload, timeoutMs, retries) {
    let lastErr;
    for (let i = 0; i <= retries; i++) {
      try {
        return await this._sendRecvRaw(payload, timeoutMs);
      } catch (err) {
        lastErr = err;
        if (!this.connected || i === retries) throw err;
        await new Promise((r) => setTimeout(r, 60));
      }
    }
    throw lastErr;
  }

  async _sendRecvRaw(payload, timeoutMs) {
    if (!this.connected) {
      throw new Error('键盘未连接');
    }
    const packet = new Uint8Array(PACKET_SIZE);
    for (let i = 0; i < Math.min(payload.length, PACKET_SIZE); i++) {
      packet[i] = payload[i] & 0xFF;
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this._pendingReject) {
          this._pendingResolve = null;
          this._pendingReject = null;
          reject(new Error('键盘响应超时，请确认开关处于中间有线档并重新插拔 USB-C'));
        }
      }, timeoutMs);

      this._pendingResolve = (data) => {
        clearTimeout(timer);
        resolve(data);
      };
      this._pendingReject = (err) => {
        clearTimeout(timer);
        reject(err);
      };

      this.device.sendReport(0, packet).catch((err) => {
        clearTimeout(timer);
        this._pendingResolve = null;
        this._pendingReject = null;
        reject(err);
      });
    });
  }

  // Read full 4-layer keymap using VIA_ID_DYNAMIC_KEYMAP_GET_BUFFER (0x12)
  async readKeymap() {
    const totalBytes = LAYER_COUNT * MATRIX_ROWS * MATRIX_COLS * 2;
    const raw = new Uint8Array(totalBytes);
    let offset = 0;
    while (offset < totalBytes) {
      const chunk = Math.min(28, totalBytes - offset);
      const resp = await this.sendRecv([0x12, (offset >> 8) & 0xFF, offset & 0xFF, chunk]);
      raw.set(resp.slice(4, 4 + chunk), offset);
      offset += chunk;
    }

    const layers = [];
    let p = 0;
    for (let l = 0; l < LAYER_COUNT; l++) {
      const rows = [];
      for (let r = 0; r < MATRIX_ROWS; r++) {
        const cols = [];
        for (let c = 0; c < MATRIX_COLS; c++) {
          cols.push((raw[p] << 8) | raw[p + 1]);
          p += 2;
        }
        rows.push(cols);
      }
      layers.push(rows);
    }
    return layers;
  }

  async setKeycode(layer, row, col, keycode) {
    const resp = await this.sendRecv([
      0x05,
      layer,
      row,
      col,
      (keycode >> 8) & 0xFF,
      keycode & 0xFF,
    ]);
    if (resp[0] !== 0x05) {
      throw new Error(`写入键位 (${layer}, ${row}, ${col}) 失败`);
    }
  }

  async resetKeymap() {
    await this.sendRecv([0x06]);
  }

  async readEncoders() {
    const encoders = [];
    for (let l = 0; l < LAYER_COUNT; l++) {
      const resp = await this.sendRecv([0xFE, 0x03, l, 0]);
      encoders.push({
        ccw: (resp[0] << 8) | resp[1],
        cw: (resp[2] << 8) | resp[3],
      });
    }
    return encoders;
  }

  async setEncoder(layer, dir, keycode) {
    const dirByte = dir === 'cw' ? 1 : 0;
    await this.sendRecv([
      0xFE,
      0x04,
      layer,
      0,
      dirByte,
      (keycode >> 8) & 0xFF,
      keycode & 0xFF,
    ]);
  }

  async readLighting() {
    const resp = await this.sendRecv([0x08, 0x41]);
    const modeId = resp[2] | (resp[3] << 8);
    const speedByte = resp[4];
    const hue = resp[5];
    const sat = resp[6];
    const valByte = resp[7];
    return {
      modeId,
      speedLevel: Math.min(4, Math.round((speedByte * 4) / 255)),
      hue,
      sat,
      brightnessLevel: Math.min(9, Math.round((valByte * 9) / 255)),
    };
  }

  async setLighting({ modeId, speedLevel, hue, sat, brightnessLevel }) {
    const speedByte = Math.min(255, Math.round((speedLevel * 255) / 4));
    const valByte = Math.min(255, Math.round((brightnessLevel * 255) / 9));
    await this.sendRecv([
      0x07,
      0x41,
      modeId & 0xFF,
      (modeId >> 8) & 0xFF,
      speedByte,
      hue & 0xFF,
      sat & 0xFF,
      valByte,
    ]);
    await this.sendRecv([0x09, 0x41]);
  }

  async readLayoutOptions() {
    const resp = await this.sendRecv([0x02, 0x02]);
    const opts = resp[5];
    return {
      knobWake: (opts & 0x01) === 0,
      sleepIdx: (opts >> 1) & 0x03,
      indCharge: ((opts >> 3) & 0x01) === 0,
      indCaps: ((opts >> 4) & 0x01) === 0,
      indStatus: ((opts >> 5) & 0x01) === 0,
      lightsIdleIdx: (opts >> 6) & 0x03,
    };
  }

  async setLayoutOptions({ knobWake, sleepIdx, indCharge, indCaps, indStatus, lightsIdleIdx }) {
    let opts = 0;
    if (!knobWake) opts |= 0x01;
    opts |= (sleepIdx & 0x03) << 1;
    if (!indCharge) opts |= 0x08;
    if (!indCaps) opts |= 0x10;
    if (!indStatus) opts |= 0x20;
    opts |= (lightsIdleIdx & 0x03) << 6;
    await this.sendRecv([0x03, 0x02, 0, 0, 0, opts]);
  }

  async readQmkSettings() {
    const get1 = async (qsid) => {
      const r = await this.sendRecv([0xFE, 0x0A, qsid & 0xFF, (qsid >> 8) & 0xFF]);
      return r[1];
    };
    const get2 = async (qsid) => {
      const r = await this.sendRecv([0xFE, 0x0A, qsid & 0xFF, (qsid >> 8) & 0xFF]);
      return r[1] | (r[2] << 8);
    };
    return {
      tappingTerm: await get2(7),
      quickTapTerm: await get2(25),
      permissiveHold: (await get1(22)) !== 0,
      holdOnOtherKeyPress: (await get1(23)) !== 0,
      retroTapping: (await get1(24)) !== 0,
    };
  }

  async setQmkSetting(qsid, value, bytes = 1) {
    const payload = [0xFE, 0x0B, qsid & 0xFF, (qsid >> 8) & 0xFF, value & 0xFF];
    if (bytes === 2) {
      payload.push((value >> 8) & 0xFF);
    }
    const r = await this.sendRecv(payload);
    if (r[0] !== 0) {
      throw new Error(`写入 QMK 参数 ${qsid} 失败`);
    }
  }

  async readTapDances() {
    const list = [];
    for (let i = 0; i < 8; i++) {
      const r = await this.sendRecv([0xFE, 0x0D, 0x01, i]);
      list.push({
        onTap: r[1] | (r[2] << 8),
        onHold: r[3] | (r[4] << 8),
        onDoubleTap: r[5] | (r[6] << 8),
        onTapHold: r[7] | (r[8] << 8),
        tappingTerm: (r[9] | (r[10] << 8)) || 200,
      });
    }
    return list;
  }

  async setTapDance(idx, td) {
    const r = await this.sendRecv([
      0xFE,
      0x0D,
      0x02,
      idx,
      td.onTap & 0xFF, (td.onTap >> 8) & 0xFF,
      td.onHold & 0xFF, (td.onHold >> 8) & 0xFF,
      td.onDoubleTap & 0xFF, (td.onDoubleTap >> 8) & 0xFF,
      td.onTapHold & 0xFF, (td.onTapHold >> 8) & 0xFF,
      td.tappingTerm & 0xFF, (td.tappingTerm >> 8) & 0xFF,
    ]);
    if (r[0] !== 0) {
      throw new Error(`写入 Tap Dance TD${idx} 失败`);
    }
  }
}
