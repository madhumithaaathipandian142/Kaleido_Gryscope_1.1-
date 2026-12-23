import { GameState } from "./GameState.js";
import { AssetLoader } from "./AssetLoader.js";
import { InputManager } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.state = new GameState();
    this.assets = new AssetLoader();
    this.input = new InputManager(canvas);
    this.audio = new AudioManager();
  }

  init() {
    if (!this.ctx) return;

    this.ctx.fillStyle = "#111528";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(24, 24, this.canvas.width - 48, this.canvas.height - 48);

    this.ctx.fillStyle = "#f4f1ea";
    this.ctx.font = "600 48px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("Symmetry-Shard Gyroscope", this.canvas.width / 2, this.canvas.height / 2);
  }
}
