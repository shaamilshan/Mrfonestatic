import { useState } from "react";
import { MoreHorizontal, Search, Star } from "lucide-react";
import { api, rupees, type Status } from "./api";
import { Dropdown } from "./Dropdown";
import { categoryName, setStatus, STATUS_NAMES, STATUS_OPTIONS, Thumb, type AdminLaptop, type Store } from "./admin-common";

const SORTS = {
  newest: { label: "Store order", by: null },
  updated: { label: "Last updated", by: (a: AdminLaptop, b: AdminLaptop) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") },
  name: { label: "Name A to Z", by: (a: AdminLaptop, b: AdminLaptop) => a.title.localeCompare(b.title) },
  low: { label: "Price: low to high", by: (a: AdminLaptop, b: AdminLaptop) => (a.price ?? 0) - (b.price ?? 0) },
  high: { label: "Price: high to low", by: (a: AdminLaptop, b: AdminLaptop) => (b.price ?? 0) - (a.price ?? 0) },
};

/** The product body the API expects, from a saved laptop. */
const body = (laptop: AdminLaptop, changes: Partial<AdminLaptop>) => ({ ...laptop, ...changes });

export function Products({ laptops, categories, run, ask, initialStatus }: Store & { initialStatus: string }) {
  const [status, setFilter] = useState(initialStatus);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<keyof typeof SORTS>("newest");
  const [picked, setPicked] = useState<string[]>([]);

  let shown = laptops.filter(
    (l) =>
      (!status || l.status === status) &&
      (category === "all" || l.categoryId === category) &&
      [l.title, l.brand, l.processor, l.graphics, l.ram, l.storage].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const by = SORTS[sort].by;
  if (by) shown = [...shown].sort(by);
  const selected = shown.filter((l) => picked.includes(l.id));
  const allPicked = shown.length > 0 && selected.length === shown.length;

  const count = (value: string) => laptops.filter((l) => !value || l.status === value).length;

  /** One request per laptop; stops at the first one the server refuses. */
  const each = async (action: (l: AdminLaptop) => Promise<unknown>, done: string) => {
    const ok = await run(async () => {
      for (const laptop of selected) {
        try {
          await action(laptop);
        } catch (problem) {
          throw new Error(`${laptop.title}: ${(problem as Error).message}`);
        }
      }
    }, done);
    if (ok) setPicked([]);
  };

  const remove = async (list: AdminLaptop[]) => {
    const what = list.length === 1 ? `"${list[0].title}"` : `${list.length} laptops`;
    const yes = await ask({ title: `Delete ${what}?`, body: "The listing and its photos are removed. This cannot be undone.", confirm: "Delete" });
    if (!yes) return;
    const ok = await run(async () => {
      for (const l of list) await api(`/admin/products/${l.id}`, { method: "DELETE" });
    }, "Deleted");
    if (ok) setPicked([]);
  };

  /** Just enough to tell two laptops apart; the rest is on the edit page. */
  const summary = (l: AdminLaptop) =>
    [l.processor.replace(/\s*\(.*?\)/g, "").replace(/^\d+th Gen /, ""), l.ram, l.storage].filter(Boolean).join(" · ");
  const close = (from: HTMLElement) => {
    from.closest("details")!.open = false;
  };

  return (
    <>
      <div className="adm-title">
        <h1>Products</h1>
        <a className="adm-btn adm-btn-primary" href="#/admin/products/new">Add laptop</a>
      </div>
      <div className="adm-toolbar">
        <div className="adm-tabs" role="group" aria-label="Status">
          {["", ...Object.keys(STATUS_NAMES)].map((value) => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => { setFilter(value); setPicked([]); }}>
              {value ? STATUS_NAMES[value as Status] : "All"} <span>{count(value)}</span>
            </button>
          ))}
        </div>
        <label className="adm-search">
          <Search size={16} />
          <input type="search" aria-label="Search products" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Dropdown label="Category" value={category} onChange={setCategory}
          options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c.id, label: c.name })), { value: "", label: "Uncategorised" }]} />
        <Dropdown label="Sort" value={sort} onChange={(value) => setSort(value as keyof typeof SORTS)}
          options={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))} />
      </div>
      <section className="adm-card adm-list">
        {selected.length > 0 && (
          <div className="adm-bulk">
            <b>{selected.length} selected</b>
            {(Object.keys(STATUS_NAMES) as Status[]).map((value) => (
              <button key={value} type="button" className="adm-btn" onClick={() => each((l) => setStatus(l.id, value), `Marked ${STATUS_NAMES[value].toLowerCase()}`)}>
                Mark {STATUS_NAMES[value].toLowerCase()}
              </button>
            ))}
            <button type="button" className="adm-btn adm-btn-danger" onClick={() => remove(selected)}>Delete</button>
          </div>
        )}
        <table className="adm-table">
          <thead>
            <tr>
              <th className="adm-pick">
                <input type="checkbox" aria-label="Select all" checked={allPicked} onChange={() => setPicked(allPicked ? [] : shown.map((l) => l.id))} />
              </th>
              <th>Product</th>
              <th className="adm-category">Category</th>
              <th>Price</th>
              <th>Status</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => (
              <tr key={l.id} className={picked.includes(l.id) ? "adm-picked" : ""}>
                <td className="adm-pick">
                  <input type="checkbox" aria-label={`Select ${l.title}`} checked={picked.includes(l.id)}
                    onChange={() => setPicked((ids) => (ids.includes(l.id) ? ids.filter((id) => id !== l.id) : [...ids, l.id]))} />
                </td>
                <td className="adm-name">
                  <a href={`#/admin/products/${l.id}`}>
                    <Thumb laptop={l} />
                    <span>
                      <b>{l.title}{l.featured && <Star size={13} aria-label="Shown first in store" />}</b>
                      <small>{summary(l)}</small>
                    </span>
                  </a>
                </td>
                <td className="adm-category">{categoryName(categories, l.categoryId)}</td>
                <td className="adm-price">
                  {l.price ? rupees(l.price) : <span className="adm-warn">No price</span>}
                  {l.originalPrice ? <s>{rupees(l.originalPrice)}</s> : null}
                </td>
                <td className="adm-state">
                  <Dropdown className={`adm-badge adm-badge-${l.status}`} label={`Status of ${l.title}`} value={l.status} options={STATUS_OPTIONS}
                    onChange={(value) => run(() => setStatus(l.id, value as Status), "Status updated")} />
                </td>
                <td className="adm-actions">
                  <details className="adm-menu" name="product-menu">
                    <summary className="adm-icon" aria-label={`Actions for ${l.title}`}><MoreHorizontal size={18} /></summary>
                    <div>
                      <a href={`#/admin/products/${l.id}`}>Edit</a>
                      <button type="button" onClick={(e) => {
                        close(e.currentTarget);
                        run(() => api(`/admin/products/${l.id}`, { method: "PUT", body: body(l, { featured: !l.featured }) }), l.featured ? "No longer shown first" : "Shown first in store");
                      }}>{l.featured ? "Stop showing first" : "Show first in store"}</button>
                      <button type="button" className="adm-btn-danger" onClick={(e) => { close(e.currentTarget); remove([l]); }}>Delete</button>
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="adm-empty">{laptops.length ? "No laptops match these filters." : "No laptops yet. Add your first one."}</p>}
      </section>
    </>
  );
}
