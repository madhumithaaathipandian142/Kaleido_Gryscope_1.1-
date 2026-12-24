const DEFAULTS = Object.freeze({
  enabled: true,
  direction: "alternating",
  strength: 0.16,
  duration: 1.2,
  cooldown: 3,
  initialDelay: 2,
  interval: 6
});

function nonNegative(value, fallback) {
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export class JoltSystem {
  constructor(config = {}) {
    this.enabled = config.enabled ?? DEFAULTS.enabled;
    this.directionMode = config.direction ?? DEFAULTS.direction;
    if (this.directionMode !== "alternating" && this.directionMode !== -1 && this.directionMode !== 1) {
      this.directionMode = DEFAULTS.direction;
    }

    this.strength = nonNegative(config.strength, DEFAULTS.strength);
    this.duration = nonNegative(config.duration, DEFAULTS.duration) || DEFAULTS.duration;
    this.cooldownDuration = nonNegative(config.cooldown, DEFAULTS.cooldown);
    this.interval = nonNegative(config.interval, DEFAULTS.interval) || DEFAULTS.interval;
    this._initialDelay = nonNegative(config.initialDelay, DEFAULTS.initialDelay);
    this._nextAutomaticJolt = this._initialDelay;
    this._cooldownRemaining = 0;
    this._activeJolt = null;
    this._nextDirection = this.directionMode === -1 ? -1 : 1;
  }

  get isActive() {
    return this._activeJolt !== null;
  }

  get cooldownRemaining() {
    return this._cooldownRemaining;
  }

  get timeUntilNextJolt() {
    if (!this.enabled) return null;
    if (!this._activeJolt) return Math.max(this._nextAutomaticJolt, this._cooldownRemaining);

    const activeRemaining = Math.max(0, this._activeJolt.duration - this._activeJolt.elapsed);
    const cooldownAfterActive = Math.max(0, this._cooldownRemaining - activeRemaining);
    return activeRemaining + Math.max(this._nextAutomaticJolt, cooldownAfterActive);
  }

  trigger(options = {}) {
    if (!this.enabled || this.isActive || this._cooldownRemaining > 0) return false;

    const requestedDirection = options.direction;
    const direction = requestedDirection === -1 || requestedDirection === 1
      ? requestedDirection
      : this._nextDirection;
    const strength = nonNegative(options.strength, this.strength);
    const duration = nonNegative(options.duration, this.duration) || this.duration;

    this._activeJolt = { direction, strength, duration, elapsed: 0 };
    this._cooldownRemaining = this.cooldownDuration;
    this._nextAutomaticJolt = this.interval;
    if (this.directionMode === "alternating") this._nextDirection = -direction;
    return true;
  }

  reset() {
    this._activeJolt = null;
    this._cooldownRemaining = 0;
    this._nextAutomaticJolt = this._initialDelay;
    this._nextDirection = this.directionMode === -1 ? -1 : 1;
  }

  update(deltaTime) {
    if (!this.enabled) {
      this._activeJolt = null;
      return 0;
    }
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) return this.getTiltOffset();

    this._cooldownRemaining = Math.max(0, this._cooldownRemaining - deltaTime);

    if (this._activeJolt) {
      this._activeJolt.elapsed += deltaTime;
      if (this._activeJolt.elapsed >= this._activeJolt.duration) {
        this._activeJolt = null;
      }
    }

    if (!this._activeJolt) {
      const remainingDelay = this._nextAutomaticJolt - deltaTime;
      this._nextAutomaticJolt = remainingDelay <= 1e-9 ? 0 : remainingDelay;
      if (this._nextAutomaticJolt === 0 && this._cooldownRemaining === 0) {
        this.trigger();
      }
    }

    return this.getTiltOffset();
  }

  getTiltOffset() {
    if (!this._activeJolt) return 0;
    const progress = Math.max(0, Math.min(1, this._activeJolt.elapsed / this._activeJolt.duration));
    const envelope = Math.sin(Math.PI * progress);
    return this._activeJolt.direction * this._activeJolt.strength * envelope;
  }
}
