// Copies the laptops and photos on this computer to the online database and Cloudinary.
//   npm run go-live            copy, using the values in .env.online
import { readFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { MongoClient } from "mongodb";

const { MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
if (![MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET].every(Boolean)) {
  console.error("Fill in MONGODB_URI and the three CLOUDINARY_ values in .env.online first.");
  process.exit(1);
}
cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

const open = async (uri) => {
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 10000 }).connect();
  const db = client.db().databaseName === "test" ? client.db("mrfone_shop") : client.db();
  return { client, db };
};
const here = await open(process.env.LOCAL_MONGODB_URI || "mongodb://127.0.0.1:27017/mrfone_shop");
const online = await open(MONGODB_URI);

try {
  // Never write over laptops that were edited online.
  if (await online.db.collection("products").countDocuments()) {
    throw new Error("The online shop already has laptops, so nothing was copied.");
  }

  const laptops = await here.db.collection("products").find().toArray();
  const wanted = new Set(laptops.flatMap((laptop) => laptop.images.map((image) => image.id)));
  const photos = (await here.db.collection("uploads").find().toArray()).filter((record) => wanted.has(String(record._id)));
  const folder = path.join(import.meta.dirname, "..", "server", "uploads");
  const urls = new Map();

  for (const [index, photo] of photos.entries()) {
    let record = await online.db.collection("uploads").findOne({ _id: photo._id }); // sent by an earlier try
    if (!record) {
      record = photo;
      if (photo.storage === "local") {
        const data = await readFile(path.join(folder, path.basename(photo.ref)));
        const sent = await cloudinary.uploader.upload(`data:image/jpeg;base64,${data.toString("base64")}`, { folder: "mrfone/laptops" });
        record = { ...photo, storage: "cloudinary", url: sent.secure_url, ref: sent.public_id };
      }
      await online.db.collection("uploads").insertOne(record);
    }
    urls.set(String(photo._id), record.url);
    console.log(`Photo ${index + 1} of ${photos.length}`);
  }

  for (const name of ["categories", "brands"]) {
    const list = await here.db.collection(name).find().toArray();
    await online.db.collection(name).deleteMany({});
    if (list.length) await online.db.collection(name).insertMany(list);
  }
  if (laptops.length) {
    await online.db.collection("products").insertMany(
      laptops.map((laptop) => ({ ...laptop, images: laptop.images.map(({ id }) => ({ id, url: urls.get(id) })).filter((image) => image.url) })),
    );
  }
  console.log(`Done: ${laptops.length} laptops and ${photos.length} photos are online.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await Promise.all([here.client.close(), online.client.close()]);
}
