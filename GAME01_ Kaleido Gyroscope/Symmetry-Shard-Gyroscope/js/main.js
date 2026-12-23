const canvas = document.getElementById("game-canvas");

if (canvas) {
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Clear background
    ctx.fillStyle = "#111528";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle decorative frame
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    // Game title
    ctx.fillStyle = "#f4f1ea";
    ctx.font = "600 48px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Symmetry-Shard Gyroscope", canvas.width / 2, canvas.height / 2);
  }
}
