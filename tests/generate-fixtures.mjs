import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';

const FIX_DIR = path.resolve('tests/fixtures');
fs.mkdirSync(FIX_DIR, { recursive: true });

// Minimal pure-Node PNG encoder (RGBA 8-bit)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function makePng(width, height) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const i = row + 1 + x * 4;
      raw[i] = Math.round((x / width) * 255);
      raw[i + 1] = Math.round((y / height) * 200);
      raw[i + 2] = 235;
      raw[i + 3] = 255;
    }
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

// 1. Valid 2-page PDF with metadata
{
  const doc = await PDFDocument.create();
  doc.setTitle('SwiftTools QA Sample A');
  doc.setAuthor('QA Fixture');
  doc.setSubject('Automated Browser Verification');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let p = 1; p <= 2; p++) {
    const page = doc.addPage([400, 300]);
    page.drawText(`SwiftTools Sample A - Page ${p}`, { x: 40, y: 200, size: 18, font, color: rgb(0.1, 0.2, 0.5) });
    page.drawRectangle({ x: 40, y: 80, width: 320, height: 80, color: rgb(0.9, 0.94, 1) });
  }
  fs.writeFileSync(path.join(FIX_DIR, 'sample-a.pdf'), await doc.save());
}

// 2. Valid 1-page PDF for merge testing
{
  const doc = await PDFDocument.create();
  doc.setTitle('SwiftTools QA Sample B');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([400, 300]);
  page.drawText('SwiftTools Sample B - Single Page', { x: 40, y: 150, size: 18, font, color: rgb(0.05, 0.4, 0.2) });
  fs.writeFileSync(path.join(FIX_DIR, 'sample-b.pdf'), await doc.save());
}

// 3. Invalid / corrupt PDF
fs.writeFileSync(path.join(FIX_DIR, 'corrupt.pdf'), Buffer.from('NOT A REAL PDF FILE %%EOF'));

// 4. Valid PNG (120x80)
fs.writeFileSync(path.join(FIX_DIR, 'sample.png'), makePng(120, 80));

// 5. Valid SVG
fs.writeFileSync(
  path.join(FIX_DIR, 'sample.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="#2563EB"/><circle cx="60" cy="60" r="35" fill="#FFFFFF"/></svg>`
);

// 6. Valid QR code PNG
await QRCode.toFile(path.join(FIX_DIR, 'sample-qr.png'), 'https://swiftools-web.pages.dev/', {
  width: 300,
  margin: 2,
  errorCorrectionLevel: 'M',
  color: { dark: '#0F172A', light: '#FFFFFF' },
});

// 7. Invalid plain-text file
fs.writeFileSync(path.join(FIX_DIR, 'invalid.txt'), 'This is plain text, not an image or PDF.');

console.log('Generated fixtures:', fs.readdirSync(FIX_DIR).join(', '));
