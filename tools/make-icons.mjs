// 从 tools/icon-source.jpg 生成站点需要的各种图标尺寸（原图不进 public，免得被发到线上）。
// 跑法：node tools/make-icons.mjs
// 只在换图标时手动跑一次；产物是提交进仓库的静态文件，构建时不需要 sharp。

import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "tools/icon-source.jpg";
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

/** 方形裁切 + 纯白底（原图是 JPEG，没有透明通道，深色背景下白底更像贴纸） */
function square(size) {
  return sharp(SRC).resize(size, size, { fit: "cover", position: "centre" }).flatten({ background: WHITE }).png({ compressionLevel: 9 });
}

/**
 * 小尺寸（16/32）整只缩进去、四周留一圈白：用户要的是"浏览器页签上也看得见整个 logo"，
 * 所以不再取头部特写。留白只为避免圆角/裁切切到头顶，比例尽量贴近满幅。
 */
function inset(size, ratio) {
  const inner = Math.max(1, Math.round(size * ratio));
  const pad = Math.round((size - inner) / 2);
  return sharp(SRC)
    .resize(inner, inner, { fit: "cover", position: "centre" })
    .flatten({ background: WHITE })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: WHITE })
    .png({ compressionLevel: 9 });
}

const jobs = [
  ["public/icon-16.png", 16],
  ["public/icon-32.png", 32],
  ["public/icon-192.png", 192],
  ["public/icon-512.png", 512],
  ["public/apple-touch-icon.png", 180], // iOS 会自己加圆角，别自己画圆
  ["public/images/avatar.png", 256], // 关于页的圆形头像
];

mkdirSync("public", { recursive: true });

for (const [file, size] of jobs) {
  const out = size <= 16 ? inset(size, 0.9) : size <= 32 ? inset(size, 0.88) : square(size);
  await out.toFile(file);
  console.log(`${file}  ${size}×${size}${size <= 32 ? "（整图缩进去）" : ""}`);
}

// 页头站名前面的小圆标：整只小幽灵缩进圆里（28px 下要能认出脸），四周留白由图片自己带
const MARK = { ratio: 0.68 };
for (const size of [56, 112]) {
  const inner = Math.round(size * MARK.ratio);
  const pad = Math.round((size - inner) / 2);
  await sharp(SRC)
    .resize(inner, inner, { fit: "cover", position: "centre" })
    .flatten({ background: WHITE })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: WHITE })
    .png({ compressionLevel: 9 })
    .toFile(`public/images/mark-${size}.png`);
  console.log(`public/images/mark-${size}.png  ${size}×${size}（整图缩到 ${inner}px 居中，四周留白）`);
}

// maskable：留出安全区，四周补白，免得被 Android 的圆形遮罩切掉脑袋
const inner = Math.round(512 * 0.78);
const pad = Math.round((512 - inner) / 2);
await sharp(SRC)
  .resize(inner, inner, { fit: "cover", position: "centre" })
  .flatten({ background: WHITE })
  .extend({ top: pad, bottom: pad, left: pad, right: pad, background: WHITE })
  .png({ compressionLevel: 9 })
  .toFile("public/icon-maskable-512.png");
console.log(`public/icon-maskable-512.png  512×512（内图 ${inner}px + 安全边距）`);
