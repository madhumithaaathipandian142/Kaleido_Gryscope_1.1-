export class Level3 {
  constructor() {
    this.id = 3;
    this.name = "Eclipse Crucible";
    this.objective = "Move the Solar shard to the Lunar rail, then align the gyroscope for a sustained hold.";
    this.targetAngle = Math.PI;
    this.stabilityThreshold = 0.94;
    this.holdDuration = 4;
    this.requiredPlacement = { nodeId: "node-1", railId: "rail-2" };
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
