export class Level2 {
  constructor() {
    this.id = 2;
    this.name = "Misaligned Prism Chamber";
    this.objective = "Move the Lunar shard to the Aether rail, then steady the gyroscope.";
    this.targetAngle = -Math.PI / 2;
    this.stabilityThreshold = 0.9;
    this.holdDuration = 3;
    this.requiredPlacement = { nodeId: "node-2", railId: "rail-3" };
    this.config = {
      rails: [
        ["rail-1", 360, 220, 500, 220],
        ["rail-2", 780, 220, 920, 220],
        ["rail-3", 560, 560, 720, 560]
      ],
      platforms: [
        ["platform-1", 430, 196, 160, "rail-1"],
        ["platform-2", 850, 196, 160, "rail-2"],
        ["platform-3", 640, 536, 160, "rail-3"]
      ],
      nodes: [
        ["node-1", 430, 220, "SOLAR", "rail-1"],
        ["node-2", 850, 220, "LUNAR", "rail-2"],
        ["node-3", 640, 560, "AETHER", "rail-3"]
      ]
    };
  }
}
