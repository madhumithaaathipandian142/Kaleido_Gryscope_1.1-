import { GameState, STATES } from "./GameState.js";
import { AssetLoader } from "./AssetLoader.js";
import { InputManager, TOUCH_ROTATION_CONTROLS } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";
import { RoseWindowRenderer } from "./RoseWindowRenderer.js";
import { Gyroscope } from "../entities/Gyroscope.js";
import { Node, CHARGE_TYPES } from "../entities/Node.js";
import { Rail } from "../entities/Rail.js";
import { Platform } from "../entities/Platform.js";
import { GyroscopeSystem } from "../systems/GyroscopeSystem.js";
import { PhysicsSystem } from "../systems/PhysicsSystem.js";
import { JoltSystem } from "../systems/JoltSystem.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { SymmetrySystem } from "../systems/SymmetrySystem.js";
import { Menu } from "../ui/Menu.js";
import { LevelManager } from "../levels/LevelManager.js";
import { HUD } from "../ui/HUD.js";

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;
const MAX_DELTA_TIME = 0.1;

export class Game {
  constructor(canvas, config = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.state = new GameState();
    this.assets = new AssetLoader();
    this.input = new InputManager(canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.audio = new AudioManager();
    this.roseWindow = new RoseWindowRenderer(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.gyroscope = new Gyroscope(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2);
    this.gyroscopeSystem = new GyroscopeSystem();
    this.physicsSystem = new PhysicsSystem();
    this.joltSystem = new JoltSystem(config.jolts);
    this.collisionSystem = new CollisionSystem();
    this.symmetrySystem = new SymmetrySystem();
    this.levelManager = new LevelManager();
    this.hud = new HUD();
    this._warningMessage = "";
    this._warningTimer = 0;
    this._dragOrigin = null;
    this.rails = [];
    this.platforms = [];
    this.nodes = [];
    this._draggedNode = null;
    this.menu = new Menu(this.state, {
      onStartLevel: (levelId) => this.startLevel(levelId),
      getNextLevelId: () => this.levelManager.getNextLevelId(),
      getLevelOptions: () => this.levelManager.getLevelOptions(),
      getCurrentLevelId: () => this.levelManager.currentLevel?.id,
      getCompletionMessage: () => `${this.levelManager.currentLevel?.name} complete. The shards are aligned.`,
      onResume: () => this.state.transitionTo(STATES.PLAYING),
      onRestartLevel: () => this.startLevel(this.levelManager.currentLevel?.id ?? 1),
      onMainMenu: () => this.state.transitionTo(STATES.MAIN_MENU),
      getFailureMessage: () => this._failureMessage || "A shard was lost. Retry this level to restore the constellation."
    });
    this._unsubscribeJoltState = this.state.onChange((nextState) => {
      if (nextState !== STATES.PLAYING && nextState !== STATES.PAUSED) {
        this.joltSystem.reset();
      }
    });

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
    this._bindNodeInput();
    this.menu.init();
    this.handleResize();
    window.addEventListener("resize", this._boundResize);
    this.start();
  }

  _bindNodeInput() {
    this.input.onAction("restart", () => {
      if (this.state.isGameplayActive()) this.joltSystem.reset();
    });

    this.input.onAction("pointerDown", ({ x, y }) => {
      if (!this.state.isGameplayActive()) return;
      if (TOUCH_ROTATION_CONTROLS.some((control) => x >= control.x && x <= control.x + control.width && y >= control.y && y <= control.y + control.height)) return;
      this._draggedNode = null;
      for (let i = this.nodes.length - 1; i >= 0; i--) {
        const node = this.nodes[i];
        if (node.containsPoint(x, y)) {
          node.setSelected(true);
          node.isDragging = true;
          this._draggedNode = node;
          this._dragOrigin = { x: node.x, y: node.y, railId: node.connectedRail };
        } else {
          node.setSelected(false);
        }
      }
    });

    this.input.onAction("pointerDrag", ({ x, y }) => {
      if (!this.state.isGameplayActive() || !this._draggedNode) return;
      this._draggedNode.setPosition(x, y);
    });

    this.input.onAction("pointerUp", () => {
      if (this._draggedNode) {
        const node = this._draggedNode;
        for (const platform of this.platforms) {
          platform.nodeIds.delete(node.id);
        }
        node.platformVelocity = 0;
        for (const r of this.rails) {
          r.removeNode(node.id);
        }
        const hit = this.collisionSystem.findNearestTouchingRail(node, this.rails);
        if (hit) {
          const check = this.symmetrySystem.canPlaceNodeOnRail(node, hit.rail, this.nodes);
          if (check.valid) {
            node.setPosition(hit.point.x, hit.point.y);
            node.setRail(hit.rail.id);
            hit.rail.assignNode(node.id);
            const platform = this.platforms.find((candidate) => candidate.id === hit.rail.id.replace("rail-", "platform-"));
            if (platform) {
              const dx = node.x - platform.x;
              const dy = node.y - platform.y;
              node.platformTravel = dx * Math.cos(platform.angle) + dy * Math.sin(platform.angle);
              platform.nodeIds.add(node.id);
            }
          } else {
            this._triggerWarning(check.reason);
            if (this._dragOrigin) {
              node.setPosition(this._dragOrigin.x, this._dragOrigin.y);
              node.setRail(this._dragOrigin.railId);
              if (this._dragOrigin.railId) {
                const prevRail = this.rails.find((r) => r.id === this._dragOrigin.railId);
                prevRail?.assignNode(node.id);
                const platform = this.platforms.find((candidate) => candidate.id === this._dragOrigin.railId.replace("rail-", "platform-"));
                platform?.nodeIds.add(node.id);
              }
            }
          }
        } else {
          node.setRail(null);
          this._failureMessage = `${node.chargeType} shard lost. Retry the level to restore it.`;
          this.state.transitionTo(STATES.GAME_OVER);
        }
        node.isDragging = false;
        this._draggedNode = null;
        this._dragOrigin = null;
      }
    });
  }

  startLevel(levelId) {
    const level = this.levelManager.load(levelId);
    if (!level) return false;
    this.roseWindow.setLevel(level.id);

    this.rails = level.config.rails.map(([id, x1, y1, x2, y2]) => new Rail(id, x1, y1, x2, y2));
    this.platforms = level.config.platforms.map(([id, x, y, width, railId]) => {
      const nodeIds = level.config.nodes.filter((entry) => entry[4] === railId).map((entry) => entry[0]);
      return new Platform(id, x, y, width, { nodeIds });
    });
    this.nodes = level.config.nodes.map(([id, x, y, chargeType, railId]) => {
      const node = new Node(id, x, y, { chargeType, connectedRail: railId });
      node.platformTravel = 0;
      const platform = this.platforms.find((candidate) => candidate.nodeIds.has(id));
      if (platform) {
        const point = platform.getPointAt(0, platform.thickness / 2 + node.radius);
        node.setPosition(point.x, point.y);
      }
      return node;
    });
    for (const node of this.nodes) {
      this.rails.find((rail) => rail.id === node.connectedRail)?.assignNode(node.id);
    }

    this.gyroscope.angle = 0;
    this.gyroscope.angularVelocity = 0;
    this.gyroscope.targetAngle = level.targetAngle;
    this.gyroscope.stability = 0;
    this.levelManager.resetProgress();
    this.joltSystem.reset();
    this._warningMessage = "";
    this._warningTimer = 0;
    this._failureMessage = "";
    this._draggedNode = null;
    this._dragOrigin = null;

    if (this.state.is(STATES.LEVEL_COMPLETE) || this.state.is(STATES.GAME_OVER) || this.state.is(STATES.PAUSED)) {
      this.state.transitionTo(STATES.LOADING);
    } else if (this.state.is(STATES.MAIN_MENU) || this.state.is(STATES.LEVEL_SELECT)) {
      this.state.transitionTo(STATES.LOADING);
    } else if (!this.state.is(STATES.LOADING)) {
      return false;
    }
    this.state.transitionTo(STATES.PLAYING);
    return true;
  }

  _triggerWarning(message) {
    this._warningMessage = message;
    this._warningTimer = 2.2;
  }

  _getObjectiveState() {
    const placement = this.levelManager.currentLevel?.requiredPlacement;
    if (!placement) return null;
    const node = this.nodes.find((candidate) => candidate.id === placement.nodeId) ?? null;
    const rail = this.rails.find((candidate) => candidate.id === placement.railId) ?? null;
    return {
      node,
      rail,
      isPlaced: Boolean(node && rail && node.connectedRail === rail.id && !node.isDragging)
    };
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
    this._unsubscribeJoltState?.();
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

    if (this._warningTimer > 0) {
      this._warningTimer = Math.max(0, this._warningTimer - deltaTime);
    }

    const rot = this.input.getRotationInput();
    this.gyroscopeSystem.update(this.gyroscope, rot, deltaTime);
    const joltOffset = this.joltSystem.update(deltaTime);
    this.physicsSystem.update(this.platforms, this.nodes, deltaTime, this.gyroscope.angle, joltOffset);
    if (this.levelManager.update(this.gyroscope, this.nodes, deltaTime)) {
      this.levelManager.recordCompletion(this.gyroscope);
      this.state.transitionTo(STATES.LEVEL_COMPLETE);
    }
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

    // 3. Rails, Central Symmetry-Shard Gyroscope & Nodes
    const objectiveState = this._getObjectiveState();
    for (const platform of this.platforms) {
      platform.render(ctx);
    }
    for (const rail of this.rails) {
      rail.render(ctx, false, this.state.is(STATES.PLAYING) && !objectiveState?.isPlaced && rail === objectiveState?.rail);
    }
    this.gyroscope.render(ctx);
    for (const node of this.nodes) {
      node.render(ctx, this.state.is(STATES.PLAYING) && !objectiveState?.isPlaced && node === objectiveState?.node);
    }
    if (this.state.is(STATES.PLAYING)) {
      this.hud.render(ctx, this.levelManager, this.gyroscope, objectiveState, this.joltSystem);
      this._renderTouchControls(ctx);
    }

    // 4. Development state debug indicator & charge warning feedback
    ctx.fillStyle = "rgba(212, 175, 55, 0.75)";
    ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`STATE: ${this.state.current}`, 16, 14);

    if (this._warningTimer > 0 && this._warningMessage) {
      ctx.save();
      ctx.fillStyle = "rgba(230, 57, 70, 0.9)";
      ctx.font = "600 16px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this._warningMessage, cx, 36);
      ctx.restore();
    }
  }

  _renderTouchControls(ctx) {
    const pointer = this.input.pointer;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const control of TOUCH_ROTATION_CONTROLS) {
      const pressed = pointer.isDown && pointer.x >= control.x && pointer.x <= control.x + control.width && pointer.y >= control.y && pointer.y <= control.y + control.height;
      ctx.fillStyle = pressed ? "rgba(78, 168, 222, 0.42)" : "rgba(7, 9, 19, 0.78)";
      ctx.strokeStyle = pressed ? "#4ea8de" : "rgba(212, 175, 55, 0.68)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(control.x, control.y, control.width, 70, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f5f1e6";
      ctx.font = "600 24px 'Segoe UI', Tahoma, sans-serif";
      ctx.fillText(control.label, control.x + control.width / 2, control.y + 22);
      ctx.fillStyle = "#b8c0d9";
      ctx.font = "9px 'Segoe UI', Tahoma, sans-serif";
      ctx.fillText(control.hint, control.x + control.width / 2, control.y + 51);
    }
    ctx.restore();
  }
}
