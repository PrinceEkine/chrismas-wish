import { ASSETS } from '../data/messages';

interface RenderCardOptions {
  recipientName: string;
  headline: string;
  body: string;
  footerLabel?: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a shareable high-resolution PNG Christmas card using the botanical backdrop.
 */
export async function downloadPersonalizedCard({
  recipientName,
  headline,
  body,
  footerLabel = 'Christmas 2026',
}: RenderCardOptions): Promise<boolean> {
  try {
    const width = 900;
    const height = 1200;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Wait briefly for web fonts if available
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    // Deep emerald fallback fill
    ctx.fillStyle = '#062018';
    ctx.fillRect(0, 0, width, height);

    // Draw backdrop photo if available
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Backdrop failed'));
        el.src = ASSETS.cardBackdrop;
      });
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const sw = img.naturalWidth * scale;
      const sh = img.naturalHeight * scale;
      ctx.drawImage(img, (width - sw) / 2, (height - sh) / 2, sw, sh);
    } catch {
      // Styled gradient fallback if image cannot load
      const grad = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 720);
      grad.addColorStop(0, '#0C3528');
      grad.addColorStop(1, '#041A13');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Soft center contrast scrim for crisp serif typography
    const scrim = ctx.createRadialGradient(width / 2, height / 2, 80, width / 2, height / 2, 430);
    scrim.addColorStop(0, 'rgba(4, 24, 17, 0.78)');
    scrim.addColorStop(0.65, 'rgba(4, 24, 17, 0.56)');
    scrim.addColorStop(1, 'rgba(4, 24, 17, 0.08)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);

    // Fine gold inner hairline frame
    ctx.strokeStyle = 'rgba(217, 181, 111, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(112, 152, width - 224, height - 304);

    // Top ornament mark
    ctx.fillStyle = '#D9B56F';
    ctx.beginPath();
    ctx.arc(width / 2, 232, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E6C989';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('A PERSONAL CHRISTMAS WISH', width / 2, 300);

    // Headline
    ctx.fillStyle = '#FAF5EB';
    ctx.font = '600 66px "Cormorant Garamond", Georgia, serif';
    const headlineLines = wrapText(ctx, headline, width - 290);
    let y = 415;
    for (const line of headlineLines) {
      ctx.fillText(line, width / 2, y);
      y += 72;
    }

    // Recipient name
    ctx.fillStyle = '#E9C985';
    ctx.font = 'italic 500 58px "Cormorant Garamond", Georgia, serif';
    const nameLines = wrapText(ctx, recipientName, width - 290);
    y += 28;
    for (const line of nameLines) {
      ctx.fillText(line, width / 2, y);
      y += 66;
    }

    // Fine divider
    y += 18;
    ctx.strokeStyle = 'rgba(217, 181, 111, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 58, y);
    ctx.lineTo(width / 2 + 58, y);
    ctx.stroke();

    // Body prose
    y += 68;
    ctx.fillStyle = '#F2ECE0';
    ctx.font = '400 32px "Cormorant Garamond", Georgia, serif';
    const bodyLines = wrapText(ctx, body, width - 310);
    for (const line of bodyLines) {
      ctx.fillText(line, width / 2, y);
      y += 46;
    }

    // Footer label
    ctx.fillStyle = '#D9B56F';
    ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(footerLabel.toUpperCase(), width / 2, height - 220);

    const url = canvas.toDataURL('image/png');
    const safeFile = recipientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'friend';
    const link = document.createElement('a');
    link.href = url;
    link.download = `christmas-wish-${safeFile}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}
