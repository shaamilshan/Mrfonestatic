// Asks for the online settings one at a time, checks them and saves them to .env.online.
// Secrets are not shown while you paste them.
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { v2 as cloudinary } from "cloudinary";
import { MongoClient } from "mongodb";

const file = process.env.ENV_FILE || path.join(import.meta.dirname, "..", ".env.online");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
let hidden = false;
const write = rl._writeToOutput?.bind(rl);
rl._writeToOutput = (text) => (hidden ? undefined : write?.(text));

async function ask(question, { secret = false, check = () => "" } = {}) {
  for (;;) {
    process.stdout.write(`\n${question}${secret ? " (hidden)" : ""}\n> `);
    hidden = secret;
    const { value, done } = await lines.next();
    hidden = false;
    if (done) process.exit(1);
    if (secret) process.stdout.write("\n");
    const answer = value.trim();
    const problem = answer ? check(answer) : "Nothing was pasted.";
    if (!problem) return answer;
    console.log(`  ${problem} Try again.`);
  }
}

console.log("Copy each value from the website, paste it here with Cmd+V, then press Return.");

const address = await ask("1 of 5. MongoDB connection string (starts with mongodb+srv://)", {
  secret: true,
  check: (v) => (/^mongodb(\+srv)?:\/\/[^:/]+(:.*)?@/.test(v) ? "" : "That does not look like a connection string."),
});
const password = await ask("2 of 5. The database user's password", {
  secret: true,
  check: (v) => (/^<.*>$/.test(v) ? "Paste the real password, not <db_password>." : ""),
});
const cloud = await ask("3 of 5. Cloudinary cloud name");
const key = await ask("4 of 5. Cloudinary API key", { check: (v) => (/^\d+$/.test(v) ? "" : "The API key is only numbers.") });
const secret = await ask("5 of 5. Cloudinary API secret", { secret: true });
const admin = await ask("Last one: choose a password for your online admin page (8+ characters)", {
  secret: true,
  check: (v) => (v.length < 8 ? "Use at least 8 characters." : /[\s"'#\\]/.test(v) ? "Leave out spaces, quotes, # and \\." : ""),
});
rl.close();

// Put the password into the address and name the shop's database.
const [, scheme, user, rest] = address.match(/^(mongodb(?:\+srv)?:\/\/)([^:@/]+)(?::.*)?@([^@]+)$/) ?? [];
if (!scheme) {
  console.log("\nCould not read the connection string. Copy it again from Atlas and rerun.");
  process.exit(1);
}
const [host, query] = rest.split("?");
const uri = `${scheme}${user}:${encodeURIComponent(password)}@${host.split("/")[0]}/mrfone_shop${query ? `?${query}` : ""}`;

const old = await readFile(file, "utf8").catch(() => "");
const session = old.match(/^SESSION_SECRET=(.+)$/m)?.[1] || randomBytes(32).toString("hex");
await writeFile(file, `# Values for the online shop. Paste all of these into Vercel too. Never share or commit this file.
MONGODB_URI=${uri}
CLOUDINARY_CLOUD_NAME=${cloud}
CLOUDINARY_API_KEY=${key}
CLOUDINARY_API_SECRET=${secret}
ADMIN_PASSWORD=${admin}
SESSION_SECRET=${session}
`, { mode: 0o600 });
console.log("\nSaved. Checking the connections…");

try {
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 10000 }).connect();
  await client.db().command({ ping: 1 });
  await client.close();
  console.log("  Database: connected");
} catch (error) {
  console.log(`  Database: NOT connected. ${/auth/i.test(error.message) ? "The password is wrong." : "Check that Atlas allows 0.0.0.0/0."}`);
}
try {
  cloudinary.config({ cloud_name: cloud, api_key: key, api_secret: secret });
  await cloudinary.api.ping();
  console.log("  Photos (Cloudinary): connected");
} catch {
  console.log("  Photos (Cloudinary): NOT connected. Check the three Cloudinary values.");
}
