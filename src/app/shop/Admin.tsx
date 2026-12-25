import { useCallback, useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Bell, ChevronDown, ExternalLink, LogOut } from "lucide-react";
import logo from "../../assets/Logo.png";
import { api, type Category } from "./api";
import { missing, Thumb, type AdminLaptop, type Store } from "./admin-common";
import { Dashboard } from "./AdminDashboard";
import { Products } from "./AdminProducts";
import { Categories } from "./AdminCategories";
import { Editor, EMPTY } from "./AdminEditor";
import "./admin.css";

const NAV = [
  { href: "#/admin", label: "Dashboard" },
  { href: "#/admin/products", label: "Products" },
  { href: "#/admin/categories", label: "Categories" },
];

type Question = Parameters<Store["ask"]>[0] & { answer: (yes: boolean) => void };

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api("/admin/login", { method: "POST", body: { password } });
      onDone();
    } catch (problem) {
      setError((problem as Error).message);
    }
  };
  return (
    <div className="ad ad-center">
      <form className="ad-card ad-login" onSubmit={submit}>
        <img src={logo} alt="Mr.Fone" />
        <h1>Store admin</h1>
        <label>
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </label>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <button className="ad-btn ad-btn-primary" type="submit">Sign in</button>
        <a className="ad-back" href="#">← Back to website</a>
      </form>
    </div>
  );
}

function Confirm({ question }: { question: Question }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="ad-dialog" onCancel={() => question.answer(false)}>
      <h2>{question.title}</h2>
      <p>{question.body}</p>
      <div>
        <button type="button" className="ad-btn" onClick={() => question.answer(false)}>Cancel</button>
        <button type="button" className="ad-btn ad-btn-danger-solid" onClick={() => question.answer(true)}>{question.confirm}</button>
      </div>
    </dialog>
  );
}

export default function Admin() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [storage, setStorage] = useState("");
  const [laptops, setLaptops] = useState<AdminLaptop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Category[]>([]);
  const [hash, setHash] = useState(window.location.hash);
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [loadError, setLoadError] = useState("");
  const dirty = useRef(false);
  const onDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  const load = useCallback(async () => {
    try {
      const me = await api<{ storage: string }>("/admin/me");
      const [products, list, brandList] = await Promise.all([
        api<AdminLaptop[]>("/admin/products"), api<Category[]>("/categories"), api<Category[]>("/brands"),
      ]);
      setStorage(me.storage);
      setLaptops(products);
      setCategories(list);
      setBrands(brandList);
      setSignedIn(true);
    } catch (problem) {
      if ((problem as { status?: number }).status === 401) setSignedIn(false);
      else setLoadError((problem as Error).message);
    }
  }, []);

  useEffect(() => {
    document.title = "Store admin | Mr.Fone";
    load();
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.title = "Mr.Fone";
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [load]);

  useEffect(() => {
    if (!notice || notice.bad) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const ask: Store["ask"] = (details) =>
    new Promise((resolve) =>
      setQuestion({
        ...details,
        answer: (yes) => {
          setQuestion(null);
          resolve(yes);
        },
      }),
    );

  const run: Store["run"] = async (action, done) => {
    setNotice(null);
    let ok = true;
    try {
      await action();
      if (done) setNotice({ text: done });
    } catch (problem) {
      setNotice({ text: (problem as Error).message, bad: true });
      ok = false;
    }
    await load();
    return ok;
  };

  /** Asks before a link throws away unsaved changes. */
  const guard = async (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href");
    if (!dirty.current || !href?.startsWith("#")) return;
    event.preventDefault();
    const leave = await ask({ title: "Discard changes?", body: "Your changes to this laptop are not saved.", confirm: "Discard" });
    if (leave) {
      dirty.current = false;
      window.location.hash = href;
    }
  };

  if (signedIn === false) return <Login onDone={load} />;
  if (signedIn === null) return <div className="ad ad-center"><p className="ad-empty">{loadError || "Loading…"}</p></div>;

  const store: Store = { laptops, categories, brands, storage, run, ask };
  const [path, search = ""] = hash.replace(/^#\/admin\/?/, "").split("?");
  const [section, id] = path.split("/");
  const current = section ? `#/admin/${section}` : "#/admin";
  const editing = id && id !== "new" ? laptops.find((l) => l.id === id) : undefined;
  const attention = laptops.filter((l) => l.status !== "sold" && (missing(l).length || l.notes));

  let page;
  if (section === "products" && (id === "new" || editing)) {
    const initial = editing
      ? { ...EMPTY, ...editing, price: String(editing.price ?? ""), originalPrice: String(editing.originalPrice ?? "") }
      : EMPTY;
    page = (
      <Editor
        key={id}
        initial={initial}
        categories={categories}
        brands={brands}
        run={run}
        onDirty={onDirty}
        onSaved={async () => {
          await load();
          setNotice({ text: "Saved" });
          window.location.hash = "#/admin/products";
        }}
      />
    );
  } else if (section === "products") {
    page = <Products key={search} {...store} initialStatus={new URLSearchParams(search).get("status") ?? ""} />;
  } else if (section === "categories") {
    page = <Categories {...store} />;
  } else {
    page = <Dashboard {...store} />;
  }

  return (
    <div className="ad" onClickCapture={guard}>
      <header className="ad-top">
        <a className="ad-brand" href="#/admin"><img src={logo} alt="Mr.Fone admin" /></a>
        <nav aria-label="Admin">
          {NAV.map(({ href, label }) => (
            <a key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}</a>
          ))}
          <a href="#/offers">View store <ExternalLink size={14} /></a>
        </nav>
        {/* Keyed by address so an open menu closes after picking from it. */}
        <details className="ad-menu ad-alerts" key={`alerts${hash}`}>
          <summary aria-label={`${attention.length} listings need attention`}>
            <Bell size={20} />
            {attention.length > 0 && <i />}
          </summary>
          <div>
            <b>Needs attention</b>
            {attention.map((l) => (
              <a key={l.id} href={`#/admin/products/${l.id}`}>
                <Thumb laptop={l} />
                <span>
                  {l.title}
                  <small>{missing(l).length ? `Missing ${missing(l).join(", ")}` : "Details complete"}</small>
                  {l.notes && <small className="ad-warn">{l.notes}</small>}
                </span>
              </a>
            ))}
            {!attention.length && <p className="ad-hint">Every listing is complete.</p>}
          </div>
        </details>
        <details className="ad-menu ad-user" key={`user${hash}`}>
          <summary>
            <span className="ad-avatar">M</span>
            <span>Mr.Fone<small>Admin</small></span>
            <ChevronDown size={16} />
          </summary>
          <div>
            <p className="ad-hint">Photos are saved on {storage}.</p>
            <button type="button" onClick={async () => {
              if (dirty.current && !(await ask({ title: "Discard changes?", body: "Your changes to this laptop are not saved.", confirm: "Sign out" }))) return;
              dirty.current = false;
              await api("/admin/logout", { method: "POST" }).catch(() => {});
              setSignedIn(false);
            }}><LogOut size={16} />Sign out</button>
          </div>
        </details>
      </header>
      <main className="ad-main">{page}</main>
      {notice && (
        <div className={`ad-toast${notice.bad ? " ad-toast-bad" : ""}`} role={notice.bad ? "alert" : "status"}>
          {notice.text}
          {notice.bad && <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>✕</button>}
        </div>
      )}
      {question && <Confirm question={question} />}
    </div>
  );
}
