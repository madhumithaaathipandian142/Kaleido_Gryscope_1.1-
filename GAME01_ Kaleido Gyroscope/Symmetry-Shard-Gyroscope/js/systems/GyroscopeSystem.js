function normalizeAngle(angle) {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export class GyroscopeSystem {
  update(gyroscope, inputRotation, deltaTime) {
    if (!gyroscope || deltaTime <= 0) return;

    // Player-applied torque
    const torque = inputRotation * gyroscope.torqueStrength;
    gyroscope.angularVelocity += torque * deltaTime;

    // Precession-driven subtle drift
    gyroscope.precessionAngle = (gyroscope.precessionAngle + gyroscope.precessionRate * deltaTime) % (Math.PI * 2);
    const precessionDrift = Math.sin(gyroscope.precessionAngle) * 0.18 * gyroscope.angularMomentum;
    gyroscope.angularVelocity += precessionDrift * deltaTime;

    // Damping & clamping
    gyroscope.angularVelocity *= Math.max(0, 1 - gyroscope.damping * deltaTime);
    gyroscope.angularVelocity = Math.max(
      -gyroscope.maxAngularVelocity,
      Math.min(gyroscope.maxAngularVelocity, gyroscope.angularVelocity)
    );

    gyroscope.angle = normalizeAngle(gyroscope.angle + gyroscope.angularVelocity * deltaTime);

    // Compute stability from alignment error and angular velocity
    const angleError = Math.abs(normalizeAngle(gyroscope.angle - gyroscope.targetAngle));
    const alignmentScore = Math.max(0, 1 - angleError / Math.PI);
    const velocityPenalty = Math.min(0.4, Math.abs(gyroscope.angularVelocity) * 0.1);
    gyroscope.stability = Math.max(0, Math.min(1, alignmentScore - velocityPenalty));
  }
}
