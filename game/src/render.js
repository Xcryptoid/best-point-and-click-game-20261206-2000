// The painter: every pixel of The Last Light is drawn here, on one canvas, from
// the world's state. A dusk-lit keeper's room — storm window, desk lamp, brass
// key, lamp-room door, Mara in her red scarf, Barnaby on the sill — then the
// dialogue bar and the inventory strip every screenshot must show.

import { DIALOGUE, FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, UI_FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(test).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line !== '') lines.push(line);
    return lines.slice(0, 2);
  }

  function drawWall() {
    const g = ctx.createLinearGradient(0, 0, 0, 660);
    g.addColorStop(0, PALETTE.wall);
    g.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, 664);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 596, FIELD.width, 124);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let y = 620; y <= 700; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 588, FIELD.width, 10);
  }

  function drawStormWindow(state) {
    const x = 480, y = 55, w = 345, h = 365;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.quadraticCurveTo(x + w / 2, y - 55, x + w, y + 60);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.clip();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, PALETTE.storm);
    sky.addColorStop(0.55, PALETTE.glass);
    sky.addColorStop(1, PALETTE.sea);
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#0a1218';
    ctx.beginPath();
    ctx.moveTo(x, y + 300);
    for (let i = 0; i <= 8; i += 1) ctx.lineTo(x + (i * w) / 8, y + 300 - Math.sin(i * 1.7) * 14);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.rain;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.55;
    for (const drop of state.rain) {
      if (drop.x < x || drop.x > x + w || drop.y < y || drop.y > y + h) continue;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - drop.len * 0.18, drop.y - drop.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.quadraticCurveTo(x + w / 2, y - 55, x + w, y + 60);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + 210);
    ctx.lineTo(x + w, y + 210);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x - 18, y + h - 6, w + 36, 16);
  }

  function drawCat(state) {
    const bob = Math.sin(state.flicker * 1.4) * 1.5;
    ctx.save();
    ctx.translate(605, 415 + bob);
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(38, -26, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.catDark;
    ctx.beginPath();
    ctx.moveTo(24, -40);
    ctx.lineTo(30, -58);
    ctx.lineTo(38, -42);
    ctx.closePath();
    ctx.moveTo(44, -42);
    ctx.lineTo(52, -58);
    ctx.lineTo(56, -40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-48, 8);
    ctx.quadraticCurveTo(-78, -6 + Math.sin(state.flicker * 1.4) * 8, -62, -26);
    ctx.stroke();
    ctx.fillStyle = '#d8c9a8';
    ctx.beginPath();
    ctx.arc(44, -28, 2.4, 0, Math.PI * 2);
    ctx.arc(52, -28, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMara(state) {
    const bob = Math.sin(state.flicker * 2) * 2;
    ctx.save();
    ctx.translate(895, 0);
    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(-34, 300 + bob);
    ctx.lineTo(34, 300 + bob);
    ctx.lineTo(48, 560);
    ctx.lineTo(-48, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(0, 268 + bob, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(0, 252 + bob, 24, Math.PI, 0);
    ctx.arc(-18, 246 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.scarf;
    ctx.fillRect(-26, 288 + bob, 52, 12);
    ctx.beginPath();
    ctx.moveTo(8, 300 + bob);
    ctx.lineTo(26, 348 + bob);
    ctx.lineTo(12, 352 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 330 + bob);
    ctx.lineTo(-58, 420 + bob);
    ctx.stroke();
    ctx.restore();
  }

  function drawDesk(state) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(90, 470, 290, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(104, 486, 14, 110);
    ctx.fillRect(352, 486, 14, 110);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(120, 440, 90, 30);
    ctx.fillStyle = '#d8c9a8';
    ctx.fillRect(128, 446, 74, 18);
    const flame = 6 + Math.sin(state.flicker * 6) * 1.6;
    if (!state.hasOil) {
      const glow = ctx.createRadialGradient(245, 400, 4, 245, 400, 90);
      glow.addColorStop(0, 'rgba(255, 184, 77, 0.45)');
      glow.addColorStop(1, 'rgba(255, 184, 77, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(245, 400, 90, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(245, 438, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(241, 396, 8, 44);
    ctx.beginPath();
    ctx.moveTo(225, 396);
    ctx.lineTo(265, 396);
    ctx.lineTo(256, 372);
    ctx.lineTo(234, 372);
    ctx.closePath();
    ctx.fill();
    if (!state.hasOil) {
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.ellipse(245, 360, flame * 0.55, flame, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('logbook, 1987 — 2026', 120, 530);
  }

  function drawDoor(state) {
    const x = 1000, y = 135, w = 185, h = 430;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
    if (state.doorOpen) {
      ctx.fillStyle = '#0c0a08';
      ctx.fillRect(x, y, w, h);
      drawLens(state, x + w / 2, y + 190);
      ctx.fillStyle = PALETTE.wood;
      ctx.save();
      ctx.translate(x + 14, y + 10);
      ctx.transform(1, 0, -0.35, 1, 0, 0);
      ctx.fillRect(0, 0, 26, h - 20);
      ctx.restore();
    } else {
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.lineWidth = 3;
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + (i * w) / 4, y);
        ctx.lineTo(x + (i * w) / 4, y + h);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.glass;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 120, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 120, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 42, y + 120);
      ctx.lineTo(x + w / 2 + 42, y + 120);
      ctx.moveTo(x + w / 2, y + 78);
      ctx.lineTo(x + w / 2, y + 162);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(x + w - 26, y + 300, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!state.hasKey) {
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(978, 210);
      ctx.lineTo(978, 232);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(978, 244, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(974, 250, 7, 26);
      ctx.fillRect(981, 262, 10, 5);
      ctx.fillRect(981, 271, 8, 5);
    }
  }

  function drawLens(state, cx, cy) {
    if (state.lensLit) {
      const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 120);
      glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
      glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.beamAngle);
      ctx.fillStyle = PALETTE.beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(420, -70);
      ctx.lineTo(420, 70);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    for (const r of [64, 46, 28]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = state.lensLit ? PALETTE.lensGlow : '#3a3a34';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOilCan(x, y, selected) {
    ctx.save();
    ctx.translate(x, y);
    if (selected) {
      ctx.strokeStyle = PALETTE.speaker;
      ctx.lineWidth = 3;
      ctx.strokeRect(-6, -6, 64, 52);
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.roundRect(0, 8, 40, 30, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(40, 14);
    ctx.lineTo(54, 6);
    ctx.lineTo(54, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(12, 8, 10, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawKeyIcon(x, y, selected) {
    ctx.save();
    ctx.translate(x, y);
    if (selected) {
      ctx.strokeStyle = PALETTE.speaker;
      ctx.lineWidth = 3;
      ctx.strokeRect(-6, -6, 64, 52);
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(14, 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(22, 18, 30, 7);
    ctx.fillRect(44, 25, 6, 10);
    ctx.fillRect(34, 25, 6, 8);
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 72, 694);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    ctx.strokeRect(180, 668, 104, 40);
    ctx.strokeRect(300, 668, 104, 40);
    if (state.hasOil) drawOilCan(196, 672, state.selected === 'oil');
    if (state.hasKey) drawKeyIcon(316, 672, state.selected === 'key');
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.textAlign = 'right';
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}  ·  ${state.clicks} clicks`, 1212, 694);
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
    ctx.fillStyle = PALETTE.speaker;
    ctx.font = `bold 19px ${UI_FONT}`;
    ctx.textAlign = 'left';
    const lines = wrapText(state.dialogue, DIALOGUE.w - 36);
    if (lines.length > 1) {
      // Two lines: speaker up top, both lines in larger type so nothing overlaps.
      // The bar is 80 tall now, so the lines sit on baselines +50/+73.
      ctx.fillText(state.speaker, DIALOGUE.x + 18, DIALOGUE.y + 25);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `20px ${FONT}`;
      ctx.fillText(lines[0], DIALOGUE.x + 18, DIALOGUE.y + 50);
      ctx.fillText(lines[1], DIALOGUE.x + 18, DIALOGUE.y + 73);
    } else {
      ctx.fillText(state.speaker, DIALOGUE.x + 18, DIALOGUE.y + 28);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `24px ${FONT}`;
      ctx.fillText(lines[0], DIALOGUE.x + 18, DIALOGUE.y + 60);
    }
  }

  function drawHover(state) {
    const name = state.hover || state.focus;
    if (!name || state.won) return;
    const r = HOTSPOTS[name];
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 193, 90, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
    ctx.setLineDash([]);
    if (state.mouse) {
      ctx.font = `bold 15px ${UI_FONT}`;
      const label = r.label;
      const w = ctx.measureText(label).width + 20;
      let lx = Math.min(state.mouse.x + 16, FIELD.width - w - 8);
      let ly = Math.max(state.mouse.y - 34, 8);
      ctx.fillStyle = 'rgba(20, 14, 10, 0.9)';
      ctx.fillRect(lx, ly, w, 26);
      ctx.fillStyle = PALETTE.speaker;
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 10, ly + 18);
    }
    ctx.restore();
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 84px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LAST LIGHT', FIELD.width / 2, 240);
    ctx.fillStyle = PALETTE.speaker;
    ctx.font = `italic 26px ${FONT}`;
    ctx.fillText('a lighthouse story in one night', FIELD.width / 2, 290);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `18px ${UI_FONT}`;
    // The body sits above Barnaby: his ears reach y≈355, so the second line
    // ends at 348 and nothing runs behind the cat.
    ctx.fillText('Mara keeps the light for one last night. Click the room —', FIELD.width / 2, 322);
    ctx.fillText('find the oil, find the key, and light the lens before the ship comes.', FIELD.width / 2, 348);
    const pulse = 0.65 + Math.sin(state.flicker * 3) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 24px ${UI_FONT}`;
    ctx.fillText('— click anywhere to begin —', FIELD.width / 2, 480);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillText('Mouse to explore · Tab cycles the room · Enter uses · Esc pauses', FIELD.width / 2, 540);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 56px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Paused', FIELD.width / 2, 340);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `20px ${UI_FONT}`;
    ctx.fillText('Esc or click to carry on — the storm waits for no one.', FIELD.width / 2, 386);
  }

  function drawWin(state, stars) {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.35)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // A dark band behind the text so it reads over the cat, the window and Mara.
    ctx.fillStyle = 'rgba(12, 9, 7, 0.62)';
    roundRect(220, 196, 840, 252, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.lensGlow;
    ctx.font = `bold 72px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT TURNS', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 24px ${FONT}`;
    ctx.fillText('The ship sees it. Mara hangs up her coat — the night is done.', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.speaker;
    ctx.font = `bold 34px ${UI_FONT}`;
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), FIELD.width / 2, 360);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `19px ${UI_FONT}`;
    ctx.fillText(`Solved in ${state.clicks} clicks and ${mins}:${String(secs).padStart(2, '0')} — click to play again`, FIELD.width / 2, 410);
  }

  function draw(state, screen, best, stars) {
    fit();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawWall();
    drawStormWindow(state);
    drawCat(state);
    drawMara(state);
    drawDesk(state);
    drawDoor(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHover(state);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawWin(state, stars ?? 3);
    if (screen === SCREEN_PLAY && best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `14px ${UI_FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(`best: ${best} clicks`, FIELD.width - 16, 30);
    }
  }

  return { draw };
}
