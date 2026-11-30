// All drawing for Ember Clash: dusk shrine arena, procedural fighters, HUD,
// particles, title screen, round banners and the match-end screen.
// Canvas is 1280x720 and drawn in world coordinates; main.js scales it.

const VIEW_W = 1280;
const VIEW_H = 720;

function drawBackground(ctx, frame, rngFrame) {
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

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fighter.state === 'ko') {
    drawFighterKo(ctx, fighter);
    ctx.restore();
    return;
  }

  const lean = fighter.state === 'walk' ? 0.08 : fighter.state === 'hit' ? -0.22 : 0;
  const crouch = fighter.state === 'block' ? 14 : fighter.state === 'attack' && fighter.attackKind === 'kick' ? 4 : 0;
  ctx.translate(0, -crouch);
  ctx.rotate(lean);

  const legSwing = fighter.state === 'walk' ? Math.sin(fighter.walkPhase) * 14 : 0;
  const airTuck = !fighter.onGround;

  // Back leg, front leg.
  ctx.strokeStyle = def.cloth;
  ctx.lineWidth = 13;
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
  roundRect(ctx, -24, -108, 48, 52, 10);
  ctx.fill();
  ctx.fillStyle = def.secondary;
  ctx.fillRect(-24, -108, 48, 8);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(-24, -62, 48, 8);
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
  // Hair / headband.
  ctx.fillStyle = def.hair;
  ctx.beginPath();
  ctx.arc(2, -128, 17, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fill();
  if (fighter.def.id === 'kira') {
    // Flame tuft.
    ctx.beginPath();
    ctx.moveTo(-8, -140);
    ctx.quadraticCurveTo(2, -164, 14, -142);
    ctx.quadraticCurveTo(6, -146, 2, -138);
    ctx.closePath();
    ctx.fill();
  } else {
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
  }
  // Headband tails.
  ctx.fillStyle = def.secondary;
  ctx.fillRect(-12, -132, 26, 5);
  ctx.beginPath();
  ctx.moveTo(-12, -130);
  ctx.lineTo(-30, -118 + Math.sin(frame * 0.09) * 4);
  ctx.lineTo(-12, -124);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1020';
  ctx.beginPath();
  ctx.arc(12, -122, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Arms depend on the pose.
  drawFighterArms(ctx, fighter, frame);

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
    drawLimb(ctx, 0, -92, 12, -78);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'kick') {
    const ext = sf < 8 ? sf * 6 : sf < 13 ? 50 : 50 - (sf - 13) * 5;
    // Extended leg (drawn as a thick limb with a foot).
    ctx.strokeStyle = def.cloth;
    ctx.lineWidth = 13;
    drawLimb(ctx, 6, -62, 20 + ext, -52);
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.ellipse(24 + ext, -51, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Arms swing back for balance.
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 11;
    drawLimb(ctx, 0, -100, -18, -88);
    drawLimb(ctx, 0, -92, -10, -76);
    return;
  }
  if (fighter.state === 'attack' && fighter.attackKind === 'special') {
    const charge = sf < 13 ? sf / 13 : 1;
    const glowR = 10 + charge * 10;
    // Both palms forward, energy gathering.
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
  if (fighter.state === 'hit') {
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
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, p.size * 2.2);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.35, p.def.projectile);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.def.secondary;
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
  // Frame.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 4, y - 4, w + 8, 26, 6);
  ctx.fill();
  // Back.
  ctx.fillStyle = '#3a1020';
  ctx.fillRect(x, y, w, 18);
  // Fill: green -> amber -> red.
  const hue = ratio > 0.5 ? 100 - (1 - ratio) * 120 : 40 * ratio + 0;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, ratio > 0.5 ? '#7ee787' : ratio > 0.25 ? '#ffb347' : '#ff5a2a');
  grad.addColorStop(1, ratio > 0.5 ? '#2fbf71' : ratio > 0.25 ? '#ff7a1a' : '#d21f1f');
  ctx.fillStyle = grad;
  if (alignRight) ctx.fillRect(x + w * (1 - ratio), y, w * ratio, 18);
  else ctx.fillRect(x, y, w * ratio, 18);
  // Chip line for recent damage.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  if (alignRight) ctx.fillRect(x + w * (1 - ratio) - 2, y, 2, 18);
  else ctx.fillRect(x + w * ratio, y, 2, 18);
  // Name.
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
  return hue;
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
  // Special cooldown meters.
  drawCooldownMeter(ctx, 40, 116, p1);
  drawCooldownMeter(ctx, 1240, 116, p2, true);
  // Controls reminder, small.
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H special', 40, 152);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · / special', 1240, 152);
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
  drawBackground(ctx, frame, 0);
  // Title.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('EMBER CLASH', 640, 168);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('— Duel at the Twilight Shrine —', 640, 218);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('A two-player fighting game. Best of three rounds. First to two round wins takes the shrine.', 640, 258);
  ctx.restore();

  // Fighters posing on the title screen, clear of the button and panel.
  const kira = game.fighters[0];
  const rann = game.fighters[1];
  kira.x = 225;
  rann.x = 1055;
  kira.facing = 1;
  rann.facing = -1;
  kira.state = 'idle';
  rann.state = 'idle';
  drawFighter(ctx, kira, frame);
  drawFighter(ctx, rann, frame);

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

  // Start button.
  drawButton(ctx, game.startButton, '▶  START FIGHT', hoverStart);

  // Controls panel, centred between the two posing fighters.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 340, 596, 600, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAYER 1 — KIRA, the Ember Blade', 640, 622);
  ctx.fillText('PLAYER 2 — RANN, the Storm Fist', 640, 646);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('A / D move · W jump · S block · F jab · G kick · H special', 640, 668);
  ctx.fillText('← / → move · ↑ jump · ↓ block · , jab · . kick · / special', 640, 684);
  ctx.restore();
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
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(winner.def.name + ' WINS THE SHRINE!', 640, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(winner.def.title + ' · ' + winner.roundsWon + ' – ' + (winner === game.fighters[0] ? game.fighters[1].roundsWon : game.fighters[0].roundsWon) + ' rounds', 640, 262);
  ctx.restore();
  drawButton(ctx, game.rematchButton, '↻  REMATCH', hoverRematch);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press Enter or click REMATCH to fight again', 640, 560);
  ctx.restore();
}
