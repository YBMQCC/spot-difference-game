// scenes.js — Lantern Cove's three storybook illustrations.
// Every line of colour and shape is drawn here with Canvas 2D primitives.
// A scene takes `side` (0 = left picture, 1 = right picture). The two sides are
// identical except for the handful of deliberate changes that are the puzzles.

export const SCENE_W = 600;
export const SCENE_H = 440;

// ---------------------------------------------------------------- drawing helpers

export function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function ellipseShape(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const a = (Math.PI * i) / points - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function softGlow(ctx, x, y, r, color, alpha = 0.4) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function drawCloud(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  const parts = [
    [-34, 6, 20, 13], [-12, -4, 26, 20], [14, 2, 22, 15], [34, 8, 16, 11],
  ];
  for (const [px, py, rx, ry] of parts) {
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  roundRect(ctx, -36, 4, 76, 16, 8);
  ctx.fill();
  ctx.restore();
}

export function drawGull(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-6, -9, 0, -1);
  ctx.quadraticCurveTo(6, -9, 13, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawFlower(ctx, x, y, r, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, petal);
  }
  circle(ctx, x, y, r * 0.45, center);
}

export function drawFlowerBox(ctx, x, y, color, leaf = '#3f7d5c') {
  roundRect(ctx, x, y, 92, 26, 5);
  ctx.fillStyle = '#b9744f';
  ctx.fill();
  roundRect(ctx, x + 4, y + 4, 84, 6, 3);
  ctx.fillStyle = '#d9966f';
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const fx = x + 11 + i * 17;
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, y + 4);
    ctx.lineTo(fx, y - 9);
    ctx.stroke();
    drawFlower(ctx, fx, y - 12, 7, color, '#ffd166');
  }
}

export function drawBoat(ctx, x, y, s, sailColor, hullColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  polygon(ctx, [[-46, 0], [46, 0], [32, 20], [-32, 20]], hullColor);
  roundRect(ctx, -47, -2, 94, 6, 3);
  ctx.fillStyle = '#f3e3c3';
  ctx.fill();
  ctx.strokeStyle = '#5c4636';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -62);
  ctx.stroke();
  polygon(ctx, [[2, -60], [2, -6], [40, -6]], sailColor);
  polygon(ctx, [[-2, -52], [-2, -8], [-30, -8]], '#fff4dc');
  ctx.restore();
}

export function drawHouse(ctx, x, y, w, h, wall, roof, windowCount, windowColor = '#ffe8a3') {
  roundRect(ctx, x, y + 16, w, h - 16, 4);
  ctx.fillStyle = wall;
  ctx.fill();
  polygon(ctx, [[x - 10, y + 20], [x + w + 10, y + 20], [x + w / 2, y - 16]], roof);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 8, y + 20, 6, h - 24);
  const count = windowCount === 2 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const wx = x + 22 + i * (w - 70);
    roundRect(ctx, wx, y + 42, 26, 30, 4);
    ctx.fillStyle = windowColor;
    ctx.fill();
    ctx.strokeStyle = roof;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx + 1, y + 43, 24, 28);
    ctx.beginPath();
    ctx.moveTo(wx + 13, y + 43);
    ctx.lineTo(wx + 13, y + 71);
    ctx.stroke();
  }
  roundRect(ctx, x + w / 2 - 11, y + h - 26, 22, 26, 3);
  ctx.fillStyle = '#8a5a43';
  ctx.fill();
}

export function drawLighthouse(ctx, x, baseY, lightColor) {
  polygon(ctx, [[x - 30, baseY], [x - 18, baseY - 120], [x + 18, baseY - 120], [x + 30, baseY]], '#f7efe0');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e0644f' : '#f7efe0';
    ctx.fillRect(x - 24 + i * 2, baseY - 40 - i * 34, 48 - i * 4, 13);
  }
  roundRect(ctx, x - 22, baseY - 142, 44, 24, 4);
  ctx.fillStyle = '#3d4d63';
  ctx.fill();
  roundRect(ctx, x - 16, baseY - 138, 32, 16, 3);
  ctx.fillStyle = lightColor;
  ctx.fill();
  softGlow(ctx, x, baseY - 130, 40, lightColor, 0.55);
  polygon(ctx, [[x - 26, baseY - 144], [x, baseY - 166], [x + 26, baseY - 144]], '#b8443c');
}

export function drawLantern(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, -10);
  ctx.stroke();
  softGlow(ctx, 0, 0, 20, color, 0.5);
  ellipseShape(ctx, 0, 0, 10, 13, color);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(-5, -8, 3, 12);
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(-7, -13, 14, 3);
  ctx.fillRect(-7, 10, 14, 3);
  ctx.restore();
}

export function drawStall(ctx, x, y, awningColor, goodsColor) {
  roundRect(ctx, x, y + 16, 118, 70, 4);
  ctx.fillStyle = '#5c4033';
  ctx.fill();
  roundRect(ctx, x + 6, y + 28, 106, 30, 3);
  ctx.fillStyle = '#8a6247';
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    circle(ctx, x + 16 + i * 17, y + 42, 6, goodsColor[i % goodsColor.length]);
  }
  ctx.fillStyle = '#3d2b22';
  ctx.fillRect(x + 8, y + 70, 7, 30);
  ctx.fillRect(x + 103, y + 70, 7, 30);
  // striped awning
  roundRect(ctx, x - 6, y - 2, 130, 22, 4);
  ctx.fillStyle = awningColor;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,245,225,0.85)';
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 6 + i * 22 + 4, y - 2, 11, 22);
  polygon(ctx, [[x - 6, y + 16], [x + 124, y + 16], [x + 116, y + 24], [x + 2, y + 24]], awningColor);
}

export function drawBalloon(ctx, x, y, s, bodyColor, stripeColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipseShape(ctx, 0, 0, 28, 34, bodyColor);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 34, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = stripeColor;
  ctx.fillRect(-9, -36, 8, 72);
  ctx.fillRect(9, -36, 8, 72);
  ctx.restore();
  ellipseShape(ctx, -9, -12, 6, 12, 'rgba(255,255,255,0.28)');
  polygon(ctx, [[-7, 32], [7, 32], [0, 42]], bodyColor);
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, 40);
  ctx.lineTo(0, 56);
  ctx.lineTo(6, 40);
  ctx.stroke();
  roundRect(ctx, -8, 56, 16, 12, 3);
  ctx.fillStyle = '#a9744f';
  ctx.fill();
  ctx.restore();
}

export function drawWindmill(ctx, x, y, s, bladeCount) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  polygon(ctx, [[-30, 80], [-18, -10], [18, -10], [30, 80]], '#f3ead8');
  polygon(ctx, [[-34, -12], [0, -38], [34, -12]], '#c96b57');
  roundRect(ctx, -8, 40, 16, 24, 3);
  ctx.fillStyle = '#8a5a43';
  ctx.fill();
  circle(ctx, 0, -8, 7, '#5c4636');
  for (let i = 0; i < bladeCount; i++) {
    const a = (Math.PI * 2 * i) / bladeCount + 0.35;
    ctx.save();
    ctx.rotate(a);
    roundRect(ctx, 4, -5, 52, 10, 3);
    ctx.fillStyle = '#fff6e2';
    ctx.fill();
    ctx.strokeStyle = '#c96b57';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(4, -5, 52, 10);
    ctx.restore();
  }
  circle(ctx, 0, -8, 4, '#c96b57');
  ctx.restore();
}

export function drawButterfly(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipseShape(ctx, -9, -4, 9, 12, color);
  ellipseShape(ctx, 9, -4, 9, 12, color);
  ellipseShape(ctx, -7, 8, 6, 8, color);
  ellipseShape(ctx, 7, 8, 6, 8, color);
  circle(ctx, -10, -5, 2.5, '#fff2c4');
  circle(ctx, 10, -5, 2.5, '#fff2c4');
  ctx.strokeStyle = '#4a3b2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();
}

export function drawCat(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipseShape(ctx, 0, 4, 20, 14, color);
  circle(ctx, 16, -6, 12, color);
  polygon(ctx, [[8, -14], [11, -26], [18, -16]], color);
  polygon(ctx, [[19, -16], [25, -26], [26, -12]], color);
  circle(ctx, 13, -7, 2, '#2c2c38');
  circle(ctx, 21, -7, 2, '#2c2c38');
  polygon(ctx, [[17, -3], [20, -3], [18.5, -1]], '#ff9eb5');
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.quadraticCurveTo(-30, -2, -22, -14);
  ctx.stroke();
  ctx.restore();
}

export function drawBird(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipseShape(ctx, 0, 0, 11, 8, color);
  circle(ctx, 9, -5, 6, color);
  polygon(ctx, [[14, -5], [21, -3], [14, -1]], '#ffb35c');
  circle(ctx, 11, -6, 1.4, '#243b2a');
  polygon(ctx, [[-2, 4], [-12, 14], [2, 8]], color);
  ctx.restore();
}

// ---------------------------------------------------------------- Level 1 art

export function drawHarbour(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#ffd6a0');
  sky.addColorStop(0.55, '#ff9e73');
  sky.addColorStop(1, '#f77972');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 300);

  softGlow(ctx, 470, 96, 96, '#ffe0a0', 0.55);
  circle(ctx, 470, 96, side === 0 ? 46 : 33, '#fff3cf');
  circle(ctx, 470, 96, side === 0 ? 38 : 27, '#ffe6a6');

  drawCloud(ctx, 128, 66, 1.05, '#fff0da');
  drawCloud(ctx, 338, 54, 0.82, '#ffe7cf');
  drawCloud(ctx, 552, 120, 0.6, '#ffe0ca');

  drawGull(ctx, 196, 82, 1, '#7b4a52');
  drawGull(ctx, 326, 64, 0.85, '#7b4a52');
  if (side === 0) drawGull(ctx, 262, 108, 0.72, '#7b4a52');

  polygon(ctx, [[0, 258], [120, 214], [250, 262], [0, 300]], '#8e5a6e');
  polygon(ctx, [[250, 262], [400, 218], [600, 250], [600, 300]], '#7b5168');

  const sea = ctx.createLinearGradient(0, 258, 0, 440);
  sea.addColorStop(0, '#5b6f93');
  sea.addColorStop(0.5, '#3d567a');
  sea.addColorStop(1, '#2b405f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 262, 600, 178);

  ctx.fillStyle = 'rgba(255,214,150,0.35)';
  for (let i = 0; i < 7; i++) {
    const yy = 276 + i * 20;
    const ww = 90 - i * 9;
    ctx.fillRect(470 - ww / 2, yy, ww, 4);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const yy = 300 + i * 22;
    ctx.beginPath();
    ctx.moveTo(20 + (i % 2) * 40, yy);
    ctx.lineTo(150 + (i % 3) * 30, yy);
    ctx.stroke();
  }

  drawLighthouse(ctx, 84, 270, side === 0 ? '#ffd166' : '#7ce0d0');
  polygon(ctx, [[0, 268], [0, 440], [150, 440], [118, 268]], '#4a3b52');
  polygon(ctx, [[0, 268], [150, 268], [130, 286], [0, 288]], '#5d4a63');

  drawHouse(ctx, 424, 180, 148, 96, '#fff0d2', '#d9604b', side === 0 ? 1 : 2);
  drawHouse(ctx, 372, 214, 68, 66, '#f7e3bf', '#c9793f', 1);
  drawFlowerBox(ctx, 438, 276, side === 0 ? '#ff8fb1' : '#8f86ff');

  drawBoat(ctx, 214, 350, 1.12, side === 0 ? '#fff6df' : '#ff8b6b', '#33496b');
  drawBoat(ctx, 430, 404, 0.72, '#fff3da', '#2c3f5e');

  ctx.fillStyle = '#3a2f45';
  ctx.fillRect(0, 420, 600, 20);
}

// ---------------------------------------------------------------- Level 2 art

export function drawMarket(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#0e1a3c');
  sky.addColorStop(0.6, '#1d2f5c');
  sky.addColorStop(1, '#33406b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 330);

  star(ctx, 70, 48, 3, '#fff2c4');
  star(ctx, 168, 92, 2.4, '#fff2c4');
  star(ctx, 244, 40, 2.8, '#fff2c4');
  star(ctx, 448, 54, 2.6, '#fff2c4');
  star(ctx, 540, 100, 2.2, '#fff2c4');
  if (side === 1) star(ctx, 386, 66, 3.4, '#fff2c4');

  softGlow(ctx, 90, 84, 70, '#fff4cf', 0.4);
  circle(ctx, 90, 84, 30, '#fff6dc');
  if (side === 0) {
    ctx.save();
    ctx.fillStyle = '#1d2f5c';
    ctx.beginPath();
    ctx.arc(103, 76, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  polygon(ctx, [[0, 250], [140, 206], [300, 252], [460, 202], [600, 246], [600, 330], [0, 330]], '#1a2748');

  ctx.strokeStyle = '#7a5b46';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.quadraticCurveTo(300, 118, 600, 48);
  ctx.stroke();
  const lanternSpots = [[56, 66], [148, 82], [244, 94], [356, 94], [452, 80], [548, 62]];
  for (let i = 0; i < lanternSpots.length; i++) {
    if (side === 1 && i === 2) continue;
    const [lx, ly] = lanternSpots[i];
    drawLantern(ctx, lx, ly + 12, 0.85, i % 2 === 0 ? '#ffb35c' : '#ff7e7e');
  }

  const ground = ctx.createLinearGradient(0, 270, 0, 440);
  ground.addColorStop(0, '#243055');
  ground.addColorStop(1, '#141d36');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 272, 600, 168);
  ctx.fillStyle = 'rgba(255,210,150,0.08)';
  for (let i = 0; i < 5; i++) ctx.fillRect(0, 296 + i * 26, 600, 6);

  drawStall(ctx, 40, 250, side === 0 ? '#b83b5e' : '#2a9d8f', ['#ffd166', '#ff8fa3', '#8ecae6']);
  drawStall(ctx, 220, 262, '#c77d3b', ['#f6bd60', '#f28482', '#84a59d']);
  drawStall(ctx, 400, 252, '#6a4c93', ['#ffd6a5', '#fdffb6', '#caffbf']);

  drawBalloon(ctx, 522, 140, 0.72, side === 0 ? '#ff8fa3' : '#8ecae6', '#fff1c9');

  if (side === 1) drawCat(ctx, 478, 372, 1.15, '#2b2f4a');

  for (let i = 0; i < 4; i++) {
    roundRect(ctx, 150 + i * 30, 372, 22, 22, 3);
    ctx.fillStyle = '#6b4a35';
    ctx.fill();
  }
  roundRect(ctx, 92, 360, 46, 36, 4);
  ctx.fillStyle = '#8a6247';
  ctx.fill();
}

// ---------------------------------------------------------------- Level 3 art

export function drawSkyGarden(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#a9e5ff');
  sky.addColorStop(0.55, '#c9e8ff');
  sky.addColorStop(1, '#f6d9ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 340);

  if (side === 0) {
    drawCloud(ctx, 126, 64, 1.15, '#ffffff');
    drawCloud(ctx, 168, 82, 0.7, '#ffffff');
  } else {
    drawCloud(ctx, 126, 64, 1.15, '#ffffff');
  }
  drawCloud(ctx, 400, 58, 0.95, '#ffffff');
  drawCloud(ctx, 548, 120, 0.62, '#f7fbff');

  drawBalloon(ctx, 470, 100, 0.92, side === 0 ? '#ff8fa3' : '#ffd166', side === 0 ? '#fff1c9' : '#ff8fa3');
  drawBalloon(ctx, 336, 74, 0.5, '#8ecae6', '#fff1c9');

  polygon(ctx, [[0, 268], [130, 214], [270, 272], [420, 206], [600, 260], [600, 340], [0, 340]], '#8fce9b');
  polygon(ctx, [[0, 300], [180, 250], [360, 304], [600, 258], [600, 340], [0, 340]], '#79bd8f');

  drawWindmill(ctx, 112, 168, 0.82, side === 0 ? 4 : 3);

  // glass greenhouse
  roundRect(ctx, 224, 214, 164, 104, 8);
  ctx.fillStyle = '#eafaf4';
  ctx.fill();
  polygon(ctx, [[218, 220], [306, 170], [394, 220]], side === 0 ? '#7fd1c1' : '#f2a3b3');
  ctx.strokeStyle = '#5aa896';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(306, 174); ctx.lineTo(306, 316);
  ctx.moveTo(226, 230); ctx.lineTo(386, 230);
  ctx.moveTo(226, 272); ctx.lineTo(386, 272);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(232, 224, 26, 88);

  // flower beds
  for (let i = 0; i < 6; i++) {
    const fx = 236 + i * 26;
    drawFlower(ctx, fx, 306, 8, i % 2 === 0 ? '#ff8fa3' : '#ffd166', '#b56576');
  }

  if (side === 0) drawButterfly(ctx, 206, 300, 1.05, '#ff9f68');
  drawButterfly(ctx, 508, 286, 0.8, '#c77dff');

  roundRect(ctx, 496, 344, 56, 40, 6);
  ctx.fillStyle = side === 0 ? '#e07a5f' : '#3d8c7f';
  ctx.fill();
  for (let i = 0; i < 3; i++) drawFlower(ctx, 512 + i * 15, 336, 9, '#ffd166', '#d1495b');

  ctx.strokeStyle = '#5c4636';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(430, 326);
  ctx.quadraticCurveTo(414, 290, 392, 280);
  ctx.stroke();
  if (side === 0) drawBird(ctx, 392, 278, 1, '#4a6b8a');

  ctx.fillStyle = '#5ca37a';
  ctx.fillRect(0, 384, 600, 56);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#6fb98a' : '#4f916f';
    ctx.fillRect(i * 44, 380, 22, 12);
  }
}

export const SCENES = [drawHarbour, drawMarket, drawSkyGarden];

// Render one panel. The logical picture is scaled into whatever canvas size.
export function renderScene(ctx, canvas, sceneIndex, side) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / SCENE_W, canvas.height / SCENE_H);
  SCENES[sceneIndex](ctx, side);
  ctx.restore();
}
