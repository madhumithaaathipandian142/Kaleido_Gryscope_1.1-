export class SymmetrySystem {
  /**
   * Core rule: Two identically charged nodes must never touch/occupy the same rail simultaneously.
   */
  canPlaceNodeOnRail(node, rail, allNodes) {
    if (!node || !rail || !rail.active) {
      return { valid: false, reason: "Target rail is inactive." };
    }

    for (const otherId of rail.assignedNodes) {
      if (otherId === node.id) continue;
      const other = allNodes.find((n) => n.id === otherId);
      if (other && other.chargeType === node.chargeType) {
        return {
          valid: false,
          reason: `Charge conflict: two ${node.chargeType} nodes cannot share ${rail.id}.`
        };
      }
    }

    return { valid: true, reason: null };
  }

  validateAllRails(rails, allNodes) {
    const conflicts = [];
    for (const rail of rails) {
      const seenCharges = new Set();
      for (const nodeId of rail.assignedNodes) {
        const node = allNodes.find((n) => n.id === nodeId);
        if (!node) continue;
        if (seenCharges.has(node.chargeType)) {
          conflicts.push({ railId: rail.id, chargeType: node.chargeType });
        }
        seenCharges.add(node.chargeType);
      }
    }
    return conflicts;
  }
}
