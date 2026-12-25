import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { api, CONDITIONS, type Category, type Laptop, type Photo, type Status } from "./api";
import { STATUS_OPTIONS, type Store } from "./admin-common";
import { readSpecs } from "./readSpecs";

export type Draft = Omit<Laptop, "id" | "price" | "originalPrice"> & { id?: string; price: string; originalPrice: string };

export const EMPTY: Draft = {
  title: "", brand: "", categoryId: "", processor: "", graphics: "", ram: "", storage: "", display: "", os: "",
  year: "", condition: "", batteryHealth: "", warranty: "", accessories: "", description: "", notes: "",
  specs: [], price: "", originalPrice: "", status: "available", featured: false, images: [],
};

type Field = { key: keyof Draft; label: string; hint: string; picks?: string[] };

const SPECS: Field[] = [
  { key: "processor", label: "Processor", hint: "Intel Core i5-1235U", picks: ["Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7", "Apple M2"] },
  { key: "graphics", label: "Graphics", hint: "Intel Iris Xe", picks: ["Intel UHD Graphics", "Intel Iris Xe", "AMD Radeon"] },
  { key: "ram", label: "RAM", hint: "16 GB", picks: ["8 GB", "16 GB", "32 GB"] },
  { key: "storage", label: "Storage", hint: "512 GB SSD", picks: ["256 GB SSD", "512 GB SSD", "1 TB SSD"] },
  { key: "display", label: "Display", hint: "14 inch FHD", picks: ["13.3 inch FHD", "14 inch FHD", "15.6 inch FHD", "16 inch WUXGA"] },
];

/** Tap one to choose it; tap it again to clear. */
function Chips({ options, value, onPick }: { options: { value: string; label: string }[]; value: string; onPick: (value: string) => void }) {
  return (
    <div className="adm-chips">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onPick(value === o.value ? "" : o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
const plain = (list: string[]) => list.map((value) => ({ value, label: value }));

function Step({ number, title, hint, children }: { number: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="adm-card adm-step">
      <header>
        <b>{number}</b>
        <div>
          <h2>{title}</h2>
          {hint && <p>{hint}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

const amount = (digits: string) => (digits ? Number(digits).toLocaleString("en-IN") : "");

/** Shrinks a phone photo before sending: the server refuses anything over a few MB. */
async function shrink(file: File) {
  try {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const paint = canvas.getContext("2d")!;
    paint.fillStyle = "#ffffff";
    paint.fillRect(0, 0, canvas.width, canvas.height);
    paint.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9));
    return small && small.size < file.size ? new File([small], file.name, { type: "image/jpeg" }) : file;
  } catch {
    return file; // not a picture the browser can read; the server will say so
  }
}

const FOUND_NAMES = {
  title: "model", processor: "processor", graphics: "graphics", ram: "RAM", storage: "storage", display: "display", price: "offer price", originalPrice: "actual price",
} as const;

/** Paste a listing or spec sheet and the form fills itself from it. */
function PasteDetails({ brands, onFill }: { brands: string[]; onFill: (found: ReturnType<typeof readSpecs>) => void }) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const fill = () => {
    const all = readSpecs(text, brands, CONDITIONS);
    const keys = (Object.keys(FOUND_NAMES) as (keyof typeof FOUND_NAMES)[]).filter((key) => all[key]);
    if (!keys.length) return setNote("No laptop details found in that text.");
    onFill(Object.fromEntries(keys.map((key) => [key, all[key]])));
    setNote(`Filled ${keys.map((key) => FOUND_NAMES[key]).join(", ")}. Check them before saving.`);
  };
  return (
    <section className="adm-card adm-step adm-paste">
      <header>
        <Sparkles size={20} />
        <div>
          <h2>Paste the details</h2>
          <p>Paste a message or spec list to fill the form.</p>
        </div>
      </header>
      <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} aria-label="Laptop details to read"
        placeholder={"MODEL : HP OMNIBOOK X LAPTOP 16-CP0XXX\nPROCESSOR : Snapdragon X Next Gen (3.88 GHz)\nGRAPHICS : Qualcomm Adreno GPU\nRAM : 32GB\nSTORAGE : 512GB\nDISPLAY : 16 Inch\nACTUAL PRICE : ₹120000\nOFFER PRICE : ₹80000"} />
      <div>
        <button type="button" className="adm-btn adm-btn-primary" disabled={!text.trim()} onClick={fill}>Fill the form</button>
        <p role="status">{note}</p>
      </div>
    </section>
  );
}

export function Editor({ initial, brands, onSaved, onDirty }: {
  initial: Draft;
  brands: Category[];
  onSaved: () => void;
  onDirty: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useEffect(() => {
    onDirty(dirty);
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, onDirty]);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setImages = (change: (images: Photo[]) => Photo[]) => setDraft((d) => ({ ...d, images: change(d.images) }));

  const addPhotos = async (files: File[]) => {
    const picked = files.slice(0, 12 - draft.images.length);
    if (!picked.length) return setError("A laptop can have up to 12 photos.");
    setError("");
    setUploading(picked.length);
    const failed: string[] = [];
    // One at a time, so the order is kept and one bad file doesn't stop the rest.
    for (const file of picked) {
      const form = new FormData();
      form.append("images", await shrink(file));
      try {
        const result = await api<{ saved: Photo[]; failed: string[] }>("/admin/uploads", { method: "POST", body: form });
        setImages((images) => [...images, ...result.saved]);
        failed.push(...result.failed);
      } catch {
        failed.push(file.name);
      }
      setUploading((n) => n - 1);
    }
    if (failed.length) setError(`Could not add: ${failed.join(", ")}. Use JPG, PNG or WebP under 12 MB.`);
  };

  const move = (from: number, to: number) =>
    setImages((images) => {
      const next = [...images];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const stop = (id: string, message: string) => {
      setError(message);
      document.getElementById(id)?.focus();
    };
    if (!draft.title.trim()) return stop("adm-name", "Add the model first.");
    if (draft.status === "available" && !draft.price) return stop("adm-price", "Add an offer price, or set the status to Hidden.");
    setSaving(true);
    setError("");
    try {
      // Brand isn't asked for: it comes from the model name.
      const brand = readSpecs(draft.title, brands.map((b) => b.name), CONDITIONS).brand ?? draft.brand;
      await api(draft.id ? `/admin/products/${draft.id}` : "/admin/products", { method: draft.id ? "PUT" : "POST", body: { ...draft, brand } });
      onDirty(false);
      onSaved();
    } catch (problem) {
      setError((problem as Error).message);
      setSaving(false);
    }
  };

  const price = Number(draft.price);
  const original = Number(draft.originalPrice);
  const off = price && original > price ? Math.round((1 - price / original) * 100) : 0;

  const money = (key: "price" | "originalPrice", label: string, id?: string) => (
    <label>
      {label}
      <span className="adm-money">
        <i>₹</i>
        <input id={id} inputMode="numeric" placeholder="0" value={amount(draft[key])} onChange={(e) => set(key, e.target.value.replace(/\D/g, "").slice(0, 8))} />
      </span>
    </label>
  );

  return (
    <form className="adm-editor" onSubmit={save} noValidate>
      <div className="adm-title">
        <div>
          <a className="adm-back" href="#/admin/products">← Products</a>
          <h1>{draft.id ? initial.title : "Add a laptop"}</h1>
        </div>
        {draft.id && initial.status !== "hidden" && <a className="adm-btn" href={`#/offers/${draft.id}`}>View in store</a>}
      </div>

      <div className="adm-columns">
        <div className="adm-stack">
          <PasteDetails brands={brands.map((b) => b.name)} onFill={(found) => setDraft((d) => ({ ...d, ...found }))} />
          <Step number={1} title="Photos" hint="Add a few at once. The first one is the cover.">
            <ul className={`adm-photos${draft.images.length ? "" : " adm-photos-none"}`}>
              {draft.images.map((image, i) => (
                <li key={image.id}>
                  <img src={image.url} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span>Cover</span>}
                  <div>
                    <button type="button" aria-label="Move left" title="Move left" disabled={i === 0} onClick={() => move(i, i - 1)}>←</button>
                    <button type="button" aria-label="Make cover" title="Make cover" disabled={i === 0} onClick={() => move(i, 0)}>★</button>
                    <button type="button" aria-label="Move right" title="Move right" disabled={i === draft.images.length - 1} onClick={() => move(i, i + 1)}>→</button>
                    <button type="button" aria-label="Remove photo" title="Remove" onClick={() => setImages((list) => list.filter((p) => p.id !== image.id))}>✕</button>
                  </div>
                </li>
              ))}
              <li>
                <label className="adm-drop" onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); addPhotos([...e.dataTransfer.files]); }}>
                  <ImagePlus size={24} />
                  {uploading ? `Uploading, ${uploading} left…` : draft.images.length ? "Add more" : "Drop photos here, or click to choose"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading > 0}
                    onChange={(e) => { addPhotos([...(e.target.files ?? [])]); e.target.value = ""; }} />
                </label>
              </li>
            </ul>
          </Step>

          <Step number={2} title="Laptop details" hint="Tap a suggestion or type your own.">
            <label>
              Model
              <input id="adm-name" value={draft.title} placeholder="HP EliteBook 840 G8" onChange={(e) => set("title", e.target.value)} />
            </label>
            <div className="adm-fields">
              {SPECS.map(({ key, label, hint, picks }) => (
                <div className="adm-group" key={key}>
                  <label>
                    {label}
                    <input value={draft[key] as string} placeholder={hint} onChange={(e) => set(key, e.target.value as never)} />
                  </label>
                  {picks && <Chips options={plain(picks)} value={draft[key] as string} onPick={(v) => set(key, v as never)} />}
                </div>
              ))}
            </div>
            <div className="adm-fields">
              {money("originalPrice", "Actual price")}
              {money("price", "Offer price", "adm-price")}
            </div>
            <p className={off ? "adm-off" : "adm-hint"}>
              {off ? `Customers see ${off}% off and save ₹${amount(String(original - price))}.`
                : original && original < price ? "The actual price is lower than the offer price."
                : "Add the actual price to show the offer."}
            </p>
          </Step>
        </div>

        <aside className="adm-stack adm-aside">
          <section className="adm-card adm-stack-tight">
            <h2>Visibility</h2>
            <div className="adm-segment" role="group" aria-label="Status">
              {STATUS_OPTIONS.map((o) => (
                <button key={o.value} type="button" aria-pressed={draft.status === o.value} onClick={() => set("status", o.value as Status)}>{o.label}</button>
              ))}
            </div>
          </section>

          <section className="adm-card adm-preview">
            <h2>How it looks in the store</h2>
            {draft.images[0] ? <img src={draft.images[0].url} alt="" /> : <span className="adm-preview-none">No photo yet</span>}
            <strong>{draft.title || "Laptop name"}</strong>
            <small>{[draft.ram, draft.storage, draft.display].filter(Boolean).join(" · ") || "Details appear here"}</small>
            <p>
              <b>{price ? `₹${amount(draft.price)}` : "₹—"}</b>
              {off > 0 && <><s>₹{amount(draft.originalPrice)}</s><em>{off}% off</em></>}
            </p>
          </section>
        </aside>
      </div>

      <div className="adm-savebar">
        {error ? <p className="adm-error" role="alert">{error}</p> : <p className="adm-hint">{dirty ? "Not saved yet" : "No changes"}</p>}
        <a className="adm-btn" href="#/admin/products">{dirty ? "Discard" : "Close"}</a>
        <button className="adm-btn adm-btn-primary" type="submit" disabled={saving || uploading > 0}>
          {saving ? "Saving…" : draft.id ? "Save changes" : "Add laptop"}
        </button>
      </div>
    </form>
  );
}
