import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { api, CONDITIONS, type Category, type Laptop, type Photo, type Status } from "./api";
import { STATUS_OPTIONS, type Store } from "./admin-common";

export type Draft = Omit<Laptop, "id" | "price" | "originalPrice"> & { id?: string; price: string; originalPrice: string };

export const EMPTY: Draft = {
  title: "", brand: "", categoryId: "", processor: "", graphics: "", ram: "", storage: "", display: "", os: "",
  year: "", condition: "", batteryHealth: "", warranty: "", accessories: "", description: "", notes: "",
  specs: [], price: "", originalPrice: "", status: "available", featured: false, images: [],
};

type Field = { key: keyof Draft; label: string; hint: string; picks?: string[] };

const SPECS: Field[] = [
  { key: "processor", label: "Processor", hint: "Intel Core i5-1235U", picks: ["Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7", "Apple M2"] },
  { key: "ram", label: "RAM", hint: "16 GB", picks: ["8 GB", "16 GB", "32 GB"] },
  { key: "storage", label: "Storage", hint: "512 GB SSD", picks: ["256 GB SSD", "512 GB SSD", "1 TB SSD"] },
  { key: "graphics", label: "Graphics card", hint: "Intel Iris Xe", picks: ["Intel UHD Graphics", "Intel Iris Xe", "AMD Radeon"] },
  { key: "display", label: "Screen", hint: "14 inch FHD", picks: ["13.3 inch FHD", "14 inch FHD", "15.6 inch FHD", "16 inch WUXGA"] },
  { key: "batteryHealth", label: "Battery health", hint: "90%" },
  { key: "warranty", label: "Warranty", hint: "6 months shop warranty", picks: ["1 month shop warranty", "3 months shop warranty", "6 months shop warranty"] },
  { key: "accessories", label: "In the box", hint: "Charger, bag", picks: ["Charger", "Charger and bag"] },
];

/** Tap one to choose it; tap it again to clear. */
function Chips({ options, value, onPick, onAdd }: {
  options: { value: string; label: string }[];
  value: string;
  onPick: (value: string) => void;
  /** When given, a "+ New" chip adds to the list and reports success. */
  onAdd?: (name: string) => Promise<boolean>;
}) {
  const [name, setName] = useState<string | null>(null);
  const add = async () => {
    if (name?.trim() && (await onAdd!(name.trim()))) setName(null);
  };
  return (
    <div className="ad-chips">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onPick(value === o.value ? "" : o.value)}>{o.label}</button>
      ))}
      {onAdd && name === null && <button type="button" className="ad-chip-new" onClick={() => setName("")}>+ New</button>}
      {onAdd && name !== null && (
        <span className="ad-chip-add">
          <input aria-label="New name" placeholder="Type a name" value={name} autoFocus onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              // Enter would otherwise save the whole laptop.
              if (e.key === "Enter") { e.preventDefault(); add(); }
              if (e.key === "Escape") setName(null);
            }} />
          <button type="button" onClick={add}>Add</button>
          <button type="button" aria-label="Cancel" onClick={() => setName(null)}>✕</button>
        </span>
      )}
    </div>
  );
}
const plain = (list: string[]) => list.map((value) => ({ value, label: value }));

function Step({ number, title, hint, children }: { number: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="ad-card ad-step">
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

export function Editor({ initial, categories, brands, run, onSaved, onDirty }: {
  initial: Draft;
  categories: Category[];
  brands: Category[];
  run: Store["run"];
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
    if (!draft.title.trim()) return stop("ad-name", "Give the laptop a name first.");
    if (draft.status === "available" && !draft.price) return stop("ad-price", "Add an offer price, or set the status to Hidden.");
    setSaving(true);
    setError("");
    try {
      await api(draft.id ? `/admin/products/${draft.id}` : "/admin/products", { method: draft.id ? "PUT" : "POST", body: draft });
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
  const category = categories.find((c) => c.id === draft.categoryId)?.name;
  const checks: [string, boolean][] = [
    ["Photos", draft.images.length > 0],
    ["Name", !!draft.title.trim()],
    ["Offer price", !!price],
    ["Condition", !!draft.condition],
    ["Processor, RAM and storage", !!(draft.processor && draft.ram && draft.storage)],
    ["Battery and warranty", !!(draft.batteryHealth && draft.warranty)],
  ];
  const done = checks.filter(([, ok]) => ok).length;

  /** A first draft made only from what has been filled in. */
  const describe = () => {
    const specs = [draft.processor, draft.ram && `${draft.ram} RAM`, draft.storage, draft.display, draft.graphics].filter(Boolean);
    set("description", [
      `${draft.title.trim()}${draft.condition ? ` in ${draft.condition.toLowerCase()} condition` : ""}.`,
      specs.length ? `It has ${specs.join(", ")}.` : "",
      draft.batteryHealth && `Battery health: ${draft.batteryHealth}.`,
      draft.warranty && `Warranty: ${draft.warranty}.`,
      draft.accessories && `In the box: ${draft.accessories}.`,
      "Visit Mr.Fone, Koduvally, or message us on WhatsApp.",
    ].filter(Boolean).join(" "));
  };

  const money = (key: "price" | "originalPrice", label: string, id?: string) => (
    <label>
      {label}
      <span className="ad-money">
        <i>₹</i>
        <input id={id} inputMode="numeric" placeholder="0" value={amount(draft[key])} onChange={(e) => set(key, e.target.value.replace(/\D/g, "").slice(0, 8))} />
      </span>
    </label>
  );

  return (
    <form className="ad-editor" onSubmit={save} noValidate>
      <div className="ad-title">
        <div>
          <a className="ad-back" href="#/admin/products">← Products</a>
          <h1>{draft.id ? initial.title : "Add a laptop"}</h1>
        </div>
        {draft.id && initial.status !== "hidden" && <a className="ad-btn" href={`#/offers/${draft.id}`}>View in store</a>}
      </div>

      <div className="ad-columns">
        <div className="ad-stack">
          <Step number={1} title="Photos" hint="Add a few at once. The first one is the cover.">
            <ul className={`ad-photos${draft.images.length ? "" : " ad-photos-none"}`}>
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
                <label className="ad-drop" onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); addPhotos([...e.dataTransfer.files]); }}>
                  <ImagePlus size={24} />
                  {uploading ? `Uploading, ${uploading} left…` : draft.images.length ? "Add more" : "Drop photos here, or click to choose"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading > 0}
                    onChange={(e) => { addPhotos([...(e.target.files ?? [])]); e.target.value = ""; }} />
                </label>
              </li>
            </ul>
          </Step>

          <Step number={2} title="About the laptop">
            <label>
              Name
              <input id="ad-name" value={draft.title} placeholder="HP EliteBook 840 G8" onChange={(e) => {
                const title = e.target.value;
                const brand = brands.find((b) => title.toLowerCase().startsWith(`${b.name.toLowerCase()} `))?.name;
                setDraft((d) => ({ ...d, title, brand: d.brand || brand || "" }));
              }} />
            </label>
            <div className="ad-group" role="group" aria-label="Brand">
              <p>Brand</p>
              <Chips
                options={plain([...brands.map((b) => b.name), ...(draft.brand && !brands.some((b) => b.name === draft.brand) ? [draft.brand] : [])])}
                value={draft.brand}
                onPick={(v) => set("brand", v)}
                onAdd={async (name) => {
                  const ok = await run(() => api("/admin/brands", { method: "POST", body: { name } }), "Brand added");
                  if (ok) set("brand", name);
                  return ok;
                }}
              />
            </div>
            <div className="ad-group" role="group" aria-label="Category">
              <p>Category</p>
              <Chips
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                value={draft.categoryId}
                onPick={(v) => set("categoryId", v)}
                onAdd={async (name) => {
                  let id = "";
                  const ok = await run(async () => {
                    ({ id } = await api<{ id: string }>("/admin/categories", { method: "POST", body: { name } }));
                  }, "Category added");
                  if (ok) set("categoryId", id);
                  return ok;
                }}
              />
            </div>
            <div className="ad-group" role="group" aria-label="Condition">
              <p>Condition</p>
              <Chips options={plain(CONDITIONS)} value={draft.condition} onPick={(v) => set("condition", v)} />
            </div>
          </Step>

          <Step number={3} title="Price">
            <div className="ad-fields">
              {money("price", "Selling price", "ad-price")}
              {money("originalPrice", "Original price (optional)")}
            </div>
            <p className={off ? "ad-off" : "ad-hint"}>
              {off ? `Customers see ${off}% off and save ₹${amount(String(original - price))}.`
                : original && original < price ? "The original price is lower than the selling price."
                : "Add the original price to show a discount."}
            </p>
          </Step>

          <Step number={4} title="Specifications" hint="Tap a suggestion or type your own. Skip what you don't know.">
            <div className="ad-fields">
              {SPECS.map(({ key, label, hint, picks }) => (
                <div className="ad-group" key={key}>
                  <label>
                    {label}
                    <input value={draft[key] as string} placeholder={hint} onChange={(e) => set(key, e.target.value as never)} />
                  </label>
                  {picks && <Chips options={plain(picks)} value={draft[key] as string} onPick={(v) => set(key, v as never)} />}
                </div>
              ))}
            </div>
            {draft.specs.map((spec, i) => (
              <div className="ad-inline" key={i}>
                <input aria-label="Detail name" placeholder="Name, e.g. Ports" value={spec.label}
                  onChange={(e) => set("specs", draft.specs.map((s, j) => (j === i ? { ...s, label: e.target.value } : s)))} />
                <input aria-label="Detail value" placeholder="Value" value={spec.value}
                  onChange={(e) => set("specs", draft.specs.map((s, j) => (j === i ? { ...s, value: e.target.value } : s)))} />
                <button type="button" className="ad-btn" aria-label="Remove detail" onClick={() => set("specs", draft.specs.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
            <button type="button" className="ad-btn" onClick={() => set("specs", [...draft.specs, { label: "", value: "" }])}>+ Add another detail</button>
          </Step>

          <Step number={5} title="Description" hint="Customers see this.">
            <textarea aria-label="Description" rows={5} placeholder="Anything a buyer should know" value={draft.description} onChange={(e) => set("description", e.target.value)} />
            {!draft.description && (
              <button type="button" className="ad-btn" disabled={!draft.title.trim()} onClick={describe}>
                <Sparkles size={14} />&nbsp;Write it from the details above
              </button>
            )}
          </Step>
        </div>

        <aside className="ad-stack ad-aside">
          <section className="ad-card ad-stack-tight">
            <h2>Visibility</h2>
            <div className="ad-segment" role="group" aria-label="Status">
              {STATUS_OPTIONS.map((o) => (
                <button key={o.value} type="button" aria-pressed={draft.status === o.value} onClick={() => set("status", o.value as Status)}>{o.label}</button>
              ))}
            </div>
            <label className="ad-switch">
              Show first in store
              <input type="checkbox" role="switch" checked={draft.featured} onChange={(e) => set("featured", e.target.checked)} />
            </label>
          </section>

          <section className="ad-card ad-stack-tight">
            <h2>Listing checklist <span>{done}/{checks.length}</span></h2>
            <progress max={checks.length} value={done} aria-label="Listing completeness" />
            <ul className="ad-checks">
              {checks.map(([label, ok]) => <li key={label} className={ok ? "ad-ok" : ""}>{label}</li>)}
            </ul>
          </section>

          <section className="ad-card ad-stack-tight">
            <h2>Private note</h2>
            <textarea aria-label="Private note" rows={3} placeholder="Only you see this" value={draft.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
          </section>

          <section className="ad-card ad-preview">
            <h2>How it looks in the store</h2>
            {draft.images[0] ? <img src={draft.images[0].url} alt="" /> : <span className="ad-preview-none">No photo yet</span>}
            <strong>{draft.title || "Laptop name"}</strong>
            <small>{[draft.ram, draft.storage, draft.condition, category].filter(Boolean).join(" · ") || "Details appear here"}</small>
            <p>
              <b>{price ? `₹${amount(draft.price)}` : "₹—"}</b>
              {off > 0 && <><s>₹{amount(draft.originalPrice)}</s><em>{off}% off</em></>}
            </p>
          </section>
        </aside>
      </div>

      <div className="ad-savebar">
        {error ? <p className="ad-error" role="alert">{error}</p> : <p className="ad-hint">{dirty ? "Not saved yet" : "No changes"}</p>}
        <a className="ad-btn" href="#/admin/products">{dirty ? "Discard" : "Close"}</a>
        <button className="ad-btn ad-btn-primary" type="submit" disabled={saving || uploading > 0}>
          {saving ? "Saving…" : draft.id ? "Save changes" : "Add laptop"}
        </button>
      </div>
    </form>
  );
}
