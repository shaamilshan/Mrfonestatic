import { MongoClient, ObjectId } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mrfone_shop", {
  serverSelectionTimeoutMS: 5000,
});
await client.connect();
// An Atlas address often names no database, which would silently mean "test".
const db = client.db().databaseName === "test" ? client.db("mrfone_shop") : client.db();

export const products = db.collection("products");
export const categories = db.collection("categories");
export const uploads = db.collection("uploads");
export const brands = db.collection("brands");
export const logins = db.collection("logins");
export const closeDb = () => client.close();
export const toId = (value) => (ObjectId.isValid(value) ? new ObjectId(value) : null);

await categories.createIndex({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
// Wrong-password counts delete themselves after their 15 minutes.
await logins.createIndex({ until: 1 }, { expireAfterSeconds: 0 });

// First run only: start with the common brands and any already used on a laptop.
const firstBrandRun = !(await db.listCollections({ name: "brands" }).hasNext());
await brands.createIndex({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
if (firstBrandRun) {
  const used = (await products.distinct("brand")).filter(Boolean);
  const names = new Map(["HP", "Dell", "Lenovo", "Apple", "Asus", "Acer", ...used].map((name) => [name.toLowerCase(), name]));
  await brands.insertMany([...names.values()].map((name) => ({ name })));
}
