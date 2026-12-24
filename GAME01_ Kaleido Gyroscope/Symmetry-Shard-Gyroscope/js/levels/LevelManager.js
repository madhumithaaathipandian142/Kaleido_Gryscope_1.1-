import { Level1 } from "./Level1.js";
import { Level2 } from "./Level2.js";
import { Level3 } from "./Level3.js";
import { ProgressStore } from "../core/ProgressStore.js";

const LEVELS = new Map([[1, Level1], [2, Level2], [3, Level3]]);

export class LevelManager {
  constructor(progressStore = new ProgressStore()) {
    this.progressStore = progressStore;
    this.currentLevel = null;
    this.stabilityTime = 0;
  }

  load(levelId) {
    const Level = LEVELS.get(Number(levelId));
    if (!Level || !this.progressStore.isLevelUnlocked(levelId)) return null;
    this.currentLevel = new Level();
    this.stabilityTime = 0;
    return this.currentLevel;
  }

  resetProgress() {
    this.stabilityTime = 0;
  }

  update(gyroscope, nodes, deltaTime) {
    const level = this.currentLevel;
    if (!level || !gyroscope || !Array.isArray(nodes) || !Number.isFinite(deltaTime) || deltaTime <= 0) {
      return false;
    }

    const requiredNode = nodes.find((node) => node.id === level.requiredPlacement.nodeId);
    const correctlyPlaced = requiredNode?.connectedRail === level.requiredPlacement.railId && !requiredNode.isDragging;
    if (!correctlyPlaced || gyroscope.stability < level.stabilityThreshold) {
      this.stabilityTime = 0;
      return false;
    }

    this.stabilityTime += deltaTime;
    return this.stabilityTime >= level.holdDuration;
  }

  getProgress() {
    if (!this.currentLevel) return 0;
    return Math.min(1, this.stabilityTime / this.currentLevel.holdDuration);
  }

  getNextLevelId() {
    if (!this.currentLevel) return null;
    const nextLevelId = this.currentLevel.id + 1;
    return LEVELS.has(nextLevelId) && this.progressStore.isLevelUnlocked(nextLevelId) ? nextLevelId : null;
  }

  recordCompletion(gyroscope) {
    if (!this.currentLevel) return false;
    const stability = Number.isFinite(gyroscope?.stability) ? gyroscope.stability : 0;
    return this.progressStore.recordCompletion(this.currentLevel.id, stability);
  }

  getLevelOptions() {
    return [...LEVELS.entries()].map(([id, Level]) => {
      const level = new Level();
      return {
        id,
        name: level.name,
        unlocked: this.progressStore.isLevelUnlocked(id),
        completed: this.progressStore.isLevelCompleted(id),
        bestStability: this.progressStore.getBestStability(id)
      };
    });
  }
}
