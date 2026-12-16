// 앱 아이콘 PNG 생성 (의존성 없음). 디자인을 바꾸면 다시 실행해 icons/ 를 커밋한다.
//   node scripts/icons.mjs
// 그림은 가운데 60% 안에만 있어 maskable(원형·둥근 사각 잘림)에도 안전하다.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "icons");
const BG = [0x11, 0x11, 0x11], BAR = [0xf5, 0xf5, 0xf7], UP = [0xe6, 0x2b, 0x1e];
// 오르는 막대 3개 (x, 위쪽 y, 색), 크기 대비 비율. 바닥은 0.78.
const BARS = [[0.23, 0.56, BAR], [0.43, 0.42, BAR], [0.63, 0.26, UP]];

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // 필터 없음
    for (let x = 0; x < size; x++) {
      const fx = x / size, fy = y / size;
      const bar = BARS.find(([bx, top]) => fx >= bx && fx < bx + 0.14 && fy >= top && fy < 0.78);
      const i = y * (size * 4 + 1) + 1 + x * 4;
      [raw[i], raw[i + 1], raw[i + 2]] = bar ? bar[2] : BG;
      raw[i + 3] = 255;
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8비트 RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}

fs.mkdirSync(OUT, { recursive: true });
for (const s of [180, 192, 512]) {
  const buf = png(s);
  if (buf.readUInt32BE(16) !== s) throw new Error("PNG 헤더 크기 오류"); // 자가 점검
  fs.writeFileSync(path.join(OUT, `icon-${s}.png`), buf);
  console.log(`icons/icon-${s}.png`);
}
