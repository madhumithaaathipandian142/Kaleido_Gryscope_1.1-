export const TOUCH_ROTATION_CONTROLS = Object.freeze([
  Object.freeze({ x: 1020, y: 628, width: 90, height: 76, direction: -1, label: "◀", hint: "ROTATE LEFT" }),
  Object.freeze({ x: 1120, y: 628, width: 90, height: 76, direction: 1, label: "▶", hint: "ROTATE RIGHT" })
]);

export class InputManager {
  constructor(canvas, logicalWidth = 1280, logicalHeight = 720) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keys = new Set();
    this.justPressed = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      isDown: false,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      justPressed: false,
      justReleased: false
    };

    this._initialized = false;
    this._actionListeners = new Map();

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
  }

  init() {
    if (this._initialized) return;
    this._initialized = true;

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);

    if (this.canvas) {
      this.canvas.addEventListener("pointerdown", this._onPointerDown);
      window.addEventListener("pointermove", this._onPointerMove);
      window.addEventListener("pointerup", this._onPointerUp);
    }
  }

  destroy() {
    if (!this._initialized) return;
    this._initialized = false;

    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);

    if (this.canvas) {
      this.canvas.removeEventListener("pointerdown", this._onPointerDown);
      window.removeEventListener("pointermove", this._onPointerMove);
      window.removeEventListener("pointerup", this._onPointerUp);
    }
  }

  onAction(action, callback) {
    if (!this._actionListeners.has(action)) {
      this._actionListeners.set(action, new Set());
    }
    this._actionListeners.get(action).add(callback);
    return () => this._actionListeners.get(action)?.delete(callback);
  }

  _emitAction(action, payload) {
    const listeners = this._actionListeners.get(action);
    if (!listeners) return;
    for (const cb of listeners) {
      cb(payload);
    }
  }

  _toLogicalCoords(clientX, clientY) {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
      y: ((clientY - rect.top) / rect.height) * this.logicalHeight
    };
  }

  _handleKeyDown(event) {
    const code = event.code;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
      event.preventDefault();
    }

    if (!this.keys.has(code)) {
      this.justPressed.add(code);
      if (code === "Space") this._emitAction("confirm");
      if (code === "Escape") this._emitAction("pause");
      if (code === "KeyR") this._emitAction("restart");
    }
    this.keys.add(code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  _handlePointerDown(event) {
    const pos = this._toLogicalCoords(event.clientX, event.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.isDown = true;
    this.pointer.isDragging = false;
    this.pointer.dragStartX = pos.x;
    this.pointer.dragStartY = pos.y;
    this.pointer.justPressed = true;
    this._emitAction("pointerDown", { ...pos, button: event.button });
  }

  _handlePointerMove(event) {
    const pos = this._toLogicalCoords(event.clientX, event.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;

    if (this.pointer.isDown) {
      const dx = pos.x - this.pointer.dragStartX;
      const dy = pos.y - this.pointer.dragStartY;
      if (!this.pointer.isDragging && Math.hypot(dx, dy) > 4) {
        this.pointer.isDragging = true;
      }
      if (this.pointer.isDragging) {
        this._emitAction("pointerDrag", { ...pos, dx, dy });
      }
    }
  }

  _handlePointerUp(event) {
    if (!this.pointer.isDown) return;
    const pos = this._toLogicalCoords(event.clientX, event.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.isDown = false;
    this.pointer.justReleased = true;
    this._emitAction("pointerUp", { ...pos, wasDragging: this.pointer.isDragging });
    this.pointer.isDragging = false;
  }

  _handleBlur() {
    this.keys.clear();
    this.justPressed.clear();
    this.pointer.isDown = false;
    this.pointer.isDragging = false;
  }

  isKeyDown(code) {
    return this.keys.has(code);
  }

  /**
   * Returns -1 (counter-clockwise), 0, or +1 (clockwise) for gyroscope rotation.
   */
  getRotationInput() {
    let dir = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft") || this.keys.has("KeyQ")) dir -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight") || this.keys.has("KeyE")) dir += 1;
    if (this.pointer.isDown) {
      for (const control of TOUCH_ROTATION_CONTROLS) {
        if (this.pointer.x >= control.x && this.pointer.x <= control.x + control.width && this.pointer.y >= control.y && this.pointer.y <= control.y + control.height) {
          dir += control.direction;
        }
      }
    }
    return Math.max(-1, Math.min(1, dir));
  }

  /**
   * Returns normalized { x, y } directional input from WASD / Arrow keys.
   */
  getDirectionalInput() {
    let x = 0;
    let y = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    return { x, y };
  }

  endFrame() {
    this.justPressed.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }
}
