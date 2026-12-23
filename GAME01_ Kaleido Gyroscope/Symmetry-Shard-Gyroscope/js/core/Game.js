import { GameState } from "./GameState.js";
import { AssetLoader } from "./AssetLoader.js";
import { InputManager } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";
import { RoseWindowRenderer } from "./RoseWindowRenderer.js";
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
    this.input = new InputManager(canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.audio = new AudioManager();
    this.roseWindow = new RoseWindowRenderer(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.menu = new Menu(this.state);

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
    this.input.init();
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
    this.input.destroy();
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
    this.roseWindow.update(deltaTime);

    // Prevent gameplay updates while paused or outside active gameplay
    if (!this.state.isGameplayActive()) {
      this.input.endFrame();
      return;
    }

    const rot = this.input.getRotationInput();
    const speed = rot !== 0 ? rot * 1.4 : 0.45;
    this._placeholderAngle = (this._placeholderAngle + deltaTime * speed) % (Math.PI * 2);
    this.input.endFrame();
  }

  render(ctx) {
    if (!ctx) return;

    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const cx = w / 2;
    const cy = h / 2;

    // 1 & 2. Cached stained-glass rose window environment + animated glow
    this.roseWindow.render(ctx);

    // 3. Central decorative gyroscope with crystal shards
    ctx.save();
    ctx.translate(cx, cy);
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

    // 4. Development state debug indicator
    ctx.fillStyle = "rgba(212, 175, 55, 0.75)";
    ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`STATE: ${this.state.current}`, 16, 14);
  }
}
