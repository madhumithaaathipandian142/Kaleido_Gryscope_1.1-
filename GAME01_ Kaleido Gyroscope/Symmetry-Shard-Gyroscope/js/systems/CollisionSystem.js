export class CollisionSystem {
  pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;

    if (lenSq === 0) {
      return {
        distance: Math.hypot(px - x1, py - y1),
        closestX: x1,
        closestY: y1
      };
    }

    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;
    return {
      distance: Math.hypot(px - closestX, py - closestY),
      closestX,
      closestY
    };
  }

  isNodeTouchingRail(node, rail) {
    if (!node || !rail || !rail.active) return false;
    const { distance } = this.pointToSegmentDistance(
      node.x,
      node.y,
      rail.x1,
      rail.y1,
      rail.x2,
      rail.y2
    );
    return distance <= node.radius + rail.thickness;
  }

  findTouchingRails(node, rails) {
    const touching = [];
    for (const rail of rails) {
      if (this.isNodeTouchingRail(node, rail)) {
        touching.push(rail);
      }
    }
    return touching;
  }

  findNearestTouchingRail(node, rails) {
    let bestRail = null;
    let bestDist = Infinity;
    let bestPoint = null;

    for (const rail of rails) {
      if (!rail.active) continue;
      const res = this.pointToSegmentDistance(
        node.x,
        node.y,
        rail.x1,
        rail.y1,
        rail.x2,
        rail.y2
      );
      if (res.distance <= node.radius + rail.thickness && res.distance < bestDist) {
        bestDist = res.distance;
        bestRail = rail;
        bestPoint = { x: res.closestX, y: res.closestY };
      }
    }

    return bestRail ? { rail: bestRail, point: bestPoint, distance: bestDist } : null;
  }
}
