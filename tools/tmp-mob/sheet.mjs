import sharp from "sharp";
const [dir, out, cols, names, width = "300"] = process.argv.slice(2);
const list = names.split(","), meta = await sharp(`${dir}/${list[0]}.jpg`).metadata(), W = Number(width), H = Math.round((meta.height * W) / meta.width), n = Number(cols), layers = [];
for (const [i, name] of list.entries()) {
  const x = (i % n) * (W + 8), y = Math.floor(i / n) * (H + 24);
  layers.push({ input: Buffer.from(`<svg width="${W}" height="22"><text x="4" y="16" font-size="15" font-family="Arial">${name}</text></svg>`), left: x, top: y });
  layers.push({ input: await sharp(`${dir}/${name}.jpg`).resize(W, H).toBuffer(), left: x, top: y + 22 });
}
await sharp({ create: { width: n * (W + 8), height: Math.ceil(list.length / n) * (H + 24), channels: 3, background: "#fff" } }).composite(layers).jpeg({ quality: 82 }).toFile(out);
