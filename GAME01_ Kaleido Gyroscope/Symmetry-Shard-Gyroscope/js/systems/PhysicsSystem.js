const DEFAULT_GRAVITY = 980;

export class PhysicsSystem {
  constructor(config = {}) {
    this.gravity = config.gravity ?? DEFAULT_GRAVITY;
    this.maxDeltaTime = config.maxDeltaTime ?? 0.05;
  }

  update(platforms, nodes, deltaTime, tiltAngle = 0, joltOffset = 0) {
    if (!Array.isArray(platforms) || !Array.isArray(nodes) || !Number.isFinite(deltaTime) || deltaTime <= 0) return;
    const dt = Math.min(deltaTime, this.maxDeltaTime);
    const combinedTilt = (Number.isFinite(tiltAngle) ? tiltAngle : 0)
      + (Number.isFinite(joltOffset) ? joltOffset : 0);

    for (const platform of platforms) {
      platform.setTargetAngle(combinedTilt);
      platform.update(dt);
    }

    for (const node of nodes) {
      if (!node || node.isDragging || node.active === false) continue;
      const platform = platforms.find((candidate) => candidate.nodeIds.has(node.id));
      if (!platform || !platform.active) continue;

      if (!Number.isFinite(node.platformTravel)) node.platformTravel = 0;
      if (!Number.isFinite(node.platformVelocity)) node.platformVelocity = 0;
      const acceleration = this.gravity * Math.sin(platform.angle);
      node.platformVelocity += acceleration * dt;
      node.platformVelocity *= Math.exp(-platform.friction * dt);

      const halfTravel = Math.max(0, platform.width / 2 - node.radius);
      const nextTravel = Math.max(-halfTravel, Math.min(halfTravel, node.platformTravel + node.platformVelocity * dt));
      if (nextTravel !== node.platformTravel + node.platformVelocity * dt) {
        node.platformVelocity = 0;
      }
      node.platformTravel = nextTravel;
      const point = platform.getPointAt(node.platformTravel, platform.thickness / 2 + node.radius);
      node.setPosition(point.x, point.y);
    }
  }
}
