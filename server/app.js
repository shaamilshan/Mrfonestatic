import express from "express";
import multer from "multer";
import { brands, categories, products, toId, uploads } from "./db.js";
import { login, logout, requireAdmin } from "./auth.js";
import { deleteImages, removeUnusedPhotos, saveImage, UPLOAD_DIR, useCloudinary } from "./images.js";
import { InputError, parseProduct, present, STATUSES } from "./products.js";

const app = express();
app.disable("x-powered-by");
// Behind Vercel's proxy, needed to see the visitor's address and that the page is https.
if (process.env.VERCEL) app.set("trust proxy", 1);
app.use(express.json({ limit: "200kb" }));
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d", index: false }));

const newestFirst = { featured: -1, createdAt: -1 };
/** When a laptop was marked sold; kept while it stays sold, for the sales chart. */
const soldAt = (status, current) => (status === "sold" ? (current?.soldAt ?? new Date()) : null);
const listNames = async (collection) =>
  (await collection.find().sort({ name: 1 }).toArray()).map(({ _id, name }) => ({ id: String(_id), name }));
const notFound = (res) => res.status(404).json({ error: "Not found." });

// Public
app.get("/api/categories", async (_req, res) => res.json(await listNames(categories)));
app.get("/api/brands", async (_req, res) => res.json(await listNames(brands)));
app.get("/api/products", async (_req, res) => {
  const list = await products.find({ status: { $ne: "hidden" } }).sort(newestFirst).toArray();
  res.json(list.map((item) => present(item)));
});
app.get("/api/products/:id", async (req, res) => {
  const _id = toId(req.params.id);
  const item = _id && (await products.findOne({ _id, status: { $ne: "hidden" } }));
  return item ? res.json(present(item)) : notFound(res);
});

// Admin
// Signing in is also when forgotten uploads are tidied away.
app.post("/api/admin/login", login, () => removeUnusedPhotos().catch((error) => console.warn(error.message)));
app.post("/api/admin/logout", logout);
const admin = express.Router();
admin.use(requireAdmin);

admin.get("/me", (_req, res) => res.json({ ok: true, storage: useCloudinary ? "Cloudinary" : "this computer" }));
admin.get("/products", async (_req, res) => {
  const list = await products.find().sort(newestFirst).toArray();
  res.json(list.map((item) => present(item, { admin: true })));
});
admin.post("/products", async (req, res) => {
  const doc = await parseProduct(req.body);
  const now = new Date();
  const { insertedId } = await products.insertOne({ ...doc, soldAt: soldAt(doc.status), createdAt: now, updatedAt: now });
  res.status(201).json({ id: String(insertedId) });
});
admin.put("/products/:id", async (req, res) => {
  const _id = toId(req.params.id);
  const current = _id && (await products.findOne({ _id }));
  if (!current) return notFound(res);
  const doc = await parseProduct(req.body);
  await products.updateOne({ _id }, { $set: { ...doc, soldAt: soldAt(doc.status, current), updatedAt: new Date() } });
  const kept = new Set(doc.images.map((image) => image.id));
  await deleteImages(current.images.filter((image) => !kept.has(image.id)).map((image) => toId(image.id)));
  res.json({ ok: true });
});
admin.patch("/products/:id/status", async (req, res) => {
  const _id = toId(req.params.id);
  const current = _id && (await products.findOne({ _id }));
  if (!current) return notFound(res);
  const status = req.body?.status;
  if (!STATUSES.includes(status)) throw new InputError("Unknown status.");
  if (status === "available" && !current.price) throw new InputError("Add an offer price first.");
  await products.updateOne({ _id }, { $set: { status, soldAt: soldAt(status, current), updatedAt: new Date() } });
  res.json({ ok: true });
});
admin.delete("/products/:id", async (req, res) => {
  const _id = toId(req.params.id);
  const current = _id && (await products.findOne({ _id }));
  if (!current) return notFound(res);
  await products.deleteOne({ _id });
  await deleteImages(current.images.map((image) => toId(image.id)));
  res.json({ ok: true });
});

// Categories and brands are both a list of names. Laptops point at a category by id and carry the brand's name.
const lists = [
  { path: "categories", collection: categories, field: "categoryId", held: (id) => id },
  { path: "brands", collection: brands, field: "brand", held: (_id, name) => name },
];
for (const { path, collection, field, held } of lists) {
  const nameFrom = (body) => {
    const name = String(body?.name ?? "").trim().slice(0, 40);
    if (!name) throw new InputError("Type a name first.");
    return name;
  };
  admin.post(`/${path}`, async (req, res) => {
    const { insertedId } = await collection.insertOne({ name: nameFrom(req.body) });
    res.status(201).json({ id: String(insertedId) });
  });
  admin.put(`/${path}/:id`, async (req, res) => {
    const _id = toId(req.params.id);
    const current = _id && (await collection.findOne({ _id }));
    if (!current) return notFound(res);
    const name = nameFrom(req.body);
    await collection.updateOne({ _id }, { $set: { name } });
    if (field === "brand") await products.updateMany({ brand: current.name }, { $set: { brand: name } });
    res.json({ ok: true });
  });
  admin.delete(`/${path}/:id`, async (req, res) => {
    const _id = toId(req.params.id);
    const current = _id && (await collection.findOne({ _id }));
    if (!current) return notFound(res);
    await collection.deleteOne({ _id });
    await products.updateMany({ [field]: held(req.params.id, current.name) }, { $set: { [field]: "" } });
    res.json({ ok: true });
  });
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024, files: 12 } });
admin.post("/uploads", upload.array("images", 12), async (req, res) => {
  // Vercel cannot keep files, so photos there have to go to Cloudinary.
  if (process.env.VERCEL && !useCloudinary) throw new InputError("Add the Cloudinary keys in Vercel to upload photos.");
  const saved = [];
  const failed = [];
  for (const file of req.files ?? []) {
    try {
      saved.push(await saveImage(file.buffer));
    } catch (error) {
      console.warn("Upload failed:", error.message);
      failed.push(file.originalname);
    }
  }
  res.json({ saved, failed });
});

app.use("/api/admin", admin);
app.use("/api", (_req, res) => notFound(res));

app.use((error, _req, res, _next) => {
  if (error instanceof InputError) return res.status(400).json({ error: error.message });
  if (error instanceof multer.MulterError) return res.status(400).json({ error: "Up to 12 photos, 12 MB each." });
  if (error?.code === 11000) return res.status(400).json({ error: "That name is already on the list." });
  if (error?.type === "entity.parse.failed") return res.status(400).json({ error: "Bad request." });
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

export default app;
