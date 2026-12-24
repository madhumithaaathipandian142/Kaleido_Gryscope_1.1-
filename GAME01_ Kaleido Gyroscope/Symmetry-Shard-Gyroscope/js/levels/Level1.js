export class Level1 {
  constructor() {
    this.id = 1;
    this.name = "Calm Rose Window";
    this.objective = "Move the Aether shard to the Solar rail, then steady the gyroscope.";
    this.targetAngle = Math.PI / 2;
    this.stabilityThreshold = 0.82;
    this.holdDuration = 2;
    this.requiredPlacement = { nodeId: "node-3", railId: "rail-1" };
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
