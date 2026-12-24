import QRCode from 'qrcode';
import { WrappedData } from '../types/wrapped';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawInkStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg: number,
  color: string,
  topLabel: string,
  mainValue: string,
  bottomLabel: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.globalAlpha = 0.88;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  ctx.lineWidth = 3;
  roundedRect(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.stroke();

  ctx.lineWidth = 1.2;
  roundedRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 5);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '600 10.5px "IBM Plex Mono", monospace';
  ctx.fillText(topLabel.toUpperCase(), 0, -h / 2 + 22);

  ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
  ctx.fillText(mainValue, 0, 2);

  ctx.font = '500 9.5px "IBM Plex Mono", monospace';
  ctx.fillText(bottomLabel.toUpperCase(), 0, h / 2 - 20);

  ctx.restore();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seedStr: string,
) {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 999983;
  }
  ctx.fillStyle = '#1d2432';
  let cursor = x;
  let barIdx = 0;
  while (cursor < x + w - 2) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const width = 1.5 + (seed % 4) * 1.1;
    const draw = barIdx % 2 === 0;
    if (draw && cursor + width <= x + w) {
      ctx.fillRect(cursor, y, width, h);
    }
    cursor += width + (draw ? 1.5 : 1);
    barIdx++;
  }
}

async function drawQrToCtx(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
) {
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, value, {
    width: size * 2,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#14213d', light: '#f7f3e8' },
  });
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 33, 61, 0.2)';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, x - 4, y - 4, size + 8, size + 8, 8);
  ctx.fillStyle = '#f7f3e8';
  ctx.fill();
  ctx.stroke();
  ctx.drawImage(qrCanvas, x, y, size, size);
  ctx.restore();
}

async function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'wrapped';
}

export async function exportPassportCardPng(data: WrappedData): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1600;
  const height = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Cutting mat radial vignette
  const bg = ctx.createRadialGradient(width * 0.5, height * 0.44, 80, width * 0.5, height * 0.5, width * 0.72);
  bg.addColorStop(0, '#24683d');
  bg.addColorStop(0.5, '#1b5330');
  bg.addColorStop(1, '#10341e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Coordinate grid (1-11 across, 1-10 down)
  const padX = 76;
  const padY = 66;
  const gridW = width - padX * 2;
  const gridH = height - padY * 2;
  const cols = 10;
  const rows = 9;

  ctx.strokeStyle = 'rgba(235, 242, 234, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padX, padY, gridW, gridH);

  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(235, 242, 234, 0.48)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= cols; i++) {
    const x = padX + (gridW / cols) * i;
    ctx.strokeStyle = i === 0 || i === cols ? 'rgba(235,242,234,0.22)' : 'rgba(235,242,234,0.1)';
    ctx.beginPath();
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY + gridH);
    ctx.stroke();
    ctx.fillText(String(i + 1), x, padY - 22);
    ctx.fillText(String(i + 1), x, padY + gridH + 22);
  }
  for (let j = 0; j <= rows; j++) {
    const y = padY + (gridH / rows) * j;
    ctx.strokeStyle = j === 0 || j === rows ? 'rgba(235,242,234,0.22)' : 'rgba(235,242,234,0.1)';
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + gridW, y);
    ctx.stroke();
    ctx.fillText(String(j + 1), padX - 24, y);
    ctx.fillText(String(j + 1), padX + gridW + 24, y);
  }

  // 3. Soft contact shadow + navy passport cover trim
  const bookW = 1180;
  const bookH = 710;
  const bookX = (width - bookW) / 2;
  const bookY = (height - bookH) / 2 + 8;

  ctx.save();
  ctx.shadowColor = 'rgba(5, 20, 11, 0.52)';
  ctx.shadowBlur = 64;
  ctx.shadowOffsetY = 30;
  ctx.fillStyle = '#0e192f';
  roundedRect(ctx, bookX - 18, bookY - 18, bookW + 36, bookH + 36, 26);
  ctx.fill();
  ctx.restore();

  const coverGrad = ctx.createLinearGradient(bookX, bookY, bookX + bookW, bookY + bookH);
  coverGrad.addColorStop(0, '#192a4d');
  coverGrad.addColorStop(0.5, '#111e38');
  coverGrad.addColorStop(1, '#0b1426');
  ctx.fillStyle = coverGrad;
  roundedRect(ctx, bookX - 16, bookY - 16, bookW + 32, bookH + 32, 24);
  ctx.fill();

  // 4. Inner cream passport spread
  const pageGrad = ctx.createLinearGradient(bookX, bookY, bookX, bookY + bookH);
  pageGrad.addColorStop(0, '#f7f3e8');
  pageGrad.addColorStop(1, '#efe8d8');
  ctx.fillStyle = pageGrad;
  roundedRect(ctx, bookX, bookY, bookW, bookH, 14);
  ctx.fill();

  const spineX = bookX + bookW / 2;
  const leftSpine = ctx.createLinearGradient(spineX - 65, 0, spineX, 0);
  leftSpine.addColorStop(0, 'rgba(20, 16, 12, 0)');
  leftSpine.addColorStop(1, 'rgba(20, 16, 12, 0.16)');
  ctx.fillStyle = leftSpine;
  ctx.fillRect(spineX - 65, bookY, 65, bookH);

  const rightSpine = ctx.createLinearGradient(spineX, 0, spineX + 65, 0);
  rightSpine.addColorStop(0, 'rgba(20, 16, 12, 0.14)');
  rightSpine.addColorStop(1, 'rgba(20, 16, 12, 0)');
  ctx.fillStyle = rightSpine;
  ctx.fillRect(spineX, bookY, 65, bookH);

  ctx.strokeStyle = 'rgba(30, 36, 50, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(spineX, bookY);
  ctx.lineTo(spineX, bookY + bookH);
  ctx.stroke();

  // 5. Left page: Builder Identity Folio + QR Code
  const lx = bookX + 64;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.fillStyle = '#5c6475';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(`AI STUDIO · BUILDER PASSPORT ${data.year}`, lx, bookY + 62);

  ctx.fillStyle = '#14213d';
  ctx.font = '700 46px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Builder', lx, bookY + 100);
  ctx.fillText('Passport.', lx, bookY + 148);

  ctx.strokeStyle = '#c8bfad';
  ctx.beginPath();
  ctx.moveTo(lx, bookY + 224);
  ctx.lineTo(spineX - 60, bookY + 224);
  ctx.stroke();

  const drawField = (label: string, value: string, x: number, y: number, mono = false, size = 18) => {
    ctx.fillStyle = '#6e7482';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = '#14213d';
    ctx.font = mono
      ? `600 ${size}px "IBM Plex Mono", monospace`
      : `700 ${size + 1}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(value, x, y + 18);
  };

  drawField('Holder Name', data.builderName.toUpperCase(), lx, bookY + 248, false, 22);
  drawField('Role', data.roleTitle, lx, bookY + 314, false, 15);
  drawField('GitHub', data.handle, lx, bookY + 372, true, 16);
  drawField('Email', data.email, lx + 170, bookY + 372, true, 13.5);
  drawField('Education', data.educationSummary, lx, bookY + 432, false, 15);
  drawField('Primary Stack', data.primaryStack, lx, bookY + 490, true, 14.5);

  drawBarcode(ctx, lx, bookY + 574, 240, 42, `${data.builderName}-${data.passportNo}`);
  ctx.fillStyle = '#5c6475';
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillText('SCAN FOR GITHUB', spineX - 180, bookY + 536);
  await drawQrToCtx(ctx, data.githubUrl, spineX - 168, bookY + 556, 98);

  // 6. Right page: Resume & GitHub Portfolio Summary
  const rx = spineX + 60;
  ctx.fillStyle = '#5c6475';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('RESUME & GITHUB RECORD · VERIFIED', rx, bookY + 62);

  const stats: Array<[string, string, string]> = [
    ['GitHub Projects', String(data.projectsCount), 'AI/ML, Full-Stack & Security'],
    ['Internships', String(data.internshipsCount), 'Labmentix · Demerg · JYESTA · 10/20'],
    ['Smart Tire Acc.', `${data.bestAccuracyPct}%`, 'CNN + RNN + ANN ensemble'],
    ['Tread Error', `${data.treadErrorMm} mm`, `${data.datasetImages}-image PoC dataset`],
    ['Verified Skills', `${data.skillsCount}+`, 'Python, PyTorch, RAG, Docker'],
    ['Location', data.homeBase, 'Vasco Da Gama, Goa, India'],
  ];

  stats.forEach(([label, value, sub], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = rx + col * 242;
    const sy = bookY + 114 + row * 124;

    ctx.fillStyle = '#6e7482';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillText(label.toUpperCase(), sx, sy);

    ctx.fillStyle = '#14213d';
    ctx.font = '700 38px "Bricolage Grotesque", sans-serif';
    ctx.fillText(value, sx, sy + 20);

    ctx.fillStyle = '#737a89';
    ctx.font = '400 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sub, sx, sy + 72);

    ctx.strokeStyle = 'rgba(30, 36, 50, 0.1)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + 96);
    ctx.lineTo(sx + 210, sy + 96);
    ctx.stroke();
  });

  drawInkStamp(ctx, rx + 106, bookY + 560, 210, 90, -4, '#b9382c', 'Verified Portfolio', `${data.projectsCount} Repos`, `github.com/${data.handle.replace('@', '')}`);
  drawInkStamp(ctx, rx + 356, bookY + 554, 198, 90, 5, '#23478a', 'Field Experience', `${data.internshipsCount} Roles`, 'AI/ML & Full-Stack');

  await downloadCanvas(canvas, `builder-passport-${data.year}-${slugName(data.builderName)}.png`);
}

/**
 * 9:16 Vertical Story PNG (1080 × 1920) tailored for LinkedIn / Instagram mobile stories.
 */
export async function exportStoryCardPng(data: WrappedData): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Cutting mat radial vignette
  const bg = ctx.createRadialGradient(width * 0.5, height * 0.42, 80, width * 0.5, height * 0.5, height * 0.65);
  bg.addColorStop(0, '#24683d');
  bg.addColorStop(0.55, '#1b5330');
  bg.addColorStop(1, '#10341e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Clean vertical grid lines
  const pad = 56;
  ctx.strokeStyle = 'rgba(235, 242, 234, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  for (let i = 1; i < 8; i++) {
    const x = pad + ((width - pad * 2) / 8) * i;
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, height - pad);
    ctx.stroke();
  }
  for (let j = 1; j < 14; j++) {
    const y = pad + ((height - pad * 2) / 14) * j;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
  }

  // Centered cream passport story card framed in deep navy leather
  const cardX = 94;
  const cardY = 170;
  const cardW = width - cardX * 2;
  const cardH = height - 340;

  ctx.save();
  ctx.shadowColor = 'rgba(4, 16, 8, 0.55)';
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 32;
  ctx.fillStyle = '#0e192f';
  roundedRect(ctx, cardX - 20, cardY - 20, cardW + 40, cardH + 40, 38);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#14213d';
  roundedRect(ctx, cardX - 18, cardY - 18, cardW + 36, cardH + 36, 36);
  ctx.fill();

  const pageGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  pageGrad.addColorStop(0, '#f7f3e8');
  pageGrad.addColorStop(1, '#eee7d6');
  ctx.fillStyle = pageGrad;
  roundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fill();

  // Crimson header ribbon
  ctx.save();
  roundedRect(ctx, cardX, cardY, cardW, 112, 24);
  ctx.clip();
  ctx.fillStyle = '#c93b2b';
  ctx.fillRect(cardX, cardY, cardW, 112);
  ctx.restore();
  ctx.fillStyle = '#c93b2b';
  ctx.fillRect(cardX, cardY + 70, cardW, 42);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8f5ee';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText(`BUILDER PASSPORT · ${data.year}`, cardX + 54, cardY + 56);
  ctx.textAlign = 'right';
  ctx.fillText(data.homeBase, cardX + cardW - 54, cardY + 56);

  // Title & Identity
  const ix = cardX + 56;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#14213d';
  ctx.font = '800 66px "Bricolage Grotesque", sans-serif';
  ctx.fillText(data.builderName.toUpperCase(), ix, cardY + 170);

  ctx.fillStyle = '#475063';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.roleTitle, ix, cardY + 256);

  ctx.fillStyle = '#b9382c';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText(`${data.handle}  ·  ${data.educationSummary}`, ix, cardY + 312);

  // Divider
  ctx.strokeStyle = '#c8bfad';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix, cardY + 372);
  ctx.lineTo(cardX + cardW - 56, cardY + 372);
  ctx.stroke();

  // 2x3 Stats Grid
  const storyStats: Array<[string, string, string]> = [
    ['GitHub Repos', String(data.projectsCount), 'AI/ML, Full-Stack & Sec'],
    ['Internships', String(data.internshipsCount), '2022–2026 verified'],
    ['Smart Tire ML', `${data.bestAccuracyPct}%`, 'PyTorch ensemble'],
    ['Tread Error', `${data.treadErrorMm} mm`, `${data.datasetImages} images`],
    ['Core Skills', `${data.skillsCount}+`, 'Python · FastAPI · RAG'],
    ['Top Flagship', 'Tire ML', 'OpenCV + Gemini API'],
  ];

  storyStats.forEach(([label, val, sub], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = ix + col * 395;
    const sy = cardY + 422 + row * 198;

    ctx.fillStyle = '#6b7280';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(label.toUpperCase(), sx, sy);

    ctx.fillStyle = '#14213d';
    ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
    ctx.fillText(val, sx, sy + 30);

    ctx.fillStyle = '#5c6475';
    ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sub, sx, sy + 106);

    ctx.strokeStyle = 'rgba(20, 33, 61, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 148);
    ctx.lineTo(sx + 345, sy + 148);
    ctx.stroke();
  });

  // Featured Repositories mini list
  ctx.fillStyle = '#5e6574';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('FEATURED REPOSITORIES', ix, cardY + 1044);

  data.projects.slice(0, 4).forEach((proj, idx) => {
    const py = cardY + 1088 + idx * 54;
    ctx.fillStyle = '#14213d';
    ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
    ctx.fillText(`0${idx + 1}.  ${proj.name}`, ix, py);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6d7484';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(proj.category, cardX + cardW - 56, py + 4);
    ctx.textAlign = 'left';
  });

  // Contact & QR footer
  ctx.strokeStyle = '#c8bfad';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(ix, cardY + 1330);
  ctx.lineTo(cardX + cardW - 56, cardY + 1330);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#6d7484';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText('CONNECT & EXPLORE', ix, cardY + 1368);

  ctx.fillStyle = '#14213d';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText(`github.com/${data.handle.replace('@', '')}`, ix, cardY + 1408);

  ctx.fillStyle = '#4f586b';
  ctx.font = '500 21px "IBM Plex Mono", monospace';
  ctx.fillText(data.email, ix, cardY + 1450);

  drawBarcode(ctx, ix, cardY + 1498, 360, 44, `${data.builderName}-story`);

  await drawQrToCtx(ctx, data.githubUrl, cardX + cardW - 224, cardY + 1362, 168);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(235, 242, 234, 0.72)';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText(`AI STUDIO · WRAPPED ${data.year}`, width / 2, height - 96);

  await downloadCanvas(canvas, `builder-passport-story-9x16-${slugName(data.builderName)}.png`);
}
