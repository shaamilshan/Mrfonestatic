// Runs the shop API on this computer. On Vercel, api/index.js serves the same app.
import app from "./app.js";
import { removeUnusedPhotos } from "./images.js";

await removeUnusedPhotos();

const port = Number(process.env.API_PORT) || 4000;
app.listen(port, "127.0.0.1", (error) => {
  if (!error) return console.log(`Shop API on http://127.0.0.1:${port}`);
  console.error(
    error.code === "EADDRINUSE"
      ? `Shop API did not start: port ${port} is busy. Is the shop already running in another window?`
      : error,
  );
  process.exit(1);
});
