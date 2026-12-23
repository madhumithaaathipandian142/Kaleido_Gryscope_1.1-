import { GameState } from "./GameState.js";
import { AssetLoader } from "./AssetLoader.js";
import { InputManager } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";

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

    // 1. Dark atmospheric background
    ctx.fillStyle = "#0e1222";
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle radial symmetry guidelines
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.12)";
    ctx.lineWidth = 1;
    const spokes = 12;
    for (let i = 0; i < spokes; i++) {
      const angle = (i * Math.PI) / (spokes / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * 320, Math.sin(angle) * 320);
      ctx.stroke();
    }

    // 3. Simple geometric circular design
    ctx.strokeStyle = "rgba(120, 190, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 240, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, 170, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Small central gyroscope placeholder
    ctx.rotate(this._placeholderAngle);
    ctx.strokeStyle = "rgba(110, 231, 183, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.lineTo(44, 0);
    ctx.moveTo(0, -44);
    ctx.lineTo(0, 44);
    ctx.stroke();
    ctx.restore();

    // 5. Centered game title
    ctx.fillStyle = "#f4f1ea";
    ctx.font = "600 42px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SYMMETRY-SHARD GYROSCOPE", cx, cy - 110);
  }
}
