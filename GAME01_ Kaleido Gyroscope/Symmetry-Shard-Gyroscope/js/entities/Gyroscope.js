export class Gyroscope {
  constructor(x = 640, y = 360, config = {}) {
    this.x = x;
    this.y = y;
    this.radius = config.radius ?? 58;
    this.armCount = config.armCount ?? 4;
    this.armLength = config.armLength ?? 105;

    // Orientation & physics state
    this.angle = config.angle ?? 0;
    this.angularVelocity = config.angularVelocity ?? 0;
    this.precessionAngle = config.precessionAngle ?? 0;
    this.precessionRate = config.precessionRate ?? 0.65;
    this.angularMomentum = config.angularMomentum ?? 1.0;
    this.stability = config.stability ?? 1.0;

    // Configurable physics parameters
    this.torqueStrength = config.torqueStrength ?? 4.2;
    this.damping = config.damping ?? 2.4;
    this.maxAngularVelocity = config.maxAngularVelocity ?? 3.5;
    this.targetAngle = config.targetAngle ?? 0;
    this.alignmentTolerance = config.alignmentTolerance ?? 0.25;
  }

  getConnectionPoints() {
    const points = [];
    const step = (Math.PI * 2) / this.armCount;
    for (let i = 0; i < this.armCount; i++) {
      const a = this.angle + i * step;
      points.push({
        id: `gyro-pt-${i}`,
        index: i,
        angle: a,
        x: this.x + Math.cos(a) * this.armLength,
        y: this.y + Math.sin(a) * this.armLength
      });
    }
    return points;
  }

  render(ctx) {
    if (!ctx) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Precession outer indicator ring
    ctx.save();
    ctx.rotate(this.precessionAngle);
    ctx.strokeStyle = `rgba(78, 168, 222, ${0.25 + this.stability * 0.45})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, this.armLength + 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Main rotating structure
    ctx.rotate(this.angle);

    // Radial arms & shard connection points
    const step = (Math.PI * 2) / this.armCount;
    for (let i = 0; i < this.armCount; i++) {
      const a = i * step;
      const px = Math.cos(a) * this.armLength;
      const py = Math.sin(a) * this.armLength;

      ctx.strokeStyle = "rgba(212, 175, 55, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * this.radius * 0.5, Math.sin(a) * this.radius * 0.5);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Connection point socket
      ctx.fillStyle = "#0e1326";
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Central gyroscope ring
    ctx.strokeStyle = "rgba(110, 231, 183, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Orientation pointer (top axis)
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.moveTo(0, -this.radius - 10);
    ctx.lineTo(7, -this.radius + 4);
    ctx.lineTo(-7, -this.radius + 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
