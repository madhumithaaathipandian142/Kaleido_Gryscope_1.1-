export class HUD {
  render(ctx, levelManager, gyroscope, objectiveState = null, joltSystem = null) {
    const level = levelManager?.currentLevel;
    if (!ctx || !level) return;

    const progress = levelManager.getProgress();
    ctx.save();
    ctx.fillStyle = "rgba(7, 9, 19, 0.82)";
    ctx.fillRect(20, 20, 420, 92);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
    ctx.strokeRect(20, 20, 420, 92);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#d4af37";
    ctx.font = "600 15px 'Segoe UI', Tahoma, sans-serif";
    ctx.fillText(`LEVEL ${level.id}: ${level.name}`, 34, 31);
    const objectiveText = !objectiveState
      ? level.objective
      : objectiveState.isPlaced
        ? `Shard secured · Hold above ${Math.round(level.stabilityThreshold * 100)}% stability`
        : `Move ${objectiveState.node?.chargeType ?? "target"} shard to Rail ${objectiveState.rail?.id.replace("rail-", "") ?? "goal"}`;
    ctx.fillStyle = objectiveState?.isPlaced ? "#8de0ad" : "#f5f1e6";
    ctx.font = "13px 'Segoe UI', Tahoma, sans-serif";
    ctx.fillText(objectiveText, 34, 55, 390);
    ctx.fillStyle = "rgba(184, 192, 217, 0.35)";
    ctx.fillRect(34, 83, 250, 8);
    ctx.fillStyle = gyroscope.stability >= level.stabilityThreshold ? "#52b788" : "#4ea8de";
    ctx.fillRect(34, 83, 250 * progress, 8);
    ctx.fillStyle = "#b8c0d9";
    ctx.font = "11px 'Segoe UI', Tahoma, sans-serif";
    ctx.fillText(`STABILITY ${Math.round(gyroscope.stability * 100)}% · HOLD ${Math.floor(progress * level.holdDuration * 10) / 10}s / ${level.holdDuration}s`, 294, 80, 138);
    if (Number.isFinite(joltSystem?.timeUntilNextJolt)) {
      const imminent = joltSystem.isActive || joltSystem.timeUntilNextJolt <= 2;
      ctx.fillStyle = "rgba(7, 9, 19, 0.84)";
      ctx.fillRect(1080, 20, 180, 54);
      ctx.strokeStyle = imminent ? "rgba(230, 120, 90, 0.8)" : "rgba(212, 175, 55, 0.5)";
      ctx.strokeRect(1080, 20, 180, 54);
      ctx.textAlign = "left";
      ctx.fillStyle = imminent ? "#ffad8c" : "#d4af37";
      ctx.font = "600 11px 'Segoe UI', Tahoma, sans-serif";
      ctx.fillText("EXTERNAL JOLT", 1092, 28);
      ctx.fillStyle = "#f5f1e6";
      ctx.font = "14px 'Segoe UI', Tahoma, sans-serif";
      ctx.fillText(joltSystem.isActive ? "ACTIVE · BRACE" : `IN ${joltSystem.timeUntilNextJolt.toFixed(1)}s`, 1092, 47);
    }
    ctx.restore();
  }
}
