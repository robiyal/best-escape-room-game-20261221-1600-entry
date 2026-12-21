// Layered paint helpers: gradients, contact shadows, grain, glow.
// One named light source rules the room — the tuner's warm work lamp —
// against the cold moonlight of the arched window.

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function radialGlow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function contactShadow(ctx, x, y, rx, ry, alpha = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(2,4,12,${alpha})`);
  g.addColorStop(1, "rgba(2,4,12,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function woodGrain(ctx, x, y, w, h, base, dark, light, rows = 7) {
  roundRect(ctx, x, y, w, h, 6, base);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.clip();
  for (let i = 0; i < rows; i++) {
    const yy = y + (h / rows) * i + 3;
    ctx.strokeStyle = i % 2 ? dark : light;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    for (let px = 0; px <= w; px += 32) {
      ctx.lineTo(x + px, yy + Math.sin((px + i * 47) * 0.05) * 2.2);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function grainAndVignette(ctx, w, h, seed = 7) {
  let s = seed * 2654435761 % 4294967296;
  const rand = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  ctx.save();
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,240,210,0.020)" : "rgba(0,0,10,0.035)";
    ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6);
  }
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.98);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,3,10,0.30)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, font = "Georgia, serif", align = "left", weight = "") {
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  // A soft dark halo keeps every label readable over busy paint.
  ctx.save();
  ctx.shadowColor = "rgba(2,3,10,0.85)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function brailleDots(ctx, x, y, color) {
  // A tactile label: two columns of raised dots the tuner reads by touch.
  const pattern = [1, 0, 1, 1, 0, 1];
  pattern.forEach((on, i) => {
    if (!on) return;
    circle(ctx, x + (i % 2) * 9, y + Math.floor(i / 2) * 9, 2.6, color);
  });
}
