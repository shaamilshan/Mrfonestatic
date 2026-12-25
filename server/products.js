import { categories, toId, uploads } from "./db.js";

export const STATUSES = ["available", "sold", "hidden"];
const CONDITIONS = ["", "Open box", "Like new", "Excellent", "Good", "Fair"];
const TEXT_FIELDS = {
  brand: 40, processor: 120, graphics: 120, ram: 40, storage: 60, display: 80, os: 60,
  year: 10, batteryHealth: 40, warranty: 120, accessories: 200, description: 3000, notes: 2000,
};

export class InputError extends Error {}

const text = (value, max) => String(value ?? "").trim().slice(0, max);

function price(value, label) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0 || number > 10_000_000) {
    throw new InputError(`${label} must be a whole number of rupees.`);
  }
  return number;
}

/** Turns whatever the admin form sent into a clean document. */
export async function parseProduct(body = {}) {
  const doc = { title: text(body.title, 140) };
  if (!doc.title) throw new InputError("Give the laptop a name.");
  for (const [field, max] of Object.entries(TEXT_FIELDS)) doc[field] = text(body[field], max);
  doc.condition = CONDITIONS.includes(body.condition) ? body.condition : "";
  doc.status = STATUSES.includes(body.status) ? body.status : "hidden";
  doc.featured = body.featured === true;
  doc.price = price(body.price, "Offer price");
  doc.originalPrice = price(body.originalPrice, "Original price");
  if (doc.status === "available" && !doc.price) throw new InputError("Add an offer price, or save it as hidden.");
  if (doc.price && doc.originalPrice && doc.originalPrice < doc.price) {
    throw new InputError("Original price cannot be lower than the offer price.");
  }

  const categoryId = toId(body.categoryId);
  doc.categoryId = categoryId && (await categories.findOne({ _id: categoryId })) ? String(categoryId) : "";

  doc.specs = (Array.isArray(body.specs) ? body.specs : [])
    .map((spec) => ({ label: text(spec?.label, 40), value: text(spec?.value, 160) }))
    .filter((spec) => spec.label && spec.value)
    .slice(0, 20);

  const ids = (Array.isArray(body.images) ? body.images : []).map((image) => toId(image?.id)).filter(Boolean);
  if (ids.length > 12) throw new InputError("A laptop can have up to 12 photos.");
  const found = await uploads.find({ _id: { $in: ids } }).toArray();
  const byId = new Map(found.map((record) => [String(record._id), record.url]));
  doc.images = [...new Set(ids.map(String))].filter((id) => byId.has(id)).map((id) => ({ id, url: byId.get(id) }));
  return doc;
}

export function present({ _id, notes, ...product }, { admin = false } = {}) {
  return { id: String(_id), ...product, ...(admin ? { notes } : {}) };
}
