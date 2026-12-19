function getMushMachineTiers(floor) {
  return floor === 2 ? MUSH_MACHINES_F2 : MUSH_MACHINES_F1;
}

// 10 bespoke, grounded animations tailored individually to each of the 10 Lò Luyện Nấm (zero bobbing!)
function drawMushMachineEffects(mf, lv, mx, my, spec, t) {
  const cy = my - 10; // Sprite center Y
  ctx.save();

  // Helper: 4-point crisp starlight sparkle
  const drawStar4 = (sx, sy, r, col, alpha) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.quadraticCurveTo(sx, sy, sx + r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + r);
    ctx.quadraticCurveTo(sx, sy, sx - r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - r);
    ctx.fill();
    ctx.restore();
  };

  if (mf === 1 && lv === 1) {
    // 1. Lò Luyện Nấm Sơ Cấp: Flickering firebox flame + rising embers + dual exhaust steam puffs + spinning gear glint
    const fPulse = 0.65 + 0.35 * Math.sin(t * 14) * Math.cos(t * 6.3);
    const fg = ctx.createRadialGradient(mx - 23, cy + 12, 2, mx - 23, cy + 12, 24);
    fg.addColorStop(0, `rgba(255, 240, 140, ${0.72 * fPulse})`);
    fg.addColorStop(0.5, `rgba(255, 130, 30, ${0.42 * fPulse})`);
    fg.addColorStop(1, "rgba(255, 80, 10, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(mx - 23, cy + 12, 24, 0, Math.PI * 2); ctx.fill();

    // Rising furnace sparks/embers from firebox
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.9 + i * 0.17) % 1;
      const ex = mx - 24 + Math.sin(t * 5 + i * 2.1) * 9 - p * 8;
      const ey = cy + 12 - p * 34;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,220,90,${(1 - p) * 0.95})` : `rgba(255,120,40,${(1 - p) * 0.9})`;
      ctx.beginPath(); ctx.arc(ex, ey, 1.8 * (1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
    }
    // Dual exhaust steam puffs from left & right metal pipes
    const pipes = [[mx - 26, cy - 30], [mx + 18, cy - 22]];
    for (let pi = 0; pi < pipes.length; pi++) {
      const [px, py] = pipes[pi];
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.55 + i * 0.25 + pi * 0.13) % 1;
        const sx = px + Math.sin(p * 4 + i) * 5 + (pi === 0 ? -p * 7 : p * 8);
        const sy = py - p * 32;
        ctx.fillStyle = `rgba(235, 242, 248, ${(1 - p) * 0.42})`;
        ctx.beginPath(); ctx.arc(sx, sy, 3.5 + p * 7, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Spinning golden gear highlight ticks on right side
    ctx.save();
    ctx.translate(mx + 39, cy + 20);
    ctx.rotate(t * 2.1);
    ctx.strokeStyle = "rgba(255, 242, 150, 0.72)";
    ctx.lineWidth = 1.6;
    for (let g = 0; g < 6; g++) {
      const a = (g / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.stroke();
    }
    ctx.restore();

  } else if (mf === 1 && lv === 2) {
    // 2. Xưởng Giả Kim Rừng Nấm: Twin curling alchemical smoke plumes + bubbling cyan alchemy reactor
    const chimneys = [[mx - 31, cy - 48], [mx - 19, cy - 55]];
    for (let ci = 0; ci < chimneys.length; ci++) {
      const [cx0, cy0] = chimneys[ci];
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.48 + i * 0.2 + ci * 0.1) % 1;
        const sx = cx0 + Math.sin(p * 5 + i + ci) * 6 + p * 7;
        const sy = cy0 - p * 38;
        ctx.fillStyle = `rgba(220, 245, 255, ${(1 - p) * 0.45})`;
        ctx.beginPath(); ctx.arc(sx, sy, 3.2 + p * 7.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Pulsing cyan alchemy boiler on lower-right
    const cPulse = 0.7 + 0.3 * Math.sin(t * 4.5);
    const cg = ctx.createRadialGradient(mx + 22, cy + 25, 2, mx + 22, cy + 25, 22);
    cg.addColorStop(0, `rgba(120, 255, 255, ${0.62 * cPulse})`);
    cg.addColorStop(1, "rgba(40, 210, 255, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(mx + 22, cy + 25, 22, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.85 + i * 0.16) % 1;
      const bx = mx + 15 + ((i * 7) % 14) + Math.sin(t * 6 + i) * 2;
      const by = cy + 32 - p * 22;
      ctx.strokeStyle = `rgba(190, 255, 255, ${(1 - p) * 0.85})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(bx, by, 1.5 + (i % 2), 0, Math.PI * 2); ctx.stroke();
    }

  } else if (mf === 1 && lv === 3) {
    // 3. Nhà Kính Pha Lê Hoàng Kim: Golden lotus sunbeam rays + shimmering glass prism glints + rising golden pollen
    const lg = ctx.createRadialGradient(mx + 2, cy - 48, 3, mx + 2, cy - 48, 34);
    lg.addColorStop(0, `rgba(255, 245, 160, ${0.55 + 0.25 * Math.sin(t * 3.2)})`);
    lg.addColorStop(1, "rgba(255, 210, 70, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(mx + 2, cy - 48, 34, 0, Math.PI * 2); ctx.fill();
    // Rising golden pollen motes & starlight
    for (let i = 0; i < 8; i++) {
      const p = (t * 0.42 + i * 0.125) % 1;
      const px = mx + Math.sin(t * 2.2 + i * 1.7) * 34;
      const py = cy + 6 - p * 74;
      drawStar4(px, py, 2.5 + (i % 3) * 1.1, i % 2 === 0 ? "#fff59d" : "#a5f3fc", Math.sin(p * Math.PI) * 0.92);
    }
    // Soft sunbeam sweep across glass dome
    const sweep = ((t * 0.45) % 1);
    const sx = mx - 46 + sweep * 92;
    ctx.strokeStyle = `rgba(255, 255, 220, ${Math.sin(sweep * Math.PI) * 0.45})`;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx - 6, cy - 12); ctx.lineTo(sx + 6, cy + 16); ctx.stroke();

  } else if (mf === 1 && lv === 4) {
    // 4. Tháp Luyện Đan Lục Bảo: Spinning golden astrolabe ring + bubbling emerald vat + glowing emerald core
    const ax = mx + 34, ay = cy - 36;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.strokeStyle = "rgba(255, 232, 110, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.rotate(t * 1.8);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-t * 3.1);
    ctx.strokeStyle = "rgba(130, 255, 190, 0.8)";
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, Math.PI / 3, 0, Math.PI * 2); ctx.stroke();
    const orbX = Math.cos(t * 3.4) * 14, orbY = Math.sin(t * 3.4) * 6;
    ctx.fillStyle = "#fff59d";
    ctx.beginPath(); ctx.arc(orbX, orbY, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Bubbling emerald elixir in left-side vat
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.9 + i * 0.16) % 1;
      const bx = mx - 35 + Math.sin(t * 5 + i * 2) * 5;
      const by = cy + 16 - p * 26;
      ctx.fillStyle = `rgba(110, 255, 165, ${(1 - p) * 0.85})`;
      ctx.beginPath(); ctx.arc(bx, by, 1.8 + (i % 2) * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    // Central emerald core pulse
    const eg = ctx.createRadialGradient(mx + 2, cy + 18, 2, mx + 2, cy + 18, 20);
    eg.addColorStop(0, `rgba(90, 255, 150, ${0.42 + 0.25 * Math.sin(t * 4)})`);
    eg.addColorStop(1, "rgba(40, 220, 110, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.arc(mx + 2, cy + 18, 20, 0, Math.PI * 2); ctx.fill();

  } else if (mf === 1 && lv === 5) {
    // 5. Thánh Điện Sen Hoàng Kim: Sacred golden-emerald light beam from lotus crown + 3 crystal spire glints + floating petals
    const beamH = 62 + Math.sin(t * 2.6) * 8;
    const bg = ctx.createLinearGradient(mx, cy - 48, mx, cy - 48 - beamH);
    bg.addColorStop(0, "rgba(255, 245, 145, 0.55)");
    bg.addColorStop(0.5, "rgba(130, 255, 200, 0.24)");
    bg.addColorStop(1, "rgba(255, 245, 145, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(mx - 16, cy - 48);
    ctx.lineTo(mx - 30, cy - 48 - beamH);
    ctx.lineTo(mx + 30, cy - 48 - beamH);
    ctx.lineTo(mx + 16, cy - 48);
    ctx.closePath();
    ctx.fill();

    // 3 crystal obelisk spire diamond glints
    const spires = [[mx - 58, cy - 36], [mx - 1, cy - 12], [mx + 57, cy - 36]];
    spires.forEach(([sx, sy], idx) => {
      const a = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.1 + idx * 1.4));
      drawStar4(sx, sy, 5.5 + a * 3, "#d8ffff", a);
    });
    // Ascending golden lotus energy motes
    for (let i = 0; i < 9; i++) {
      const p = (t * 0.38 + i * 0.11) % 1;
      const ang = t * 1.4 + i * 1.2;
      const px = mx + Math.cos(ang) * (16 + p * 26);
      const py = cy - 34 - p * 56;
      drawStar4(px, py, 2.6 + (i % 2) * 1.4, i % 2 === 0 ? "#ffe96b" : "#8effc8", Math.sin(p * Math.PI) * 0.95);
    }

  } else if (mf === 2 && lv === 1) {
    // 6. Lò Bào Tử Nấm Đêm: Bubbling neon-magenta cauldron + curling violet potion steam + copper chimney puffs
    const cx0 = mx + 30, cy0 = cy + 36;
    const pg = ctx.createRadialGradient(cx0, cy0, 2, cx0, cy0, 18);
    pg.addColorStop(0, `rgba(255, 110, 245, ${0.58 + 0.25 * Math.sin(t * 5.2)})`);
    pg.addColorStop(1, "rgba(180, 60, 255, 0)");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(cx0, cy0, 18, 0, Math.PI * 2); ctx.fill();
    // Rising neon-pink bubbles from cauldron
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.8 + i * 0.17) % 1;
      const bx = cx0 + Math.sin(t * 4.5 + i * 1.9) * 8;
      const by = cy0 - p * 34;
      ctx.strokeStyle = `rgba(255, 175, 255, ${(1 - p) * 0.9})`;
      ctx.fillStyle = `rgba(240, 100, 255, ${(1 - p) * 0.4})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(bx, by, 2 + (1 - p) * 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Lavender spore smoke puffs from upper-right copper chimney
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.46 + i * 0.2) % 1;
      const sx = mx + 25 + Math.sin(p * 4.5 + i) * 6 + p * 8;
      const sy = cy - 44 - p * 34;
      ctx.fillStyle = `rgba(225, 185, 255, ${(1 - p) * 0.48})`;
      ctx.beginPath(); ctx.arc(sx, sy, 3.5 + p * 7, 0, Math.PI * 2); ctx.fill();
    }

  } else if (mf === 2 && lv === 2) {
    // 7. Xưởng Tinh Chất Nấm Sứa: Flowing cyan pulses along distillation tubes + falling bioluminescent drops + bubbling beakers
    // Falling glowing drops from teal cap (left) & pink cap (right)
    const drips = [[mx - 54, cy - 16, "#5ef2ff"], [mx - 38, cy - 12, "#5ef2ff"], [mx + 50, cy + 4, "#ff9ef5"], [mx + 38, cy + 12, "#7ef7ff"]];
    drips.forEach(([dx, dy, col], idx) => {
      const p = (t * 0.72 + idx * 0.27) % 1;
      const yNow = dy + p * 34;
      ctx.fillStyle = col;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
      ctx.beginPath();
      ctx.ellipse(dx, yNow, 2, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    // Glowing essence pulses traveling down the central cyan distillation tube
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.65 + i * 0.25) % 1;
      const tx = mx - 6 + (p < 0.5 ? p * 22 : 11);
      const ty = cy - 30 + p * 56;
      ctx.fillStyle = `rgba(150, 255, 255, ${Math.sin(p * Math.PI) * 0.95})`;
      ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
    }
    // Bubbling cyan liquid inside the two bottom glass beakers
    const beakers = [[mx - 15, cy + 34], [mx + 12, cy + 40]];
    beakers.forEach(([bx, by], bi) => {
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.95 + i * 0.25 + bi * 0.14) % 1;
        ctx.fillStyle = `rgba(180, 255, 255, ${(1 - p) * 0.85})`;
        ctx.beginPath(); ctx.arc(bx + Math.sin(t * 5 + i) * 4, by - p * 18, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    });

  } else if (mf === 2 && lv === 3) {
    // 8. Đài Thiên Văn Bào Tử Tím: Sweeping starlight telescope beam + twinkling stars + amethyst crystal glow
    const tx = mx + 22, ty = cy - 52;
    const tilt = -0.62 + Math.sin(t * 1.1) * 0.08;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(tilt);
    const bg = ctx.createLinearGradient(0, 0, 68, 0);
    bg.addColorStop(0, "rgba(195, 245, 255, 0.58)");
    bg.addColorStop(0.55, "rgba(210, 140, 255, 0.26)");
    bg.addColorStop(1, "rgba(210, 140, 255, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(68, -22);
    ctx.lineTo(68, 22);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Floating starlight spores drifting inside the telescope beam & around tower
    for (let i = 0; i < 7; i++) {
      const p = (t * 0.4 + i * 0.14) % 1;
      const sx = tx + 8 + p * 48 + Math.sin(t * 3 + i) * 4;
      const sy = ty - 6 - p * 34 + Math.cos(t * 2.5 + i) * 4;
      drawStar4(sx, sy, 2.4 + (i % 3) * 1.1, i % 2 === 0 ? "#e0f7ff" : "#f0abfc", Math.sin(p * Math.PI) * 0.95);
    }
    // Base amethyst crystal shimmer
    drawStar4(mx - 24, cy + 40, 4.5, "#e879f9", 0.4 + 0.5 * Math.sin(t * 3.8));
    drawStar4(mx + 22, cy + 44, 4.2, "#67e8f9", 0.4 + 0.5 * Math.cos(t * 3.4));

  } else if (mf === 2 && lv === 4) {
    // 9. Đình Suối Nguồn Nấm Sứa: Live cascading WATER FOUNTAIN jets ("phun nước") + splashing ripples + pulsing jellyfish dome
    const fx = mx, fy = cy + 28;
    // Expanding concentric glowing water ripples on the fountain basin
    for (let r = 0; r < 3; r++) {
      const p = (t * 0.7 + r * 0.33) % 1;
      ctx.strokeStyle = `rgba(155, 245, 255, ${(1 - p) * 0.72})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(fx, fy + 16, 10 + p * 26, 4 + p * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Central vertical fountain geyser & 2 symmetrical arching water streams!
    const jetH = 26 + Math.sin(t * 7.5) * 3.5;
    const jg = ctx.createLinearGradient(fx, fy + 10, fx, fy - jetH);
    jg.addColorStop(0, "rgba(120, 240, 255, 0.85)");
    jg.addColorStop(0.55, "rgba(255, 165, 245, 0.88)");
    jg.addColorStop(1, "rgba(255, 255, 255, 0.92)");
    ctx.strokeStyle = jg;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(fx, fy + 10); ctx.lineTo(fx, fy - jetH); ctx.stroke();

    // Cascading water droplets arcing left & right into the pool
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const p = (t * 1.15 + i * 0.083) % 1;
      const spread = (11 + (i % 3) * 4.5) * side;
      const dx = fx + spread * p;
      const dy = (fy - jetH + 2) + (p * p * (jetH + 14)) - Math.sin(p * Math.PI) * 10;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 185, 250, ${(1 - p * 0.4) * 0.95})` : `rgba(170, 250, 255, ${(1 - p * 0.4) * 0.95})`;
      ctx.beginPath(); ctx.arc(dx, dy, 2.0, 0, Math.PI * 2); ctx.fill();
    }
    // Soft bioluminescent jellyfish canopy pulse at top
    const jDome = ctx.createRadialGradient(mx, cy - 52, 4, mx, cy - 52, 34);
    jDome.addColorStop(0, `rgba(215, 180, 255, ${0.35 + 0.18 * Math.sin(t * 2.8)})`);
    jDome.addColorStop(1, "rgba(120, 220, 255, 0)");
    ctx.fillStyle = jDome;
    ctx.beginPath(); ctx.ellipse(mx, cy - 52, 36, 20, 0, 0, Math.PI * 2); ctx.fill();

  } else if (mf === 2 && lv === 5) {
    // 10. Cung Điện Nấm Sứa Hoàng Gia: Royal iridescent aurora halo + spiraling stardust ribbons + 4 twinkling crystal spires
    const rx = mx, ry = cy - 42;
    // Shimmering royal aurora ring around iridescent jellyfish dome
    ctx.save();
    ctx.translate(rx, ry);
    const rot = t * 1.1;
    ctx.strokeStyle = `rgba(125, 245, 255, ${0.52 + 0.25 * Math.sin(t * 3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 12, Math.sin(rot) * 0.12, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(245, 145, 255, ${0.46 + 0.22 * Math.cos(t * 2.7)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, -4, 30, 9, -Math.sin(rot) * 0.15, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Rising royal cyan-magenta stardust orbiting upward
    for (let i = 0; i < 10; i++) {
      const p = (t * 0.36 + i * 0.1) % 1;
      const ang = t * 1.9 + i * 1.3;
      const px = mx + Math.cos(ang) * (24 + Math.sin(p * Math.PI) * 20);
      const py = cy + 28 - p * 102;
      drawStar4(px, py, 2.5 + (i % 3) * 1.2, i % 2 === 0 ? "#7ef7ff" : "#f5a3ff", Math.sin(p * Math.PI) * 0.95);
    }
    // 4 twinkling violet spire tips
    const tips = [[mx - 44, cy - 18], [mx - 12, cy - 14], [mx + 14, cy - 16], [mx + 44, cy - 22]];
    tips.forEach(([tx, ty], idx) => {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.5 + idx * 1.5));
      drawStar4(tx, ty, 4.5 + a * 2.5, idx % 2 === 0 ? "#a5f3fc" : "#f0abfc", a);
    });
  }
  ctx.restore();
}

function getMushMachine(floor) {
  if (!STATE.mushMachines) STATE.mushMachines = { 1: { level: 1, x: 205, y: 262, lastCollectAt: 0 }, 2: { level: 1, x: 205, y: 262, lastCollectAt: 0 } };
  return STATE.mushMachines[floor === 2 ? 2 : 1];
}

function openMushMachineModal(floor = STATE.mushroomFloor) {
  SFX.click();
  const mf = floor === 2 ? 2 : 1;
  if(STATE.visitingFriend||!canEnterMushroomFloor(mf))return;
  const tiers = getMushMachineTiers(mf);
  const mm = getMushMachine(mf);
  const render = () => {
    const lv = mm.level;
    const cur = tiers[lv];
    const nxt = tiers[lv + 1] || null;
    const now = Date.now();
    const cdLeft = Math.max(0, Math.ceil((PROGRESSION.machineMs - (now - (mm.lastCollectAt || 0))) / 1000));
    const card = (m, isNext = false) => `
      <div class="upgrade-item${isNext ? ' upgrade-next' : ''}" data-tier="${m.level}">
        <div class="upgrade-level">${isNext ? 'Cấp kế tiếp' : 'Đang dùng'} · Cấp ${m.level}</div>
        <img class="upgrade-art" src="${ASSET_DATA[m.sprite]}" alt="${m.name}" draggable="false" />
        <div class="upgrade-name">${m.name}</div>
        <div class="upgrade-bonus">+${m.bonusGold}% Vàng • +${m.bonusExp}% EXP</div>
      </div>`;
    showModal(`
      <div class="kvtm-modal-header">Lò Luyện Nấm Tầng ${mf} · Cấp ${lv}/5</div>
      <div class="mush-upgrade-view" data-mush-floor="${mf}">
        <div class="upgrade-compare${nxt ? '' : ' single'}">${card(cur)}${nxt ? `<div class="upgrade-arrow" aria-hidden="true">➜</div>${card(nxt,true)}` : ''}</div>
        <div class="mush-production">Sản lượng mỗi 60 phút: <b>+${cur.collectGold.toLocaleString("vi-VN")} Vàng</b> · <b>+${cur.collectFert} Phân Hoàng Kim</b>
          ${cdLeft > 0 ? `<br>Đang nạp năng lượng (${durationText(cdLeft)})` : ''}</div>
        ${nxt ? `<div class="mush-cost">Chi phí: <b>${cur.upgradeGold.toLocaleString("vi-VN")} Vàng</b> + <b>${cur.upgradeClover.toLocaleString("vi-VN")} Cỏ 4 Lá</b></div>` : '<div class="mush-cost"><b>Đã đạt cấp tối đa 5/5 ★</b></div>'}
        <div class="mush-tier-actions">
          <button class="kvtm-btn green" id="btn-mush-collect" ${cdLeft > 0 ? 'disabled' : ''}>${cdLeft > 0 ? 'Đang nạp' : 'Thu năng lượng'}</button>
          ${nxt ? '<button class="kvtm-btn gold" id="btn-mush-upgrade">Nâng cấp</button>' : ''}
        </div>
        <div class="mush-note">${cur.desc}<br>Nhấn giữ kéo trên sân để di chuyển lò.</div>
      </div>
    `, true);

    const btnCol = document.getElementById("btn-mush-collect");
    if (btnCol && cdLeft === 0) {
      btnCol.onclick = () => {
        if(mm.level!==lv||STATE.visitingFriend||!canEnterMushroomFloor(mf)||Date.now()-(mm.lastCollectAt||0)<PROGRESSION.machineMs)return;
        mm.lastCollectAt = Date.now();
        STATE.gold += cur.collectGold;
        STATE.inventory.fert_6 = (STATE.inventory.fert_6 || 0) + cur.collectFert;
        SFX.levelUp();
        addBurst(mm.x, mm.y - 30);
        addFloatText(mm.x, mm.y - 52, `+${cur.collectGold.toLocaleString("vi-VN")} Vàng • +${cur.collectFert} Phân HK`, "#ffe96b");
        updateHUD(); renderDock(); render();
      };
    }
    const btnUp = document.getElementById("btn-mush-upgrade");
    if (btnUp && nxt) {
      btnUp.onclick = () => {
        if(mm.level!==lv||STATE.visitingFriend||!canEnterMushroomFloor(mf))return;
        if (STATE.gold < cur.upgradeGold) { showToast(`Cần ${cur.upgradeGold.toLocaleString("vi-VN")} Vàng để nâng cấp!`); return; }
        if (STATE.clover < cur.upgradeClover) { showToast(`Cần ${cur.upgradeClover} Cỏ 4 Lá để nâng cấp!`); return; }
        STATE.gold -= cur.upgradeGold;
        STATE.clover -= cur.upgradeClover;
        mm.level = nxt.level;
        SFX.levelUp();
        addBurst(mm.x, mm.y - 24);
        addBurst(mm.x - 32, mm.y - 44);
        addBurst(mm.x + 32, mm.y - 44);
        addFloatText(mm.x, mm.y - 68, `Nâng cấp thành công: ${nxt.name}!`, "#ffe96b");
        updateHUD();
        showToast(`Đã nâng cấp Lò Tầng ${mf} lên ${nxt.name} (Cấp ${nxt.level}/5)!`);
        render();
      };
    }
  };
  render();
}

