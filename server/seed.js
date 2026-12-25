// Fills an empty shop with the six laptops from the year end sale folder.
// Usage: npm run seed -- "/path/to/mrfone year end sale"
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { categories, closeDb, products } from "./db.js";
import { saveImage } from "./images.js";

const source = process.argv[2];
if (!source) throw new Error('Pass the photo folder: npm run seed -- "/path/to/folder"');
if (await products.countDocuments()) {
  console.log("The shop already has laptops, so nothing was added.");
  await closeDb();
  process.exit(0);
}

const folders = await readdir(source, { withFileTypes: true });
const photo = async (model, stamp) => {
  const folder = folders.find((entry) => entry.isDirectory() && entry.name.includes(model));
  if (!folder) throw new Error(`No folder for ${model}`);
  const dir = path.join(source, folder.name);
  const name = (await readdir(dir)).find((file) => file.endsWith(` ${stamp}.jpeg`));
  if (!name) throw new Error(`No photo ${stamp} for ${model}`);
  return saveImage(await readFile(path.join(dir, name)));
};

const categoryId = {};
for (const name of ["Business", "Everyday", "Premium", "Workstation", "2-in-1 Touch"]) {
  const found = await categories.findOne({ name });
  categoryId[name] = String(found?._id ?? (await categories.insertOne({ name })).insertedId);
}

const laptops = [
  { model: "OMNIBOOK X", title: "HP OmniBook X 16", category: "Premium", price: 80000, status: "available", featured: true,
    processor: "Snapdragon X Next Gen (3.88 GHz)", graphics: "Qualcomm Adreno GPU", ram: "32 GB", storage: "512 GB", display: "16 inch touch",
    photos: ["2.28.25 PM (2)", "2.28.25 PM (1)", "2.28.25 PM", "2.28.25 PM (3)"],
    notes: "Check before selling: its About screen showed a Windows Dev build whose evaluation date has passed." },
  { model: "OMNIBOOK 5", title: "HP OmniBook 5 16", category: "Everyday", price: 70000, status: "available",
    processor: "Intel Core Ultra 7 255U (2.00 GHz)", graphics: "Intel Graphics", ram: "16 GB", storage: "512 GB", display: "16 inch",
    photos: ["2.22.02 PM", "2.22.02 PM (3)", "2.22.01 PM (1)", "2.22.02 PM (1)", "2.22.02 PM (4)"] },
  { model: "ELITEBOOK", title: "HP EliteBook 645 G14", category: "Business", price: 60000, status: "available",
    processor: "AMD Ryzen 7 Pro 7735U (2.70 GHz)", graphics: "AMD Radeon Graphics", ram: "16 GB", storage: "1 TB", display: "14 inch",
    photos: ["1.15.05 PM", "1.15.04 PM (1)"] },
  { model: "OMNIBOOK 3", title: "HP OmniBook 3 17", category: "Everyday", price: 45000, status: "available",
    processor: "13th Gen Intel Core i7-1355U (1.70 GHz)", graphics: "Intel UHD Graphics", ram: "16 GB", storage: "512 GB", display: "17 inch",
    photos: ["2.29.59 PM (1)", "2.29.59 PM", "2.29.59 PM (2)"],
    notes: "One lid photo showed a different colour, so it was left out." },
  { model: "ZBOOK", title: "HP ZBook 8 16 Mobile Workstation", category: "Workstation", price: 62500, status: "hidden",
    processor: "", graphics: "Intel Graphics", ram: "16 GB", storage: "512 GB", display: "16 inch",
    photos: ["2.25.06 PM (1)", "2.25.06 PM (3)", "2.25.06 PM"],
    notes: 'Hidden: processor reads "Genuine Intel 0000", possibly an engineering sample. Check with the supplier.' },
  { model: "ENVY", title: "HP Envy x360 13 Convertible", category: "2-in-1 Touch", price: null, status: "hidden",
    processor: "AMD Ryzen 5 4500U (2.38 GHz)", graphics: "AMD Radeon Graphics", ram: "8 GB", storage: "512 GB", display: "13.3 inch touch",
    photos: ["2.32.30 PM (1)"],
    notes: "Hidden: no price yet. Add the price, then set it to Available." },
];

let age = 0;
for (const { model, photos, category, ...laptop } of laptops) {
  const images = [];
  for (const stamp of photos) images.push(await photo(model, stamp));
  const createdAt = new Date(Date.now() - age++ * 1000);
  await products.insertOne({
    brand: "HP", condition: "", os: "", year: "", batteryHealth: "", warranty: "", accessories: "", description: "",
    notes: "", featured: false, originalPrice: null, specs: [], ...laptop,
    categoryId: categoryId[category], images, createdAt, updatedAt: createdAt,
  });
  console.log("Added", laptop.title, `(${images.length} photos)`);
}
await closeDb();
