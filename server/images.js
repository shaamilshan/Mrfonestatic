import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import { products, uploads } from "./db.js";

export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "uploads");

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
export const useCloudinary = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET);
if (useCloudinary) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/** Re-encodes the photo (which also drops location data), then stores it. Throws if it is not an image. */
export async function saveImage(input) {
  const image = sharp(input, { limitInputPixels: 60_000_000 });
  const { format } = await image.metadata();
  if (!["jpeg", "png", "webp"].includes(format)) throw new Error("Only JPG, PNG or WebP photos are allowed.");
  const data = await image
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();

  let record;
  if (useCloudinary) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "mrfone/laptops" }, (error, value) => (error ? reject(error) : resolve(value)))
        .end(data);
    });
    record = { url: result.secure_url, storage: "cloudinary", ref: result.public_id };
  } else {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const name = `${randomUUID()}.jpg`;
    await writeFile(path.join(UPLOAD_DIR, name), data);
    record = { url: `/uploads/${name}`, storage: "local", ref: name };
  }
  const { insertedId } = await uploads.insertOne({ ...record, createdAt: new Date() });
  return { id: String(insertedId), url: record.url };
}

export async function deleteImages(ids) {
  for (const _id of ids) {
    const record = await uploads.findOne({ _id });
    if (!record) continue;
    try {
      if (record.storage === "cloudinary") await cloudinary.uploader.destroy(record.ref);
      else await unlink(path.join(UPLOAD_DIR, path.basename(record.ref)));
    } catch (error) {
      console.warn("Could not delete image:", error.message);
    }
    await uploads.deleteOne({ _id });
  }
}

/** Photos uploaded in a form that was never saved are removed after a day. */
export async function removeUnusedPhotos() {
  const inUse = new Set((await products.distinct("images.id")).map(String));
  const old = await uploads.find({ createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }).toArray();
  await deleteImages(old.filter((record) => !inUse.has(String(record._id))).map((record) => record._id));
}
