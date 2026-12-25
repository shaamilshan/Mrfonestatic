import { useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { api, rupees, type Category } from "./api";
import { Thumb, type AdminLaptop, type Store } from "./admin-common";

type Kind = { path: "categories" | "brands"; title: string; one: string };
const CATEGORY: Kind = { path: "categories", title: "Categories", one: "category" };
const BRAND: Kind = { path: "brands", title: "Brands", one: "brand" };

function Card({ kind, category, items, run, ask }: { kind: Kind; category: Category; items: AdminLaptop[] } & Pick<Store, "run" | "ask">) {
  const [name, setName] = useState<string | null>(null);
  const path = `/admin/${kind.path}/${category.id}`;
  const Saved = kind.one[0].toUpperCase() + kind.one.slice(1);
  const live = items.filter((l) => l.status === "available");
  return (
    <li className="adm-card">
      {name === null ? (
        <>
          <header>
            <h2>{category.name}</h2>
            <details className="adm-menu" name="list-menu">
              <summary className="adm-icon" aria-label={`Actions for ${category.name}`}><MoreHorizontal size={18} /></summary>
              <div>
                <button type="button" onClick={(e) => { e.currentTarget.closest("details")!.open = false; setName(category.name); }}>Rename</button>
                <button type="button" className="adm-btn-danger" onClick={async (e) => {
                  e.currentTarget.closest("details")!.open = false;
                  if (await ask({ title: `Delete "${category.name}"?`, body: `Its laptops stay, without a ${kind.one}.`, confirm: "Delete" }))
                    run(() => api(path, { method: "DELETE" }), `${Saved} deleted`);
                }}>Delete</button>
              </div>
            </details>
          </header>
          <p>{items.length} {items.length === 1 ? "laptop" : "laptops"} · {live.length} live</p>
          <div className="adm-stack-thumbs">
            {items.slice(0, 4).map((l) => (
              <a key={l.id} href={`#/admin/products/${l.id}`} title={l.title} aria-label={l.title}><Thumb laptop={l} /></a>
            ))}
            {!items.length && <span className="adm-hint">Empty</span>}
          </div>
          <strong>{rupees(live.reduce((sum, l) => sum + (l.price ?? 0), 0))}<small>live stock</small></strong>
        </>
      ) : (
        <form className="adm-rename" onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => api(path, { method: "PUT", body: { name } }), `${Saved} renamed`)) setName(null);
        }}>
          <input aria-label={`${Saved} name`} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <div>
            <button type="submit" className="adm-btn adm-btn-primary">Save</button>
            <button type="button" className="adm-btn" onClick={() => setName(null)}>Cancel</button>
          </div>
        </form>
      )}
    </li>
  );
}

function Section({ kind, list, itemsOf, run, ask }: {
  kind: Kind;
  list: Category[];
  itemsOf: (entry: Category) => AdminLaptop[];
} & Pick<Store, "run" | "ask">) {
  const [name, setName] = useState("");
  const Heading = kind === CATEGORY ? "h1" : "h2";
  return (
    <section className="adm-listing">
      <div className="adm-title">
        <Heading>{kind.title}</Heading>
        <form className="adm-add" onSubmit={async (e) => {
          e.preventDefault();
          const added = await run(() => api(`/admin/${kind.path}`, { method: "POST", body: { name } }), "Added");
          if (added) setName("");
        }}>
          <input aria-label={`New ${kind.one}`} placeholder={`New ${kind.one}`} value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit" className="adm-btn adm-btn-primary"><Plus size={15} />Add</button>
        </form>
      </div>
      <ul className="adm-cats">
        {list.map((entry) => (
          <Card key={entry.id} kind={kind} category={entry} items={itemsOf(entry)} run={run} ask={ask} />
        ))}
      </ul>
      {!list.length && <p className="adm-empty">No {kind.title.toLowerCase()} yet.</p>}
    </section>
  );
}

export function Categories({ categories, brands, laptops, run, ask }: Store) {
  return (
    <>
      <Section kind={CATEGORY} list={categories} itemsOf={(c) => laptops.filter((l) => l.categoryId === c.id)} run={run} ask={ask} />
      <Section kind={BRAND} list={brands} itemsOf={(b) => laptops.filter((l) => l.brand === b.name)} run={run} ask={ask} />
    </>
  );
}
