// Uso: pnpm icon
// Genera icon.png (256x256) sin dependencias: fondo redondeado oscuro, aro azul y manecillas.
const zlib = require("zlib");
const fs = require("fs");
const path = require("path");

const N = 256, SS = 3;                       // tamaño y supermuestreo para suavizar bordes
const cx = N / 2, cy = N / 2;

function inRoundRect(x, y, r) { // cuadrado redondeado que ocupa todo el lienzo
  const dx = Math.max(r - x, 0, x - (N - 1 - r)), dy = Math.max(r - y, 0, y - (N - 1 - r));
  return dx * dx + dy * dy <= r * r;
}
function distSeg(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}
function sample(x, y) {         // devuelve [r,g,b,a] de un punto
  if (!inRoundRect(x, y, 48)) return [0, 0, 0, 0];
  const d = Math.hypot(x - cx, y - cy);
  if (Math.abs(d - 84) <= 12) return [56, 189, 248, 255];                       // aro
  if (distSeg(x, y, cx, cy, cx, cy - 60) <= 8) return [226, 232, 240, 255];     // minutero
  if (distSeg(x, y, cx, cy, cx + 40, cy + 24) <= 8) return [226, 232, 240, 255];// horario
  return [15, 23, 42, 255];
}

const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const s = sample(x + (sx + .5) / SS, y + (sy + .5) / SS);
      r += s[0] * s[3]; g += s[1] * s[3]; b += s[2] * s[3]; a += s[3];
    }
    const o = y * (N * 4 + 1) + 1 + x * 4, n = SS * SS;
    raw[o] = a ? Math.round(r / a) : 0; raw[o + 1] = a ? Math.round(g / a) : 0; raw[o + 2] = a ? Math.round(b / a) : 0;
    raw[o + 3] = Math.round(a / n);
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
fs.writeFileSync(path.join(__dirname, "..", "icon.png"), png);
console.log("icon.png generado");
