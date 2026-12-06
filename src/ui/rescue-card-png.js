/**
 * PoMen (破门) — 2x Retina Tactical PNG Vehicle Rescue Card Generator
 * Pure HTML5 2D Canvas (1200 x 1560 px @ 2x) with zero external dependencies.
 */

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth) {
  const str = String(text || '');
  const hasSpaces = /\s/.test(str) && /[a-zA-Z]/.test(str) && !/[\u4e00-\u9fa5]/.test(str);
  const units = hasSpaces ? str.split(' ') : [...str];
  const joiner = hasSpaces ? ' ' : '';
  const lines = [];
  let current = '';

  for (const unit of units) {
    const candidate = current ? current + joiner + unit : unit;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = unit;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTopDownCabinDiagram(ctx, v, lang, x, y, w, h) {
  const isEn = lang === 'en';
  drawRoundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#0c121e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Car body top-down silhouette centered at (cx, cy)
  const cx = x + w * 0.30;
  const cy = y + h * 0.50;
  const carW = 196;
  const carH = 82;

  drawRoundRect(ctx, cx - carW / 2, cy - carH / 2, carW, carH, 20);
  ctx.fillStyle = '#151f32';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Windshield & rear glass
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  drawRoundRect(ctx, cx + 38, cy - 31, 30, 62, 6);
  ctx.fill();
  drawRoundRect(ctx, cx - 74, cy - 29, 24, 58, 5);
  ctx.fill();

  // Side windows (Front vs Rear Tempered/Laminated color coding)
  const fLam = v.glassSpec.frontSide === 'laminated';
  const rLam = v.glassSpec.rearSide === 'laminated';

  ctx.strokeStyle = fLam ? '#ef4444' : '#10b981';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx + 2, cy - carH / 2 + 2);
  ctx.lineTo(cx + 36, cy - carH / 2 + 2);
  ctx.stroke();

  ctx.strokeStyle = rLam ? '#ef4444' : '#10b981';
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - carH / 2 + 2);
  ctx.lineTo(cx - 6, cy - carH / 2 + 2);
  ctx.stroke();

  // Release beacons: ① Front, ② Rear, ④ Trunk
  const markers = [
    { px: cx + 18, py: cy - carH / 2 + 12, color: '#ff5a1f', tag: '①' },
    {
      px: cx - 24,
      py: cy - carH / 2 + 12,
      color: v.rearRelease.hiddenCoverWarning ? '#ef4444' : '#f59e0b',
      tag: '②',
    },
    { px: cx - carW / 2 + 10, py: cy, color: '#22d3ee', tag: '④' },
  ];

  for (const m of markers) {
    ctx.beginPath();
    ctx.arc(m.px, m.py, 8, 0, Math.PI * 2);
    ctx.fillStyle = m.color;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.tag, m.px, m.py + 0.5);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Right-side legend inside schematic box
  const lx = x + w * 0.57;
  ctx.font = 'bold 11.5px sans-serif';
  ctx.fillStyle = '#f1f5f9';
  ctx.fillText(isEn ? 'CABIN ESCAPE RADAR' : '座舱断电逃生速览图', lx, y + 26);

  const legendRows = [
    {
      dot: '#ff5a1f',
      txt: isEn ? `① Front: ${v.frontRelease.shortTag}` : `① 主驾：${v.frontRelease.shortTag}`,
    },
    {
      dot: v.rearRelease.hiddenCoverWarning ? '#ef4444' : '#f59e0b',
      txt: isEn ? `② Rear: ${v.rearRelease.shortTag}` : `② 后排：${v.rearRelease.shortTag}`,
    },
    {
      dot: fLam ? '#ef4444' : '#10b981',
      txt: isEn
        ? `Front Glass: ${fLam ? 'LAMINATED (Hard!)' : 'TEMPERED (4 Corners)'}`
        : `前侧窗：${fLam ? '双层夹胶 (安全锤难破!)' : '单层钢化 (敲四角易碎)'}`,
    },
    {
      dot: rLam ? '#ef4444' : '#10b981',
      txt: isEn
        ? `Rear Glass: ${rLam ? 'LAMINATED (Hard!)' : 'TEMPERED (4 Corners)'}`
        : `后侧窗：${rLam ? '双层夹胶 (安全锤难破!)' : '单层钢化 (敲四角易碎)'}`,
    },
  ];

  legendRows.forEach((row, idx) => {
    const ry = y + 46 + idx * 19;
    ctx.beginPath();
    ctx.arc(lx + 5, ry - 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = row.dot;
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10.8px sans-serif';
    ctx.fillText(row.txt, lx + 14, ry);
  });
}

export function exportVehicleRescueCardPng(localizedVehicle, lang = 'zh') {
  const isEn = lang === 'en';
  const logicalW = 600;
  const logicalH = 800;
  const scale = 2; // 1200 x 1600 Retina PNG

  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const fontSans =
    "'DIN Alternate', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

  // Background Chassis
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Outer Tactical Frame
  drawRoundRect(ctx, 12, 12, logicalW - 24, logicalH - 24, 10);
  ctx.fillStyle = '#111622';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 90, 31, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top Orange Caution Stripe Header
  ctx.save();
  drawRoundRect(ctx, 13, 13, logicalW - 26, 78, 9);
  ctx.clip();
  ctx.fillStyle = '#161e2e';
  ctx.fillRect(13, 13, logicalW - 26, 78);
  ctx.fillStyle = 'rgba(255, 90, 31, 0.14)';
  for (let sx = -60; sx < logicalW + 60; sx += 22) {
    ctx.beginPath();
    ctx.moveTo(sx, 13);
    ctx.lineTo(sx + 11, 13);
    ctx.lineTo(sx - 28, 91);
    ctx.lineTo(sx - 39, 91);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#ff5a1f';
  ctx.font = `800 11px ${fontSans}`;
  ctx.fillText(
    isEn
      ? '🚨 POMEN (破门) · GOLDEN 15–30s EV EMERGENCY ESCAPE CARD'
      : '🚨 破门 POMEN · 新能源车黄金 15–30 秒断电应急逃生卡',
    28,
    36
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 23px ${fontSans}`;
  ctx.fillText(localizedVehicle.name, 28, 66);

  ctx.fillStyle = '#22d3ee';
  ctx.font = `700 11.5px ${fontSans}`;
  const metaRight = `${localizedVehicle.brand} · ${localizedVehicle.category}`;
  ctx.textAlign = 'right';
  ctx.fillText(metaRight, logicalW - 28, 40);

  const diff = localizedVehicle.rearRelease.difficulty;
  const dots = '●'.repeat(diff) + '○'.repeat(Math.max(0, 5 - diff));
  ctx.fillStyle = diff >= 4 ? '#f87171' : diff >= 3 ? '#fbbf24' : '#34d399';
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText(
    isEn ? `Rear Blind Risk: ${dots} (${diff}/5)` : `后排盲摸难度：${dots} (${diff}/5)`,
    logicalW - 28,
    65
  );
  ctx.textAlign = 'left';

  // Cabin Schematic Diagram
  drawTopDownCabinDiagram(ctx, localizedVehicle, lang, 26, 102, logicalW - 52, 118);

  let cursorY = 234;

  function drawSectionCard({ badgeColor, heading, subtitle, bullets, alertText }) {
    ctx.font = `500 11.5px ${fontSans}`;
    const wrappedBullets = [];
    for (let i = 0; i < bullets.length; i += 1) {
      const lines = wrapLines(ctx, `${i + 1}. ${bullets[i]}`, logicalW - 86);
      wrappedBullets.push(...lines);
    }
    const alertLines = alertText ? wrapLines(ctx, alertText, logicalW - 92) : [];
    const cardH =
      36 +
      (subtitle ? 18 : 0) +
      wrappedBullets.length * 16.5 +
      (alertLines.length ? alertLines.length * 15 + 14 : 6);

    drawRoundRect(ctx, 26, cursorY, logicalW - 52, cardH, 7);
    ctx.fillStyle = '#161d2d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left accent bar
    ctx.fillStyle = badgeColor;
    ctx.fillRect(26, cursorY + 6, 4, cardH - 12);

    let iy = cursorY + 21;
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 13px ${fontSans}`;
    ctx.fillText(heading, 40, iy);

    if (subtitle) {
      iy += 18;
      ctx.fillStyle = '#22d3ee';
      ctx.font = `700 11.5px ${fontSans}`;
      ctx.fillText(subtitle, 40, iy);
    }

    iy += 18;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `500 11.3px ${fontSans}`;
    for (const line of wrappedBullets) {
      ctx.fillText(line, 40, iy);
      iy += 16.5;
    }

    if (alertLines.length) {
      drawRoundRect(ctx, 38, iy - 9, logicalW - 76, alertLines.length * 15 + 8, 4);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.13)';
      ctx.fill();
      ctx.fillStyle = '#fcd34d';
      ctx.font = `600 10.6px ${fontSans}`;
      for (const aLine of alertLines) {
        ctx.fillText(aLine, 46, iy + 3);
        iy += 15;
      }
    }

    cursorY += cardH + 10;
  }

  drawSectionCard({
    badgeColor: localizedVehicle.rearRelease.hiddenCoverWarning ? '#ef4444' : '#ff5a1f',
    heading: isEn
      ? '② REAR DOOR POWER-LOSS MECHANICAL RELEASE'
      : '② 后排断电机械解锁（乘车高频重点）',
    subtitle: localizedVehicle.rearRelease.label,
    bullets: localizedVehicle.rearRelease.steps.slice(0, 2),
    alertText: localizedVehicle.rearRelease.warning,
  });

  drawSectionCard({
    badgeColor: '#10b981',
    heading: isEn ? '① FRONT ROW MECHANICAL RELEASE' : '① 主副驾断电机械解锁',
    subtitle: localizedVehicle.frontRelease.label,
    bullets: localizedVehicle.frontRelease.steps.slice(0, 2),
    alertText: '',
  });

  drawSectionCard({
    badgeColor:
      localizedVehicle.glassSpec.frontSide === 'laminated' &&
      localizedVehicle.glassSpec.rearSide === 'laminated'
        ? '#ef4444'
        : '#22d3ee',
    heading: isEn
      ? '③ WINDOW BREAKING & GOLDEN 30s WATER SUBMERSION'
      : '③ 破窗核验与落水黄金 30 秒铁律',
    subtitle: '',
    bullets: [
      localizedVehicle.glassSpec.bestStrikeTarget,
      localizedVehicle.submersionGuide[0],
    ],
    alertText: localizedVehicle.glassSpec.toolTip,
  });

  // Footer Attribution & Live URL
  const footerY = logicalH - 38;
  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText(
    `🔗 3D Atlas: https://aicuc.github.io/ev-escape-atlas/?car=${localizedVehicle.id}`,
    28,
    footerY
  );
  ctx.fillStyle = '#64748b';
  ctx.font = `500 9.8px ${fontSans}`;
  ctx.fillText(
    isEn
      ? 'Educational safety reference only — verify Owner’s Manual & window stamps while safely parked.'
      : '安全科普参考：不同年款/选装包可能存在差异，请驻车核对《用户手册》及车窗左下角 3C 标识。',
    28,
    footerY + 15
  );

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `pomen-escape-card-${localizedVehicle.id}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
