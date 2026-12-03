// Uploading a picture from the admin panel. The picture is made lighter in the browser first (at most 2400 px, smoothed in high quality, .webp 93%), so a photo of
// several MB from a phone becomes about 300-600 KB: the website stays fast. A GIF is sent as it is (to keep its movement).

const MAX_SIDE = 2400;
const LIGHT = 900 * 1024;

async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * k));
    const h = Math.max(1, Math.round(bitmap.height * k));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.93));
    // a web server (or the hosting proxy) may refuse a body of more than about 1 MB: lower the quality step by step until the picture is light enough
    for (const q of [0.85, 0.75, 0.65, 0.55]) {
      if (!blob || blob.type !== "image/webp" || blob.size <= LIGHT) break;
      blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", q));
    }
    // keep the original when the browser cannot make a .webp or when it would not be lighter
    return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Uploads one picture and returns its address (/media/<id>), or an error text. */
export async function uploadPicture(file: File): Promise<{ url: string } | { error: string }> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return { error: "Please choose a JPG, PNG, WEBP or GIF picture." };
  const blob = await shrink(file);
  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.[^.]+$/, "") + (blob.type === "image/webp" ? ".webp" : ""));
  try {
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (res.ok && json.url) return { url: json.url };
    if (json.error) return { error: json.error };
    // no JSON answer: the hosting server or its proxy answered before our code (a page of HTML), so say what the code means
    if (res.status === 413) return { error: "The server refused this picture because it is too big. Choose a smaller picture (under 1 MB is safe)." };
    if (res.status === 401 || res.status === 403) return { error: "Your login has ended. Log in again, then upload the picture." };
    if (res.status >= 500) return { error: `The server had a problem (error ${res.status}). Wait a minute and try again.` };
    return { error: `Could not upload the picture (error ${res.status}).` };
  } catch {
    return { error: "No connection. Please try again." };
  }
}
