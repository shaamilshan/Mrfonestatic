import { useState } from "react";
import { DollarSign, MoreHorizontal, TrendingUp, Upload } from "lucide-react";
import { rupees, type Status } from "./api";
import { Dropdown } from "./Dropdown";
import { categoryName, setStatus, STATUS_NAMES, STATUS_OPTIONS, Thumb, type AdminLaptop, type Store } from "./admin-common";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = ["#7c5ce0", "#5fd0e8", "#4f86f7", "#f5a524"];

const total = (list: AdminLaptop[]) => list.reduce((sum, l) => sum + (l.price ?? 0), 0);
const short = (value: number) =>
  value >= 100000 ? `₹${+(value / 100000).toFixed(2)}L` : value >= 1000 ? `₹${+(value / 1000).toFixed(1)}k` : `₹${value}`;
const inMonth = (date: string | null | undefined, year: number, month: number) => {
  if (!date) return false;
  const d = new Date(date);
  return d.getFullYear() === year && d.getMonth() === month;
};

/** Spreadsheet file of every product. */
function exportReport(laptops: AdminLaptop[], categories: Store["categories"]) {
  // A leading = + - @ would run as a formula when the file is opened.
  const cell = (value: unknown) => `"${String(value ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [
    ["Name", "Category", "Status", "Offer price", "Original price", "Processor", "RAM", "Storage", "Listed on", "Sold on"],
    ...laptops.map((l) => [l.title, categoryName(categories, l.categoryId), STATUS_NAMES[l.status], l.price, l.originalPrice,
      l.processor, l.ram, l.storage, l.createdAt?.slice(0, 10), l.soldAt?.slice(0, 10)]),
  ];
  const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `mrfone-report-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Overview({ laptops }: { laptops: AdminLaptop[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const [picked, setPicked] = useState(now.getMonth());
  const months = MONTHS.map((name, i) => ({
    name,
    listed: total(laptops.filter((l) => inMonth(l.createdAt, year, i))),
    sold: total(laptops.filter((l) => inMonth(l.soldAt, year, i))),
  }));
  const most = Math.max(1, ...months.map((m) => Math.max(m.listed, m.sold)));
  const height = (value: number) => `${(value / most) * 100}%`;
  const listed = months.reduce((sum, m) => sum + m.listed, 0);

  return (
    <section className="adm-card adm-overview">
      <header><h2>Sales Overview</h2></header>
      <p className="adm-big">{rupees(listed)} <small>listed in {year}</small></p>
      <p className="adm-legend">
        <span><i className="adm-dot" style={{ background: "#e2e8f0" }} />Listed value</span>
        <span><i className="adm-dot" style={{ background: "#f97c26" }} />Sold revenue</span>
      </p>
      <div className="adm-chart">
        {months.map((m, i) => (
          <button key={m.name} type="button" aria-pressed={picked === i} onClick={() => setPicked(i)} onMouseEnter={() => setPicked(i)} onFocus={() => setPicked(i)}
            aria-label={`${m.name}: listed ${rupees(m.listed)}, sold ${rupees(m.sold)}`}>
            <span className="adm-plot">
              <i className="adm-bar-listed" style={{ height: height(m.listed) }} />
              <i className="adm-bar-sold" style={{ height: height(m.sold) }} />
              {picked === i && (
                <span className={`adm-tip${i > 8 ? " adm-tip-left" : i < 3 ? " adm-tip-right" : ""}`} style={{ bottom: `min(${height(Math.max(m.listed, m.sold))}, 62%)` }}>
                  <small>{m.name} {year}</small>
                  <b><i className="adm-dot" style={{ background: "#e2e8f0" }} />{rupees(m.listed)}</b>
                  <b><i className="adm-dot" style={{ background: "#f97c26" }} />{rupees(m.sold)}</b>
                </span>
              )}
            </span>
            <em>{m.name}</em>
          </button>
        ))}
      </div>
    </section>
  );
}

function SuccessRate({ laptops }: { laptops: AdminLaptop[] }) {
  const sold = laptops.filter((l) => l.status === "sold");
  const rate = laptops.length ? (sold.length / laptops.length) * 100 : 0;
  const now = new Date();
  const recent = sold.filter((l) => inMonth(l.soldAt, now.getFullYear(), now.getMonth()));
  const segments = 15;
  return (
    <section className="adm-card">
      <header><h2>Success Rate</h2></header>
      <div className="adm-gauge">
        <svg viewBox="0 0 300 160" role="img" aria-label={`${rate.toFixed(1)}% of laptops sold`}>
          {Array.from({ length: segments }, (_, i) => (
            <rect key={i} x="14" y="141" width="56" height="18" rx="4" transform={`rotate(${(i * 180) / (segments - 1)} 150 150)`}
              fill={i < Math.round((rate / 100) * segments) ? "#b4ec6e" : "#eaf1e4"} />
          ))}
        </svg>
        <p><strong>{rate.toFixed(1)}%</strong><span>Laptops sold</span></p>
      </div>
      <div className="adm-tiles">
        <div>
          <span className="adm-round"><TrendingUp size={15} /></span>
          <small>Sales Number</small>
          <p><strong>{sold.length}</strong>{recent.length > 0 && <em className="adm-delta">+{recent.length} this month</em>}</p>
        </div>
        <div>
          <span className="adm-round"><DollarSign size={15} /></span>
          <small>Total Revenue</small>
          <p><strong>{short(total(sold))}</strong>{recent.length > 0 && <em className="adm-delta adm-delta-orange">+{short(total(recent))}</em>}</p>
        </div>
      </div>
    </section>
  );
}

function Recent({ laptops, categories, run }: Store) {
  const [category, setCategory] = useState("all");
  const [status, setFilter] = useState("");
  const shown = laptops.filter((l) => (category === "all" || l.categoryId === category) && (!status || l.status === status)).slice(0, 6);
  return (
    <section className="adm-card">
      <header>
        <h2>Products</h2>
        <div className="adm-header-actions">
          <Dropdown label="Category" value={category} onChange={setCategory}
            options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
          <Dropdown label="Status filter" value={status} onChange={setFilter} options={[{ value: "", label: "Any status" }, ...STATUS_OPTIONS]} />
        </div>
      </header>
      <table className="adm-mini">
        <thead><tr><th>Product</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {shown.map((l) => (
            <tr key={l.id}>
              <td className="adm-grow-cell"><a href={`#/admin/products/${l.id}`}><Thumb laptop={l} /><span>{l.title}</span></a></td>
              <td>{l.price ? rupees(l.price) : "—"}</td>
              <td><span className={`adm-badge adm-badge-${l.status}`}>{STATUS_NAMES[l.status]}</span></td>
              <td>
                <details className="adm-menu">
                  <summary aria-label={`Actions for ${l.title}`}><MoreHorizontal size={18} /></summary>
                  <div>
                    <a href={`#/admin/products/${l.id}`}>Edit</a>
                    {(Object.keys(STATUS_NAMES) as Status[]).filter((s) => s !== l.status).map((s) => (
                      <button key={s} type="button" onClick={(e) => {
                        e.currentTarget.closest("details")!.open = false;
                        run(() => setStatus(l.id, s), "Status updated");
                      }}>Mark {STATUS_NAMES[s].toLowerCase()}</button>
                    ))}
                  </div>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!shown.length && <p className="adm-empty">No laptops here.</p>}
      <a className="adm-more" href="#/admin/products">See all products</a>
    </section>
  );
}

function Stock({ laptops, categories }: Store) {
  const live = laptops.filter((l) => l.status === "available");
  const value = total(live);
  const groups = [...categories, { id: "", name: "Uncategorised" }]
    .map((c) => {
      const items = live.filter((l) => (l.categoryId || "") === c.id);
      return { ...c, count: items.length, worth: total(items), share: value ? (total(items) / value) * 100 : 0 };
    })
    .filter((g) => g.count)
    .sort((a, b) => b.worth - a.worth);
  // The strip has room for three names; the rest are shown together.
  const top = groups.length > 3
    ? [...groups.slice(0, 2), { id: "other", name: "Others", share: groups.slice(2).reduce((s, g) => s + g.share, 0) }]
    : groups;
  return (
    <section className="adm-card">
      <header><h2>Stock Overview</h2></header>
      {top.length ? (
        <div className="adm-split">
          {top.map((g, i) => (
            <div key={g.id} style={{ flexGrow: Math.max(g.share, 22), color: COLORS[i] }}>
              <span><i className="adm-dot" style={{ background: COLORS[i] }} />{g.name}</span>
              <strong>{g.share.toFixed(1)}%</strong>
              <b aria-hidden="true" />
            </div>
          ))}
        </div>
      ) : (
        <p className="adm-empty">Nothing is live in the store.</p>
      )}
      <table className="adm-mini">
        <thead><tr><th>Category</th><th>Live</th><th>Percent</th><th>Value</th></tr></thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.id}>
              <td className="adm-grow-cell">{g.name}</td>
              <td>{g.count}</td>
              <td>{Math.round(g.share)}%</td>
              <td>{rupees(g.worth)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Dashboard(store: Store) {
  return (
    <>
      <div className="adm-title">
        <h1>Dashboard</h1>
        <div className="adm-title-actions">
          <button type="button" className="adm-btn adm-btn-icon" onClick={() => exportReport(store.laptops, store.categories)}>
            <span className="adm-round"><Upload size={15} /></span>Export Report
          </button>
          <a className="adm-btn adm-btn-primary" href="#/admin/products/new">Add laptop</a>
        </div>
      </div>
      <div className="adm-board adm-board-top">
        <Overview laptops={store.laptops} />
        <SuccessRate laptops={store.laptops} />
      </div>
      <div className="adm-board">
        <Recent {...store} />
        <Stock {...store} />
      </div>
    </>
  );
}
