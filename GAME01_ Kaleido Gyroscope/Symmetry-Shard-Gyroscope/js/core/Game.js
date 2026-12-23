import { GameState } from "./GameState.js";
import { AssetLoader } from "./AssetLoader.js";
import { InputManager } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";
import { Menu } from "../ui/Menu.js";

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;
const MAX_DELTA_TIME = 0.1;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.state = new GameState();
    this.assets = new AssetLoader();
    this.input = new InputManager(canvas);
    this.audio = new AudioManager();
    this.menu = new Menu();

    this.logicalWidth = LOGICAL_WIDTH;
    this.logicalHeight = LOGICAL_HEIGHT;
    this.dpr = 1;

    this._rafId = null;
    this._running = false;
    this._lastTimestamp = 0;
    this._placeholderAngle = 0;

    this._boundLoop = this._loop.bind(this);
    this._boundResize = this.handleResize.bind(this);
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.menu.init();
    this.handleResize();
    window.addEventListener("resize", this._boundResize);
    this.start();
  }

  handleResize() {
    if (!this.canvas || !this.ctx) return;

    const parent = this.canvas.parentElement;
    const availW = parent ? parent.clientWidth - 24 : window.innerWidth;
    const availH = parent ? parent.clientHeight - 24 : window.innerHeight;

    const targetAspect = this.logicalWidth / this.logicalHeight;
    let displayW = Math.max(320, availW);
    let displayH = displayW / targetAspect;

    if (displayH > availH) {
      displayH = Math.max(180, availH);
      displayW = displayH * targetAspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${Math.floor(displayW)}px`;
    this.canvas.style.height = `${Math.floor(displayH)}px`;
    this.canvas.width = Math.floor(this.logicalWidth * this.dpr);
    this.canvas.height = Math.floor(this.logicalHeight * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._boundLoop);
  }

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._boundResize);
  }

  _loop(timestamp) {
    if (!this._running) return;

    const rawDelta = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;
    const deltaTime = Math.min(Math.max(rawDelta, 0), MAX_DELTA_TIME);

    this.update(deltaTime);
    this.render(this.ctx);

    this._rafId = requestAnimationFrame(this._boundLoop);
  }

  update(deltaTime) {
    this._placeholderAngle = (this._placeholderAngle + deltaTime * 0.45) % (Math.PI * 2);
  }

  render(ctx) {
    if (!ctx) return;

    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const cx = w / 2;
    const cy = h / 2;

    // 1. Deep luxury navy/obsidian radial background
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 680);
    bgGrad.addColorStop(0, "#171f3d");
    bgGrad.addColorStop(0.55, "#0d1226");
    bgGrad.addColorStop(1, "#070913");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Stained-glass rose window radial geometry
    ctx.save();
    ctx.translate(cx, cy);

    const jewelTones = [
      "rgba(78, 168, 222, 0.14)",
      "rgba(82, 183, 136, 0.12)",
      "rgba(157, 78, 221, 0.13)",
      "rgba(212, 175, 55, 0.12)"
    ];
    const spokes = 12;
    const step = (Math.PI * 2) / spokes;

    for (let i = 0; i < spokes; i++) {
      const a0 = i * step;
      const a1 = a0 + step;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 290, a0, a1);
      ctx.closePath();
      ctx.fillStyle = jewelTones[i % jewelTones.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    // Concentric rose-window rings
    const rings = [290, 230, 165, 105];
    for (let i = 0; i < rings.length; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(212, 175, 55, 0.42)" : "rgba(78, 168, 222, 0.35)";
      ctx.lineWidth = i === 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, rings[i], 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Central decorative gyroscope with crystal shards
    ctx.rotate(this._placeholderAngle);
    ctx.strokeStyle = "rgba(110, 231, 183, 0.78)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(10, -44);
      ctx.lineTo(0, -28);
      ctx.lineTo(-10, -44);
      ctx.closePath();
      ctx.fillStyle = "rgba(78, 168, 222, 0.55)";
      ctx.fill();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.85)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
