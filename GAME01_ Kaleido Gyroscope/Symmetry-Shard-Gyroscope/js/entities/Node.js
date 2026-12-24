export const CHARGE_TYPES = Object.freeze({
  SOLAR: "SOLAR",
  LUNAR: "LUNAR",
  AETHER: "AETHER"
});

const CHARGE_STYLES = {
  [CHARGE_TYPES.SOLAR]: {
    fill: "rgba(212, 175, 55, 0.78)",
    stroke: "#ffe082",
    glow: "rgba(212, 175, 55, 0.6)"
  },
  [CHARGE_TYPES.LUNAR]: {
    fill: "rgba(78, 168, 222, 0.78)",
    stroke: "#a8e0ff",
    glow: "rgba(78, 168, 222, 0.6)"
  },
  [CHARGE_TYPES.AETHER]: {
    fill: "rgba(157, 78, 221, 0.78)",
    stroke: "#e0aaff",
    glow: "rgba(157, 78, 221, 0.6)"
  }
};

export class Node {
  constructor(id, x, y, config = {}) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = config.radius ?? 18;
    this.chargeType = CHARGE_TYPES[config.chargeType] ? config.chargeType : CHARGE_TYPES.SOLAR;
    this.chargeIntensity = config.chargeIntensity ?? 1.0;
    this.connectedRail = config.connectedRail ?? null;
    this.active = config.active ?? true;
    this.selected = false;
    this.isDragging = false;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  setSelected(selected) {
    this.selected = Boolean(selected);
  }

  setRail(railId) {
    this.connectedRail = railId ?? null;
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }

  getBounds() {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius,
      width: this.radius * 2,
      height: this.radius * 2,
      radius: this.radius
    };
  }

  render(ctx, highlighted = false) {
    if (!ctx) return;
    const style = CHARGE_STYLES[this.chargeType] || CHARGE_STYLES[CHARGE_TYPES.SOLAR];
    const r = this.radius;

    ctx.save();
    ctx.translate(this.x, this.y);

    if (highlighted) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(82, 183, 136, 0.16)";
      ctx.fill();
      ctx.strokeStyle = "rgba(130, 230, 177, 0.95)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (this.active || this.selected) {
      ctx.shadowColor = style.glow;
      ctx.shadowBlur = this.selected ? 20 : 12;
    }

    ctx.beginPath();
    if (this.chargeType === CHARGE_TYPES.SOLAR) {
      // 4-point diamond crystal
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
    } else if (this.chargeType === CHARGE_TYPES.LUNAR) {
      // 6-sided hexagonal crystal
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * r * 0.92;
        const py = Math.sin(a) * r * 0.92;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      // 4-point star crystal (AETHER)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    ctx.fillStyle = this.active ? style.fill : "rgba(100, 110, 130, 0.45)";
    ctx.fill();
    ctx.lineWidth = this.selected ? 2.5 : 1.5;
    ctx.strokeStyle = this.selected ? "#ffffff" : style.stroke;
    ctx.stroke();

    if (this.selected) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
