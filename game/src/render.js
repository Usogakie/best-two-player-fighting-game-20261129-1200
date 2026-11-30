// All drawing for Ember Clash II: three named stages, four procedural
// fighters, HUD with health, Surge and cooldown meters, title screen,
// fighter/stage select screen, round banners and the match-end screen with
// the feats the match unlocked. Canvas is 1280x720, drawn in world
// coordinates; main.js scales it.

const VIEW_W = 1280;
const VIEW_H = 720;

function drawBackground(ctx, frame, stageId) {
  if (stageId === 'bridge') drawBridgeStage(ctx, frame);
  else if (stageId === 'garden') drawGardenStage(ctx, frame);
  else drawShrineStage(ctx, frame);
}

function drawShrineStage(ctx, frame) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.42, '#57244d');
  sky.addColorStop(0.68, '#c65a3c');
  sky.addColorStop(1, '#f2a65a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 600);

  // Low sun and glow.
  const sunX = 640;
  const sunY = 430;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255,214,130,0.9)');
  glow.addColorStop(0.35, 'rgba(255,150,80,0.45)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();

  // Far mountains.
  ctx.fillStyle = '#3a1f4d';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 330);
  ctx.lineTo(340, 470);
  ctx.lineTo(520, 350);
  ctx.lineTo(700, 500);
  ctx.lineTo(880, 360);
  ctx.lineTo(1060, 490);
  ctx.lineTo(1280, 380);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  // Near hills.
  ctx.fillStyle = '#2a1638';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(220, 440);
  ctx.lineTo(460, 540);
  ctx.lineTo(760, 450);
  ctx.lineTo(1020, 545);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  drawShrineGate(ctx, 640, 520, 300, 210);
  drawLantern(ctx, 150, 560, frame);
  drawLantern(ctx, 1130, 560, frame);

  // Stone floor.
  const floor = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  floor.addColorStop(0, '#4a3a52');
  floor.addColorStop(0.25, '#3a2d42');
  floor.addColorStop(1, '#241a2b');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.strokeStyle = 'rgba(255,180,110,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(VIEW_W, 600);
  ctx.moveTo(0, 660);
  ctx.lineTo(VIEW_W, 660);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 1; i < 8; i++) {
    const x = i * 160;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, VIEW_H);
    ctx.stroke();
  }
  // Warm reflection of the sun on the floor.
  ctx.fillStyle = 'rgba(255,170,90,0.10)';
  ctx.fillRect(560, 560, 160, 160);
}

function drawBridgeStage(ctx, frame) {
  // Storm sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#0b1220');
  sky.addColorStop(0.5, '#22344f');
  sky.addColorStop(1, '#4a5f7d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 600);

  // Heavy clouds.
  ctx.fillStyle = 'rgba(10,16,28,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 300 + frame * 0.12) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 90 + (i % 3) * 46, 190, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lightning flash + bolt every few seconds.
  if (frame % 420 < 5) {
    ctx.fillStyle = 'rgba(255,255,230,0.22)';
    ctx.fillRect(0, 0, VIEW_W, 560);
    ctx.strokeStyle = 'rgba(255,255,200,0.95)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(930, 0);
    ctx.lineTo(890, 130);
    ctx.lineTo(920, 130);
    ctx.lineTo(860, 300);
    ctx.lineTo(890, 300);
    ctx.lineTo(840, 460);
    ctx.stroke();
  }

  // Distant cliffs.
  ctx.fillStyle = '#141d2e';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(200, 380);
  ctx.lineTo(420, 500);
  ctx.lineTo(640, 400);
  ctx.lineTo(900, 510);
  ctx.lineTo(1120, 390);
  ctx.lineTo(1280, 480);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  // Bridge rails and posts.
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(VIEW_W, 500);
  ctx.stroke();
  ctx.fillStyle = '#241a0c';
  for (let i = 0; i <= 8; i++) {
    const x = i * 160 + 40;
    ctx.fillRect(x - 7, 470, 14, 92);
  }
  ctx.strokeStyle = 'rgba(220,190,130,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 522);
  ctx.quadraticCurveTo(640, 506, VIEW_W, 522);
  ctx.stroke();

  // Wooden deck.
  const deck = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  deck.addColorStop(0, '#5a4023');
  deck.addColorStop(1, '#2e1f10');
  ctx.fillStyle = deck;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = i * 80;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 12, VIEW_H);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,150,0.14)';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(VIEW_W, 640);
  ctx.stroke();

  // Rain: deterministic streaks that scroll with the frame.
  ctx.strokeStyle = 'rgba(180,200,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = (i * 173 + frame * 7) % 1280;
    const ry = (i * 97 + frame * 13) % 560;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 18);
  }
  ctx.stroke();
}

function drawGardenStage(ctx, frame) {
  // Night garden sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#07121a');
  sky.addColorStop(0.5, '#0f2f26');
  sky.addColorStop(1, '#1d4a35');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 600);

  // Moon and glow.
  const moonGlow = ctx.createRadialGradient(1020, 130, 8, 1020, 130, 180);
  moonGlow.addColorStop(0, 'rgba(230,255,220,0.55)');
  moonGlow.addColorStop(1, 'rgba(230,255,220,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(840, -50, 360, 360);
  ctx.fillStyle = '#e8ffe0';
  ctx.beginPath();
  ctx.arc(1020, 130, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,200,150,0.5)';
  ctx.beginPath();
  ctx.arc(1006, 118, 9, 0, Math.PI * 2);
  ctx.arc(1034, 142, 6, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo silhouettes.
  ctx.fillStyle = '#0a1f16';
  for (let i = 0; i < 7; i++) {
    const bx = 30 + i * 26;
    ctx.fillRect(bx, 180 + (i % 3) * 40, 12, 400);
    ctx.fillRect(bx - 8, 260 + (i % 4) * 60, 28, 6);
  }
  for (let i = 0; i < 5; i++) {
    const bx = 1150 + i * 26;
    ctx.fillRect(bx, 200 + (i % 3) * 36, 12, 380);
  }

  // Stone lanterns and shrubs.
  ctx.fillStyle = '#16281f';
  ctx.fillRect(180, 470, 60, 90);
  ctx.fillRect(170, 452, 80, 18);
  ctx.fillRect(196, 430, 28, 24);
  ctx.fillRect(1040, 470, 60, 90);
  ctx.fillRect(1030, 452, 80, 18);
  ctx.fillRect(1056, 430, 28, 24);
  ctx.fillStyle = 'rgba(255,230,150,0.85)';
  ctx.fillRect(202, 436, 16, 12);
  ctx.fillRect(1062, 436, 16, 12);

  // Fireflies: seeded positions drifting with the frame.
  for (let i = 0; i < 26; i++) {
    const fx = 120 + ((i * 197) % 1040) + Math.sin(frame * 0.02 + i * 1.7) * 22;
    const fy = 180 + ((i * 131) % 320) + Math.cos(frame * 0.015 + i) * 16;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.05 + i * 2.3));
    ctx.fillStyle = 'rgba(220,255,140,' + tw.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mossy stone floor with a pond reflection of the moon.
  const floor = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  floor.addColorStop(0, '#2c4636');
  floor.addColorStop(1, '#101f16');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.fillStyle = 'rgba(220,255,200,0.10)';
  ctx.fillRect(960, 560, 120, 160);
  ctx.strokeStyle = 'rgba(220,255,200,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(VIEW_W, 620);
  ctx.stroke();
}

function drawShrineGate(ctx, cx, baseY, w, h) {
  ctx.save();
  ctx.fillStyle = '#241428';
  // Pillars.
  ctx.fillRect(cx - w / 2, baseY - h * 0.62, 26, h * 0.62);
  ctx.fillRect(cx + w / 2 - 26, baseY - h * 0.62, 26, h * 0.62);
  // Top beam with upturned ends.
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 34, baseY - h * 0.78);
  ctx.quadraticCurveTo(cx, baseY - h * 1.02, cx + w / 2 + 34, baseY - h * 0.78);
  ctx.lineTo(cx + w / 2 + 26, baseY - h * 0.62);
  ctx.quadraticCurveTo(cx, baseY - h * 0.82, cx - w / 2 - 26, baseY - h * 0.62);
  ctx.closePath();
  ctx.fill();
  // Second beam.
  ctx.fillRect(cx - w / 2 + 8, baseY - h * 0.52, w - 16, 16);
  // Centre plaque.
  ctx.fillStyle = '#f2a65a';
  ctx.fillRect(cx - 16, baseY - h * 0.72, 32, 40);
  ctx.fillStyle = '#241428';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('炎', cx, baseY - h * 0.72 + 21);
  ctx.restore();
}

function drawLantern(ctx, x, baseY, frame) {
  const sway = Math.sin(frame * 0.02 + x) * 3;
  ctx.save();
  ctx.strokeStyle = '#1c1020';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 14, baseY - 96);
  ctx.lineTo(x - 14, baseY);
  ctx.moveTo(x + 14, baseY - 96);
  ctx.lineTo(x + 14, baseY);
  ctx.stroke();
  ctx.fillStyle = '#1c1020';
  ctx.fillRect(x - 22, baseY - 100, 44, 8);
  ctx.fillStyle = '#ff7a3c';
  ctx.beginPath();
  ctx.ellipse(x + sway, baseY - 66, 26, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,140,0.85)';
  ctx.beginPath();
  ctx.ellipse(x + sway, baseY - 66, 17, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1020';
  ctx.fillRect(x + sway - 18, baseY - 36, 36, 6);
  ctx.restore();
}

// One fighter, drawn procedurally. Pose comes from state and stateFrame.
function drawFighter(ctx, fighter, frame) {
  const def = fighter.def;
  const dir = fighter.facing;
  const bob = fighter.state === 'idle' ? Math.sin(frame * 0.06 + fighter.side * 2) * 3 : 0;
  const x = fighter.x;
  const y = fighter.y - bob;
  const flash = fighter.hitFlash > 0;
  const bulk = def.id === 'oka' ? 1.18 : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46 * bulk, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fighter.state === 'ko') {
    drawFighterKo(ctx, fighter);
    ctx.restore();
    return;
  }

  const wobble = fighter.state === 'dizzy' ? Math.sin(frame * 0.25) * 0.1 : 0;
  const lean = fighter.state === 'walk' ? 0.08 : fighter.state === 'hit' ? -0.22 : fighter.state === 'attack' && fighter.attackKind === 'uppercut' ? -0.14 : wobble;
  const crouch = fighter.state === 'block' ? 14 : fighter.state === 'attack' && fighter.attackKind === 'kick' ? 4 : fighter.state === 'attack' && fighter.attackKind === 'sweep' ? 26 : 0;
  ctx.translate(0, -crouch);
  ctx.rotate(lean);

  const legSwing = fighter.state === 'walk' ? Math.sin(fighter.walkPhase) * 14 : 0;
  const airTuck = !fighter.onGround;

  // Back leg, front leg.
  ctx.strokeStyle = def.cloth;
  ctx.lineWidth = 13 * bulk;
  ctx.lineCap = 'round';
  drawLimb(ctx, -6, -62, -14 + legSwing * 0.4, airTuck ? -34 : 0);
  drawLimb(ctx, 6, -62, 12 - legSwing * 0.4, airTuck ? -26 : 0);
  // Feet.
  ctx.fillStyle = def.dark;
  ctx.beginPath();
  ctx.ellipse(-14 + legSwing * 0.4, airTuck ? -32 : -3, 12, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(12 - legSwing * 0.4, airTuck ? -24 : -3, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso: gi top with belt.
  ctx.fillStyle = def.primary;
  roundRect(ctx, -24 * bulk, -108, 48 * bulk, 52, 10);
  ctx.fill();
  ctx.fillStyle = def.secondary;
  ctx.fillRect(-24 * bulk, -108, 48 * bulk, 8);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(-24 * bulk, -62, 48 * bulk, 8);
  // Chest emblem.
  ctx.fillStyle = def.secondary;
  ctx.beginPath();
  ctx.arc(0, -86, 8, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(4, -122, 17, 0, Math.PI * 2);
  ctx.fill();
  // Hair / hood / topknot, one silhouette per fighter.
  ctx.fillStyle = def.hair;
  if (def.id === 'kira') {
    ctx.beginPath();
    ctx.arc(2, -128, 17, Math.PI * 0.95, Math.PI * 1.95);
    ctx.fill();
    // Flame tuft.
    ctx.beginPath();
    ctx.moveTo(-8, -140);
    ctx.quadraticCurveTo(2, -164, 14, -142);
    ctx.quadraticCurveTo(6, -146, 2, -138);
    ctx.closePath();
    ctx.fill();
  } else if (def.id === 'rann') {
    ctx.beginPath();
    ctx.arc(2, -128, 17, Math.PI * 0.95, Math.PI * 1.95);
    ctx.fill();
    // Spiky storm hair.
    ctx.beginPath();
    ctx.moveTo(-12, -136);
    ctx.lineTo(-18, -156);
    ctx.lineTo(-4, -144);
    ctx.lineTo(2, -162);
    ctx.lineTo(10, -144);
    ctx.lineTo(20, -152);
    ctx.lineTo(16, -134);
    ctx.closePath();
    ctx.fill();
  } else if (def.id === 'sable') {
    // Hood over the head, face in shadow.
    ctx.beginPath();
    ctx.arc(2, -126, 20, Math.PI * 0.9, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, -132);
    ctx.quadraticCurveTo(2, -158, 20, -130);
    ctx.quadraticCurveTo(10, -142, 2, -140);
    ctx.quadraticCurveTo(-8, -142, -16, -132);
    ctx.closePath();
    ctx.fill();
    // Purple scarf.
    ctx.fillStyle = def.secondary;
    ctx.fillRect(-14, -108, 30, 6);
    ctx.beginPath();
    ctx.moveTo(-12, -104);
    ctx.lineTo(-30, -92 + Math.sin(frame * 0.09) * 4);
    ctx.lineTo(-12, -98);
    ctx.closePath();
    ctx.fill();
  } else {
    // Oka: topknot and heavy brow band.
    ctx.beginPath();
    ctx.arc(2, -128, 17, Math.PI * 0.95, Math.PI * 1.95);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4, -146, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(0, -142, 8, 10);
  }
  // Headband tails (not for the hooded fighter).
  if (def.id !== 'sable') {
    ctx.fillStyle = def.secondary;
    ctx.fillRect(-12, -132, 26, 5);
    ctx.beginPath();
    ctx.moveTo(-12, -130);
    ctx.lineTo(-30, -118 + Math.sin(frame * 0.09) * 4);
    ctx.lineTo(-12, -124);
    ctx.closePath();
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = def.id === 'sable' ? '#e0aaff' : '#1c1020';
  ctx.beginPath();
  ctx.arc(12, -122, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Arms depend on the pose.
  drawFighterArms(ctx, fighter, frame);

  // Parry flash: a blue guard arc.
  if (fighter.parryFlash > 0) {
    ctx.strokeStyle = 'rgba(159,216,255,' + (fighter.parryFlash / 14).toFixed(2) + ')';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(34, -90, 42, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();
  }

  // Dizzy stars circling the head.
  if (fighter.state === 'dizzy') {
    ctx.fillStyle = '#ffd94d';
    for (let i = 0; i < 3; i++) {
      const a = frame * 0.12 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(4 + Math.cos(a) * 28, -142 + Math.sin(a) * 9, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (flash) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -26, -140, 52, 142, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawLimb(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function drawFighterArms(ctx, fighter, frame) {
  const def = fighter.def;
  ctx.strokeStyle = def.primary;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const sf = fighter.stateFrame;
  if (fighter.state === 'block') {
    // Both forearms crossed in front.
    drawLimb(ctx, 0, -100, 30, -84);
    drawLimb(ctx, 0, -92, 30, -104);
    ctx.strokeStyle = def.skin;
    ctx.lineWidth = 9;
    drawLimb(ctx, 24, -82, 34, -76);
    drawLimb(ctx, 24, -102, 34, -108);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'jab') {
    const reach = sf < 4 ? sf * 8 : sf < 8 ? 34 : 34 - (sf - 8) * 4;
    drawLimb(ctx, 0, -100, 26 + reach, -96);
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(30 + reach, -96, 8, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === 'sable') {
      // Thorn dagger glint on the jab.
      ctx.fillStyle = '#e0aaff';
      ctx.beginPath();
      ctx.moveTo(36 + reach, -100);
      ctx.lineTo(52 + reach, -96);
      ctx.lineTo(36 + reach, -92);
      ctx.closePath();
      ctx.fill();
    }
    drawLimb(ctx, 0, -92, 12, -78);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'kick') {
    const ext = sf < 8 ? sf * 6 : sf < 13 ? 50 : 50 - (sf - 13) * 5;
    ctx.strokeStyle = def.cloth;
    ctx.lineWidth = 13;
    drawLimb(ctx, 6, -62, 20 + ext, -52);
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.ellipse(24 + ext, -51, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 11;
    drawLimb(ctx, 0, -100, -18, -88);
    drawLimb(ctx, 0, -92, -10, -76);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'sweep') {
    // Low extended leg along the ground.
    const ext = sf < 9 ? sf * 6 : sf < 13 ? 54 : 54 - (sf - 13) * 5;
    ctx.strokeStyle = def.cloth;
    ctx.lineWidth = 13;
    drawLimb(ctx, 6, -58, 18 + ext, -18);
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.ellipse(22 + ext, -17, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hands brace on the floor.
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 11;
    drawLimb(ctx, 0, -96, -16, -50);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'uppercut') {
    // Rising fist, body stretched upward.
    const rise = sf < 7 ? sf * 9 : sf < 13 ? 62 : 62 - (sf - 13) * 5;
    drawLimb(ctx, 0, -100, 20, -100 - rise * 0.7);
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(22, -102 - rise * 0.7, 9, 0, Math.PI * 2);
    ctx.fill();
    drawLimb(ctx, 0, -92, -14, -78);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'special') {
    const charge = sf < 13 ? sf / 13 : 1;
    const glowR = 10 + charge * 10;
    drawLimb(ctx, 0, -100, 30, -92);
    drawLimb(ctx, 0, -92, 30, -84);
    ctx.fillStyle = def.projectile;
    ctx.globalAlpha = 0.55 + charge * 0.45;
    ctx.beginPath();
    ctx.arc(44, -88, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'surge') {
    const charge = sf < 11 ? sf / 11 : 1;
    const glowR = 14 + charge * 14;
    drawLimb(ctx, 0, -100, 30, -92);
    drawLimb(ctx, 0, -92, 30, -84);
    ctx.fillStyle = '#ffd94d';
    ctx.globalAlpha = 0.6 + charge * 0.4;
    ctx.beginPath();
    ctx.arc(46, -88, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(46, -88, glowR * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'airKick') {
    ctx.strokeStyle = def.cloth;
    ctx.lineWidth = 13;
    drawLimb(ctx, 6, -62, 44, -30);
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.ellipse(48, -28, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 11;
    drawLimb(ctx, 0, -100, -14, -84);
    return;
  }
  if (fighter.state === 'hit' || fighter.state === 'dizzy') {
    // Arms flung back.
    drawLimb(ctx, 0, -100, -26, -92);
    drawLimb(ctx, 0, -92, -24, -76);
    return;
  }
  // Idle / walk guard: fists up.
  const guardBob = Math.sin(frame * 0.06 + fighter.side * 2) * 2;
  drawLimb(ctx, 0, -100, 22, -96 + guardBob);
  drawLimb(ctx, 0, -92, 18, -80 + guardBob);
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(26, -96 + guardBob, 7, 0, Math.PI * 2);
  ctx.arc(22, -80 + guardBob, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawFighterKo(ctx, fighter) {
  // Lying flat, stars circling.
  ctx.rotate(fighter.facing * 0.06);
  ctx.fillStyle = fighter.def.primary;
  roundRect(ctx, -58, -16, 116, 30, 10);
  ctx.fill();
  ctx.fillStyle = fighter.def.skin;
  ctx.beginPath();
  ctx.arc(-68, -2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fighter.def.hair;
  ctx.beginPath();
  ctx.arc(-70, -8, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  for (let i = 0; i < 3; i++) {
    const a = (fighter.stateFrame * 0.08 + (i * Math.PI * 2) / 3);
    const sx = -68 + Math.cos(a) * 26;
    const sy = -30 + Math.sin(a) * 8;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawProjectiles(ctx, projectiles, frame) {
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
    const surge = p.moveKind === 'surge';
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, p.size * 2.2);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.35, surge ? '#ffd94d' : p.def.projectile);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = surge ? '#ffd94d' : p.def.secondary;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = p.kind === 'ember' ? alpha * 0.8 : alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHealthBar(ctx, x, y, w, fighter, alignRight) {
  const ratio = Math.max(0, fighter.hp / MAX_HEALTH);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 4, y - 4, w + 8, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#3a1020';
  ctx.fillRect(x, y, w, 18);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, ratio > 0.5 ? '#7ee787' : ratio > 0.25 ? '#ffb347' : '#ff5a2a');
  grad.addColorStop(1, ratio > 0.5 ? '#2fbf71' : ratio > 0.25 ? '#ff7a1a' : '#d21f1f');
  ctx.fillStyle = grad;
  if (alignRight) ctx.fillRect(x + w * (1 - ratio), y, w * ratio, 18);
  else ctx.fillRect(x, y, w * ratio, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  if (alignRight) ctx.fillRect(x + w * (1 - ratio) - 2, y, 2, 18);
  else ctx.fillRect(x + w * ratio, y, 2, 18);
  ctx.font = 'bold 20px sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 4;
  if (alignRight) {
    ctx.textAlign = 'right';
    ctx.fillText(fighter.def.name + '  ·  ' + fighter.def.title, x + w, y - 8);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(fighter.def.name + '  ·  ' + fighter.def.title, x, y - 8);
  }
  ctx.restore();
}

function drawRoundPips(ctx, cx, y, wins, color) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 26, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawSurgeMeter(ctx, x, y, fighter, alignRight) {
  const w = 200;
  const ratio = Math.max(0, Math.min(1, fighter.surge / SURGE_MAX));
  const ready = fighter.surge >= SURGE_MAX;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(alignRight ? x - w : x, y, w, 10);
  const grad = ctx.createLinearGradient(alignRight ? x - w : x, y, alignRight ? x : x + w, y);
  grad.addColorStop(0, '#8a6d1f');
  grad.addColorStop(1, '#ffd94d');
  ctx.fillStyle = ready ? '#ffd94d' : grad;
  const fillW = w * ratio;
  ctx.fillRect(alignRight ? x - fillW : x, y, fillW, 10);
  ctx.strokeStyle = ready ? '#ffffff' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(alignRight ? x - w : x, y, w, 10);
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = ready ? '#ffd94d' : 'rgba(255,255,255,0.85)';
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillText(ready ? 'SURGE READY — SPECIAL IS SUPER' : 'SURGE ' + Math.floor(fighter.surge), alignRight ? x : x, y + 24);
  ctx.restore();
}

function drawCooldownMeter(ctx, x, y, fighter, alignRight) {
  const w = 150;
  const ready = fighter.specialCooldown <= 0;
  const ratio = ready ? 1 : 1 - fighter.specialCooldown / MOVE_DEFS.special.cooldown;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(alignRight ? x - w : x, y, w, 8);
  ctx.fillStyle = ready ? fighter.def.projectile : 'rgba(255,255,255,0.35)';
  const fillW = w * ratio;
  ctx.fillRect(alignRight ? x - fillW : x, y, fillW, 8);
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillText(ready ? fighter.def.projectileName.toUpperCase() + ' READY' : 'SPECIAL…', alignRight ? x : x, y + 22);
  ctx.restore();
}

function drawHud(ctx, game) {
  const [p1, p2] = game.fighters;
  drawHealthBar(ctx, 40, 56, 480, p1, false);
  drawHealthBar(ctx, 760, 56, 480, p2, true);
  // Timer.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(640, 66, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2a65a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timerFrames / 60))), 640, 68);
  ctx.restore();
  // Round pips under each bar.
  drawRoundPips(ctx, 56, 102, p1.roundsWon, p1.def.primary);
  drawRoundPips(ctx, 1198, 102, p2.roundsWon, p2.def.primary);
  // Surge meters, then special cooldown meters.
  drawSurgeMeter(ctx, 40, 116, p1, false);
  drawSurgeMeter(ctx, 1240, 116, p2, true);
  drawCooldownMeter(ctx, 40, 148, p1, false);
  drawCooldownMeter(ctx, 1240, 148, p2, true);
  // Combo counter.
  ctx.save();
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 6;
  if (p1.combo >= 2) ctx.fillText(p1.combo + ' HITS!', 40, 196);
  ctx.textAlign = 'right';
  if (p2.combo >= 2) ctx.fillText(p2.combo + ' HITS!', 1240, 196);
  ctx.restore();
  // Controls reminder, small.
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · J sweep · K uppercut · H special', 40, 214);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · N sweep · M uppercut · / special', 1240, 214);
  // Stage and mode, bottom centre.
  const stage = STAGE_DEFS.find((s) => s.id === game.stage) || STAGE_DEFS[0];
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name + '  ·  ' + (game.mode === 'cpu' ? 'VS CPU (' + AI_DIFFICULTIES[game.difficulty].name + ')' : 'VS PLAYER'), 640, 706);
}

function drawFeatToasts(ctx, game) {
  const toasts = game.featState.toasts.filter((t) => t.until > game.frame);
  for (let i = 0; i < toasts.length; i++) {
    const t = toasts[i];
    const fade = Math.min(1, (t.until - game.frame) / 40);
    const y = 240 + i * 40;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const label = '★ FEAT: ' + t.name + ' — ' + t.desc;
    ctx.font = 'bold 16px sans-serif';
    const w = ctx.measureText(label).width + 28;
    roundRect(ctx, 640 - w / 2, y - 20, w, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 640, y - 3);
    ctx.restore();
  }
}

function drawCenterBanner(ctx, text, subtext, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = color || '#ffd94d';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText(text, 640, 300);
  if (subtext) {
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(subtext, 640, 372);
  }
  ctx.restore();
}

function drawButton(ctx, rect, label, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#ff8c1a' : '#e85d1f';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe6b0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rect.x + 12, rect.y + 6);
  ctx.lineTo(rect.x + rect.w - 12, rect.y + 6);
  ctx.moveTo(rect.x + 12, rect.y + rect.h - 6);
  ctx.lineTo(rect.x + rect.w - 12, rect.y + rect.h - 6);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawTitleScreen(ctx, game, frame, hoverStart) {
  drawBackground(ctx, frame, 'shrine');
  // Title.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 88px sans-serif';
  ctx.fillText('EMBER CLASH II', 640, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('— Duel at the Twilight Shrine —', 640, 196);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('4 fighters · 24 moves · 3 stages · Surge · Parry · Clash · CPU ladder · 12 feats', 640, 234);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('Kira, Rann, Sable and Oka fight for the shrine. Best of three rounds.', 640, 264);
  ctx.restore();

  // Fighters posing on the title screen, clear of the button and panel.
  const kira = game.fighters[0];
  const oka = game.fighters[1];
  kira.x = 225;
  oka.x = 1055;
  kira.facing = 1;
  oka.facing = -1;
  kira.state = 'idle';
  oka.state = 'idle';
  drawFighter(ctx, kira, frame);
  drawFighter(ctx, oka, frame);

  // Versus badge.
  ctx.save();
  ctx.fillStyle = '#e85d1f';
  ctx.beginPath();
  ctx.arc(640, 462, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe6b0';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 640, 464);
  ctx.restore();

  // Start button: leads to the fighter select screen.
  drawButton(ctx, game.startButton, '▶  CHOOSE FIGHTERS', hoverStart);

  // Controls panel, centred between the two posing fighters.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 340, 596, 600, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAYER 1 — KIRA, the Ember Blade', 640, 622);
  ctx.fillText('PLAYER 2 — OKA, the Mountain Breaker', 640, 646);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('F jab · G kick · J sweep · K uppercut · H special · kick in the air: dive kick', 640, 668);
  ctx.fillText('Block just before a hit lands to Parry. Fill Surge for a golden super.', 640, 684);
  ctx.restore();
}

function drawFighterCard(ctx, x, y, w, h, def, tag, selected, frame) {
  ctx.save();
  ctx.fillStyle = selected ? 'rgba(255,217,77,0.16)' : 'rgba(0,0,0,0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffd94d' : def.primary;
  ctx.lineWidth = selected ? 4 : 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 7);
  ctx.lineTo(x + w - 14, y + 7);
  ctx.moveTo(x + 14, y + h - 7);
  ctx.lineTo(x + w - 14, y + h - 7);
  ctx.stroke();
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = def.primary;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(tag, x + 18, y + 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(def.name, x + 18, y + 68);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = def.secondary;
  ctx.fillText(def.title, x + 18, y + 96);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(def.blurb, x + 18, y + 122);
  // Speed / power bars.
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('SPEED', x + 18, y + 150);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + 90, y + 140, 150, 10);
  ctx.fillStyle = def.primary;
  ctx.fillRect(x + 90, y + 140, 150 * (def.speed / 5.2), 10);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('POWER', x + 18, y + 172);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + 90, y + 162, 150, 10);
  ctx.fillStyle = def.secondary;
  ctx.fillRect(x + 90, y + 162, 150 * (def.damageMul / 1.25), 10);
  // Mini fighter posing at the card's foot.
  const mini = {
    def,
    x: x + w - 110,
    y: y + h - 8,
    facing: tag === 'PLAYER 1' ? 1 : -1,
    side: 0,
    state: 'idle',
    stateFrame: 0,
    walkPhase: 0,
    hitFlash: 0,
    parryFlash: 0,
    onGround: true,
    attackKind: null,
    blocking: false,
  };
  drawFighter(ctx, mini, frame);
  ctx.restore();
}

function drawSelectScreen(ctx, game, frame) {
  drawBackground(ctx, frame, game.select.stage);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 78);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.fillText('P1: A/D fighter · P2: ←/→ fighter · W/S stage · Q mode · E difficulty · Enter: FIGHT', 640, 112);
  ctx.restore();

  const p1Def = FIGHTER_DEFS[game.select.p1];
  const p2Def = FIGHTER_DEFS[game.select.p2];
  const p1Rect = { x: 80, y: 136, w: 480, h: 330 };
  const p2Rect = { x: 720, y: 136, w: 480, h: 330 };
  drawFighterCard(ctx, p1Rect.x, p1Rect.y, p1Rect.w, p1Rect.h, p1Def, 'PLAYER 1', true, frame);
  drawFighterCard(ctx, p2Rect.x, p2Rect.y, p2Rect.w, p2Rect.h, p2Def, game.select.mode === 'cpu' ? 'CPU RIVAL' : 'PLAYER 2', true, frame);

  // Versus badge between the cards.
  ctx.save();
  ctx.fillStyle = '#e85d1f';
  ctx.beginPath();
  ctx.arc(640, 300, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe6b0';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 640, 302);
  ctx.restore();

  // Stage strip.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('STAGE', 640, 498);
  ctx.restore();
  const chips = [];
  for (let i = 0; i < STAGE_DEFS.length; i++) {
    const chip = { x: 340 + i * 200, y: 510, w: 180, h: 44 };
    chips.push(chip);
    const stage = STAGE_DEFS[i];
    const sel = game.select.stage === stage.id;
    ctx.save();
    ctx.fillStyle = sel ? '#ffd94d' : 'rgba(0,0,0,0.55)';
    roundRect(ctx, chip.x, chip.y, chip.w, chip.h, 10);
    ctx.fill();
    ctx.fillStyle = sel ? '#1c1020' : '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stage.name, chip.x + chip.w / 2, chip.y + chip.h / 2 + 1);
    ctx.restore();
  }

  // Mode + difficulty row.
  const modeLabel = game.select.mode === 'cpu'
    ? 'MODE: VS CPU (' + AI_DIFFICULTIES[game.select.difficulty].name + ')'
    : 'MODE: VS PLAYER — two humans, one keyboard';
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, 390, 566, 500, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(modeLabel, 640, 585);
  ctx.restore();

  drawButton(ctx, game.selectButton, '▶  START DUEL', game.selectHover);
  game.selRects = {
    p1Card: p1Rect,
    p2Card: p2Rect,
    stageChips: chips,
    modeRect: { x: 390, y: 566, w: 500, h: 36 },
    start: game.selectButton,
  };
}

function drawRoundEnd(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  if (game.roundResult === 'draw') {
    drawCenterBanner(ctx, 'DRAW', 'No one takes this round — fight again!', '#ffffff');
  } else if (game.roundResult) {
    drawCenterBanner(ctx, 'K.O.!', game.roundResult.def.name + ' takes round ' + game.roundNumber, game.roundResult.def.primary);
  }
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Next round begins shortly…', 640, 420);
  ctx.restore();
}

function drawMatchEnd(ctx, game, hoverRematch) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  const winner = game.matchWinner;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText(winner.def.name + ' WINS THE SHRINE!', 640, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(winner.def.title + ' · ' + winner.roundsWon + ' – ' + (winner === game.fighters[0] ? game.fighters[1].roundsWon : game.fighters[0].roundsWon) + ' rounds', 640, 200);
  ctx.restore();

  // Feats unlocked this match.
  const unlocked = FEAT_DEFS.filter((f) => game.featState.unlocked[f.id]);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('FEATS UNLOCKED — ' + unlocked.length + ' / ' + FEAT_DEFS.length, 640, 258);
  ctx.font = '17px sans-serif';
  for (let i = 0; i < unlocked.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = col === 0 ? 'right' : 'left';
    ctx.fillText('★ ' + unlocked[i].name + ' — ' + unlocked[i].desc, col === 0 ? 620 : 660, 292 + row * 26);
  }
  ctx.restore();

  drawButton(ctx, game.rematchButton, '↻  REMATCH', hoverRematch);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press Enter or click REMATCH to fight again', 640, 560);
  ctx.restore();
}
