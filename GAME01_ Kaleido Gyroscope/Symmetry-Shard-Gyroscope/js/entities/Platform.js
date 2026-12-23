export class Platform {
  constructor(id, x, y, width, config = {}) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.thickness = config.thickness ?? 12;
    this.angle = config.angle ?? 0;
    this.targetAngle = this.angle;
    this.maxTilt = config.maxTilt ?? Math.PI / 6;
    this.tiltSpeed = config.tiltSpeed ?? 4;
    this.friction = config.friction ?? 2.8;
    this.nodeIds = new Set(config.nodeIds ?? []);
    this.active = config.active ?? true;
  }

  setTargetAngle(angle) {
    const safeAngle = Number.isFinite(angle) ? angle : 0;
    this.targetAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, safeAngle));
  }

  update(deltaTime) {
    if (!this.active || deltaTime <= 0) return;
    const blend = 1 - Math.exp(-this.tiltSpeed * deltaTime);
    this.angle += (this.targetAngle - this.angle) * blend;
  }

  getPointAt(distanceAlong = 0, heightAbove = 0) {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    return {
      x: this.x + distanceAlong * cos - heightAbove * sin,
      y: this.y + distanceAlong * sin + heightAbove * cos
    };
  }

  render(ctx) {
    if (!ctx || !this.active) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(78, 168, 222, 0.35)";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "rgba(78, 168, 222, 0.72)";
    ctx.lineWidth = this.thickness;
    ctx.beginPath();
    ctx.moveTo(-this.width / 2, 0);
    ctx.lineTo(this.width / 2, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(212, 175, 55, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-this.width / 2, -this.thickness / 2);
    ctx.lineTo(this.width / 2, -this.thickness / 2);
    ctx.stroke();
    ctx.restore();
  }
}
