import type { CurrencyConfig, MockOrder } from "@/types";
import { QRUCHI_BRAND } from "@/config/brand";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateOrderSlipPngBlob(
  order: MockOrder,
  currency: CurrencyConfig
): Promise<Blob> {
  const width = 760;
  const padding = 40;
  const cardX = 28;
  const cardW = width - cardX * 2;
  const contentX = cardX + 32;
  const contentW = cardW - 64;

  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) {
    throw new Error("Canvas 2D context unavailable");
  }

  let itemsHeight = 0;
  for (const item of order.items) {
    itemsHeight += 36;
    if (item.selectedCustomisations.length > 0) {
      mCtx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
      const customStr = item.selectedCustomisations
        .map((c) => c.selectedLabels.join(", "))
        .join(" • ");
      const wrapped = wrapText(mCtx, customStr, contentW - 140);
      itemsHeight += wrapped.length * 24 + 4;
    }
    if (item.specialInstructions) {
      mCtx.font = "italic 17px 'Plus Jakarta Sans', sans-serif";
      const wrappedNote = wrapText(
        mCtx,
        `Note: "${item.specialInstructions}"`,
        contentW - 140
      );
      itemsHeight += wrappedNote.length * 22 + 4;
    }
    itemsHeight += 14;
  }

  const headerH = 220;
  const tokenBlockH = 140;
  const totalsH = 165;
  const footerH = 120;
  const totalHeight =
    padding + headerH + tokenBlockH + itemsHeight + totalsH + footerH + padding;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.scale(scale, scale);

  ctx.fillStyle = "#FAF6EF";
  ctx.fillRect(0, 0, width, totalHeight);

  drawRoundedRect(ctx, cardX, 24, cardW, totalHeight - 48, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E2E5DF";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  drawRoundedRect(ctx, cardX, 24, cardW, 184, 28);
  ctx.clip();
  ctx.fillStyle = "#0B4D2E";
  ctx.fillRect(cardX, 24, cardW, 184);
  ctx.fillRect(cardX, 160, cardW, 48);
  ctx.restore();

  ctx.fillStyle = "#FF9500";
  ctx.fillRect(cardX, 204, cardW, 5);

  const logoImg = await loadImage(QRUCHI_BRAND.logoPath);
  const badgeX = contentX;
  const badgeY = 52;
  const badgeW = 112;
  const badgeH = 76;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
  ctx.fillStyle = "#FAF6EF";
  ctx.fill();

  if (logoImg) {
    const aspect = logoImg.width / logoImg.height || 1024 / 682;
    const drawH = 62;
    const drawW = drawH * aspect;
    ctx.drawImage(
      logoImg,
      badgeX + (badgeW - drawW) / 2,
      badgeY + (badgeH - drawH) / 2,
      drawW,
      drawH
    );
  }

  const titleX = badgeX + badgeW + 20;
  ctx.fillStyle = "#FAF6EF";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText(order.restaurantName, titleX, 86);

  ctx.fillStyle = "rgba(250, 246, 239, 0.88)";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    order.restaurantTagline ?? "QRUCHI Admin Order Slip",
    titleX,
    116
  );

  ctx.fillStyle = "#FF9500";
  ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("QRUCHI ADMIN  •  ORDER SLIP", titleX, 148);

  const formattedDate = new Date(order.placedAtIso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  ctx.fillStyle = "rgba(250, 246, 239, 0.78)";
  ctx.font = "500 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(formattedDate, contentX, 186);

  let cursorY = 236;
  drawRoundedRect(ctx, contentX, cursorY, contentW, 108, 20);
  ctx.fillStyle = "#E5EFE7";
  ctx.fill();

  drawRoundedRect(ctx, contentX + 18, cursorY + 18, 210, 72, 16);
  ctx.fillStyle = "#FF9500";
  ctx.fill();

  ctx.fillStyle = "#062D1C";
  ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("DAILY TOKEN NO.", contentX + 36, cursorY + 42);
  ctx.font = "800 32px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(`#${order.tokenNumber}`, contentX + 36, cursorY + 78);

  const serviceText =
    order.serviceMode === "dine-in"
      ? `Dine In • ${formatTableDisplay(order.tableNumber)}`
      : "Takeaway Pickup";

  ctx.textAlign = "right";
  ctx.fillStyle = "#68746C";
  ctx.font = "600 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("SERVICE & TABLE", contentX + contentW - 20, cursorY + 42);

  ctx.fillStyle = "#0B4D2E";
  ctx.font = "700 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(serviceText, contentX + contentW - 20, cursorY + 74);
  ctx.textAlign = "left";

  cursorY += 138;
  ctx.fillStyle = "#0B4D2E";
  ctx.font = "700 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("ORDER SUMMARY", contentX, cursorY);

  cursorY += 14;
  ctx.strokeStyle = "#E2E5DF";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, cursorY);
  ctx.lineTo(contentX + contentW, cursorY);
  ctx.stroke();

  cursorY += 32;
  for (const item of order.items) {
    ctx.fillStyle = "#18221C";
    ctx.font = "700 21px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(`${item.quantity} × ${item.dishName}`, contentX, cursorY);

    ctx.textAlign = "right";
    ctx.fillStyle = "#0B4D2E";
    ctx.font = "700 21px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(
      formatMinorPrice(item.unitTotalMinor * item.quantity, currency),
      contentX + contentW,
      cursorY
    );
    ctx.textAlign = "left";

    if (item.selectedCustomisations.length > 0) {
      ctx.fillStyle = "#68746C";
      ctx.font = "500 17px 'Plus Jakarta Sans', system-ui, sans-serif";
      const customStr = item.selectedCustomisations
        .map((c) => c.selectedLabels.join(", "))
        .join(" • ");
      const wrapped = wrapText(ctx, customStr, contentW - 140);
      for (const line of wrapped) {
        cursorY += 24;
        ctx.fillText(line, contentX + 12, cursorY);
      }
    }

    if (item.specialInstructions) {
      ctx.fillStyle = "#68746C";
      ctx.font = "italic 16px 'Plus Jakarta Sans', system-ui, sans-serif";
      const wrappedNote = wrapText(
        ctx,
        `Note: "${item.specialInstructions}"`,
        contentW - 140
      );
      for (const line of wrappedNote) {
        cursorY += 22;
        ctx.fillText(line, contentX + 12, cursorY);
      }
    }

    cursorY += 38;
  }

  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = "#E2E5DF";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(contentX, cursorY - 12);
  ctx.lineTo(contentX + contentW, cursorY - 12);
  ctx.stroke();
  ctx.restore();

  cursorY += 16;

  ctx.fillStyle = "#68746C";
  ctx.font = "500 19px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("Subtotal", contentX, cursorY);
  ctx.textAlign = "right";
  ctx.fillStyle = "#18221C";
  ctx.fillText(
    formatMinorPrice(order.subtotalMinor, currency),
    contentX + contentW,
    cursorY
  );
  ctx.textAlign = "left";

  cursorY += 30;
  ctx.fillStyle = "#68746C";
  ctx.fillText(order.taxLabel, contentX, cursorY);
  ctx.textAlign = "right";
  ctx.fillStyle = "#18221C";
  ctx.fillText(
    formatMinorPrice(order.taxMinor, currency),
    contentX + contentW,
    cursorY
  );
  ctx.textAlign = "left";

  cursorY += 24;
  drawRoundedRect(ctx, contentX, cursorY, contentW, 56, 14);
  ctx.fillStyle = "#FAF6EF";
  ctx.fill();

  ctx.fillStyle = "#18221C";
  ctx.font = "700 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("Total Payable (Demo)", contentX + 18, cursorY + 35);

  ctx.textAlign = "right";
  ctx.fillStyle = "#0B4D2E";
  ctx.font = "800 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    formatMinorPrice(order.totalMinor, currency),
    contentX + contentW - 18,
    cursorY + 36
  );
  ctx.textAlign = "left";

  cursorY += 86;
  ctx.textAlign = "center";
  ctx.fillStyle = "#68746C";
  ctx.font = "600 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    "Frontend Demonstration Slip Only — Not a live restaurant transaction",
    width / 2,
    cursorY
  );
  cursorY += 24;
  ctx.fillStyle = "#0B4D2E";
  ctx.font = "700 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    `${QRUCHI_BRAND.poweredBy}  •  ${QRUCHI_BRAND.philosophy}`,
    width / 2,
    cursorY
  );
  ctx.textAlign = "left";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Failed to encode order slip PNG"));
      }
    }, "image/png");
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
