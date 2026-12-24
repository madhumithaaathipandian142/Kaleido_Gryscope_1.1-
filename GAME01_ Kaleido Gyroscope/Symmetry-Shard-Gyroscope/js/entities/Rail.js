export class Rail {
  constructor(id, x1, y1, x2, y2, config = {}) {
    this.id = id;
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.thickness = config.thickness ?? 10;
    this.active = config.active ?? true;
    this.assignedNodes = new Set();
  }

  get isOccupied() {
    return this.assignedNodes.size > 0;
  }

  getOrientation() {
    return Math.atan2(this.y2 - this.y1, this.x2 - this.x1);
  }

  getMidpoint() {
    return {
      x: (this.x1 + this.x2) * 0.5,
      y: (this.y1 + this.y2) * 0.5
    };
  }

  assignNode(nodeId) {
    if (!this.active) return false;
    this.assignedNodes.add(nodeId);
    return true;
  }

  removeNode(nodeId) {
    return this.assignedNodes.delete(nodeId);
  }

  clearNodes() {
    this.assignedNodes.clear();
  }

  render(ctx, debug = false, highlighted = false) {
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = "round";

    if (highlighted && this.active) {
      ctx.strokeStyle = "rgba(82, 183, 136, 0.38)";
      ctx.lineWidth = 16;
      ctx.shadowColor = "rgba(82, 183, 136, 0.72)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(this.x1, this.y1);
      ctx.lineTo(this.x2, this.y2);
      ctx.stroke();
    }

    if (!this.active) {
      ctx.strokeStyle = "rgba(100, 110, 130, 0.25)";
      ctx.lineWidth = 4;
    } else if (this.isOccupied) {
      ctx.strokeStyle = "rgba(212, 175, 55, 0.85)";
      ctx.lineWidth = 6;
      ctx.shadowColor = "rgba(212, 175, 55, 0.45)";
      ctx.shadowBlur = 10;
    } else {
      ctx.strokeStyle = "rgba(78, 168, 222, 0.45)";
      ctx.lineWidth = 4;
    }

    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();

    // Endpoint anchors
    ctx.shadowBlur = 0;
    ctx.fillStyle = highlighted ? "#52b788" : this.isOccupied ? "#d4af37" : "#4ea8de";
    ctx.beginPath();
    ctx.arc(this.x1, this.y1, 4, 0, Math.PI * 2);
    ctx.arc(this.x2, this.y2, 4, 0, Math.PI * 2);
    ctx.fill();

    if (debug) {
      ctx.strokeStyle = "rgba(255, 99, 132, 0.45)";
      ctx.lineWidth = this.thickness * 2;
      ctx.beginPath();
      ctx.moveTo(this.x1, this.y1);
      ctx.lineTo(this.x2, this.y2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
