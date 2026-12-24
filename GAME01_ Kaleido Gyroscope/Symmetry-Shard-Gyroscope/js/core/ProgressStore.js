const STORAGE_KEY = "symmetry-shard-gyroscope.progress.v1";
const MAX_LEVEL_ID = 3;

function emptyProgress() {
  return {
    version: 1,
    unlockedLevel: 1,
    completedLevels: [],
    bestStability: {}
  };
}

function getBrowserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export class ProgressStore {
  constructor(storage = getBrowserStorage()) {
    this.storage = storage;
    this.data = emptyProgress();
    this._load();
  }

  _load() {
    if (!this.storage) return;
    try {
      const saved = JSON.parse(this.storage.getItem(STORAGE_KEY) ?? "null");
      if (!saved || saved.version !== 1) return;

      const completed = Array.isArray(saved.completedLevels)
        ? [...new Set(saved.completedLevels.filter((id) => Number.isInteger(id) && id >= 1 && id <= MAX_LEVEL_ID))]
        : [];
      const requestedUnlock = Number.isInteger(saved.unlockedLevel) ? saved.unlockedLevel : 1;
      this.data.completedLevels = completed.sort((a, b) => a - b);
      this.data.unlockedLevel = Math.max(
        1,
        Math.min(MAX_LEVEL_ID, Math.max(requestedUnlock, ...completed.map((id) => id + 1)))
      );

      if (saved.bestStability && typeof saved.bestStability === "object") {
        for (const [key, value] of Object.entries(saved.bestStability)) {
          const levelId = Number(key);
          if (Number.isInteger(levelId) && levelId >= 1 && levelId <= MAX_LEVEL_ID && Number.isFinite(value)) {
            this.data.bestStability[levelId] = Math.max(0, Math.min(1, value));
          }
        }
      }
    } catch {
      this.data = emptyProgress();
    }
  }

  isLevelUnlocked(levelId) {
    const id = Number(levelId);
    return Number.isInteger(id) && id >= 1 && id <= this.data.unlockedLevel;
  }

  isLevelCompleted(levelId) {
    return this.data.completedLevels.includes(Number(levelId));
  }

  getBestStability(levelId) {
    return this.data.bestStability[Number(levelId)] ?? null;
  }

  getSnapshot() {
    return {
      version: this.data.version,
      unlockedLevel: this.data.unlockedLevel,
      completedLevels: [...this.data.completedLevels],
      bestStability: { ...this.data.bestStability }
    };
  }

  recordCompletion(levelId, stability = 0) {
    const id = Number(levelId);
    if (!this.isLevelUnlocked(id)) return false;

    if (!this.data.completedLevels.includes(id)) this.data.completedLevels.push(id);
    this.data.completedLevels.sort((a, b) => a - b);
    this.data.unlockedLevel = Math.min(MAX_LEVEL_ID, Math.max(this.data.unlockedLevel, id + 1));
    if (Number.isFinite(stability)) {
      const value = Math.max(0, Math.min(1, stability));
      this.data.bestStability[id] = Math.max(this.data.bestStability[id] ?? 0, value);
    }
    this._save();
    return true;
  }

  _save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Keep the in-memory progress when browser storage is unavailable or full.
      this.storage = null;
    }
  }
}
