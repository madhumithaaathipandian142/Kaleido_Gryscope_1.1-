const LEVEL_THEMES = {
  1: {
    spokes: 12,
    outerRadius: 310,
    intensity: 0.85,
    palette: [
      "rgba(78, 168, 222, 0.14)",
      "rgba(82, 183, 136, 0.12)",
      "rgba(157, 78, 221, 0.12)",
      "rgba(212, 175, 55, 0.11)"
    ]
  },
  2: {
    spokes: 24,
    outerRadius: 330,
    intensity: 1.15,
    palette: [
      "rgba(78, 168, 222, 0.2)",
      "rgba(157, 78, 221, 0.18)",
      "rgba(230, 57, 70, 0.15)",
      "rgba(212, 175, 55, 0.16)",
      "rgba(82, 183, 136, 0.16)"
    ]
  }
};

export class RoseWindowRenderer {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.level = 1;
    this._pulseTime = 0;
    this._cacheCanvas = document.createElement("canvas");
    this._cacheCanvas.width = width;
    this._cacheCanvas.height = height;
    this._cacheCtx = this._cacheCanvas.getContext("2d");
    this._rebuildCache();
  }

  setLevel(level) {
    const next = LEVEL_THEMES[level] ? level : 1;
    if (this.level !== next) {
      this.level = next;
      this._rebuildCache();
    }
  }

  update(deltaTime) {
    this._pulseTime = (this._pulseTime + deltaTime * 0.8) % (Math.PI * 2);
  }

  _rebuildCache() {
    const ctx = this._cacheCtx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const theme = LEVEL_THEMES[this.level];

    ctx.clearRect(0, 0, w, h);

    // Dark atmospheric radial backdrop
    const bgGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 700);
    bgGrad.addColorStop(0, "#141c38");
    bgGrad.addColorStop(0.55, "#0c1124");
    bgGrad.addColorStop(1, "#060811");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);

    const spokes = theme.spokes;
    const step = (Math.PI * 2) / spokes;
    const outerR = theme.outerRadius;

    // Outer stained-glass segments
    for (let i = 0; i < spokes; i++) {
      const a0 = i * step;
      const a1 = a0 + step;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, a0, a1);
      ctx.closePath();
      ctx.fillStyle = theme.palette[i % theme.palette.length];
      ctx.fill();

      ctx.strokeStyle = `rgba(212, 175, 55, ${0.18 * theme.intensity})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Layered crystal petal shapes
    const petalRadius = outerR * 0.72;
    for (let i = 0; i < spokes; i++) {
      ctx.save();
      ctx.rotate(i * step);
      ctx.beginPath();
      ctx.moveTo(0, -petalRadius * 0.35);
      ctx.lineTo(14, -petalRadius * 0.68);
      ctx.lineTo(0, -petalRadius);
      ctx.lineTo(-14, -petalRadius * 0.68);
      ctx.closePath();
      ctx.fillStyle = theme.palette[(i + 1) % theme.palette.length];
      ctx.fill();
      ctx.strokeStyle = `rgba(120, 195, 255, ${0.22 * theme.intensity})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Decorative circular borders
    const rings = [outerR, outerR * 0.82, outerR * 0.58, outerR * 0.36];
    for (let i = 0; i < rings.length; i++) {
      ctx.strokeStyle = i % 2 === 0
        ? `rgba(212, 175, 55, ${0.38 * theme.intensity})`
        : `rgba(78, 168, 222, ${0.3 * theme.intensity})`;
      ctx.lineWidth = i === 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, rings[i], 0, Math.PI * 2);
      ctx.stroke();
    }

    // Darken inner core slightly so gameplay objects remain clearly distinguishable
    const coreDim = ctx.createRadialGradient(0, 0, 20, 0, 0, outerR * 0.55);
    coreDim.addColorStop(0, "rgba(7, 9, 19, 0.55)");
    coreDim.addColorStop(1, "rgba(7, 9, 19, 0)");
    ctx.fillStyle = coreDim;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  render(ctx) {
    if (!ctx) return;
    ctx.drawImage(this._cacheCanvas, 0, 0);

    // Subtle animated light reflection & glowing edge pulse
    const cx = this.width / 2;
    const cy = this.height / 2;
    const theme = LEVEL_THEMES[this.level];
    const glowAlpha = (0.12 + 0.06 * Math.sin(this._pulseTime)) * theme.intensity;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = `rgba(212, 175, 55, ${glowAlpha.toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, theme.outerRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
