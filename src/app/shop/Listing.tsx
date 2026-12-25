import { useEffect, useMemo, useState } from "react";
import { api, discount, enquiryLink, rupees, type Category, type Laptop } from "./api";
import { Dropdown } from "./Dropdown";
import { WhatsAppIcon } from "./WhatsAppIcon";
import "./shop.css";

export function Price({ laptop }: { laptop: Laptop }) {
  const off = discount(laptop);
  return (
    <p className="shop-price">
      <strong>{laptop.price ? rupees(laptop.price) : "Ask for price"}</strong>
      {off > 0 && (
        <>
          <s>{rupees(laptop.originalPrice!)}</s>
          <em>{off}% off</em>
        </>
      )}
    </p>
  );
}

function Card({ laptop }: { laptop: Laptop }) {
  const href = `#/offers/${laptop.id}`;
  return (
    <li className="shop-card">
      <a href={href} className="shop-photo">
        {laptop.images[0] && <img src={laptop.images[0].url} alt={laptop.title} loading="lazy" decoding="async" />}
        {laptop.status === "sold" ? (
          <span className="shop-badge">Sold</span>
        ) : (
          laptop.condition && <span className="shop-condition">{laptop.condition}</span>
        )}
      </a>
      <div className="shop-body">
        <h3>
          <a href={href}>{laptop.title}</a>
        </h3>
        <p className="shop-meta">{[laptop.processor, laptop.graphics].filter(Boolean).join(" · ")}</p>
        {/* One fact group per line, so nothing wraps mid-phrase and cards stay level. */}
        <div className="shop-specline">
          <p>{[laptop.ram && `${laptop.ram} RAM`, laptop.storage].filter(Boolean).join(" · ")}</p>
          <p>{laptop.display}</p>
        </div>
        <Price laptop={laptop} />
        {laptop.status === "sold" ? (
          <span className="shop-button shop-button-off">Sold out</span>
        ) : (
          <a className="shop-button" href={enquiryLink(laptop)} target="_blank" rel="noreferrer">
            <WhatsAppIcon />
            <span>
              Enquire<span className="shop-wide"> on WhatsApp</span>
            </span>
          </a>
        )}
      </div>
    </li>
  );
}

/** Kept in memory so filters survive a visit to a laptop's page. */
const saved = { search: "", category: "", sort: "featured" };

export function Listing() {
  const [laptops, setLaptops] = useState<Laptop[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState(false);
  const [filters, setFilters] = useState(saved);
  const update = (change: Partial<typeof saved>) => setFilters(Object.assign(saved, change) && { ...saved });

  useEffect(() => {
    Promise.all([api<Laptop[]>("/products"), api<Category[]>("/categories")])
      .then(([products, list]) => {
        setLaptops(products);
        setCategories(list);
      })
      .catch(() => setError(true));
  }, []);

  const shown = useMemo(() => {
    const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
    const list = (laptops ?? []).filter((laptop) => {
      const haystack = [laptop.title, laptop.brand, laptop.processor, laptop.graphics, laptop.ram, laptop.storage]
        .join(" ")
        .toLowerCase();
      return (!filters.category || laptop.categoryId === filters.category) && words.every((w) => haystack.includes(w));
    });
    const byPrice = (a: Laptop, b: Laptop) => (a.price ?? Infinity) - (b.price ?? Infinity);
    if (filters.sort === "low") list.sort(byPrice);
    if (filters.sort === "high") list.sort((a, b) => byPrice(b, a));
    return list.sort((a, b) => Number(a.status === "sold") - Number(b.status === "sold"));
  }, [laptops, filters]);

  if (error) {
    return (
      <div className="shop-empty">
        <p>We couldn't load the laptops right now.</p>
        <a className="shop-button" href="https://wa.me/919562452000" target="_blank" rel="noreferrer">
          <WhatsAppIcon />
          Ask us on WhatsApp
        </a>
      </div>
    );
  }
  if (!laptops) return <p className="shop-empty">Loading laptops…</p>;

  const used = categories.filter((category) => laptops.some((laptop) => laptop.categoryId === category.id));
  return (
    <>
      <div className="shop-toolbar">
        <div className="shop-tabs" role="group" aria-label="Category">
          {(used.length ? [{ id: "", name: "All" }, ...used] : []).map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={filters.category === category.id}
              onClick={() => update({ category: category.id })}
            >
              {category.name}
            </button>
          ))}
        </div>
        <div className="shop-controls">
          <input
            type="search"
            placeholder="Search i7, 16 GB, HP…"
            aria-label="Search laptops"
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
          />
          <Dropdown label="Sort" value={filters.sort} onChange={(sort) => update({ sort })}
            options={[{ value: "featured", label: "Featured" }, { value: "low", label: "Price: low to high" }, { value: "high", label: "Price: high to low" }]} />
        </div>
      </div>
      {shown.length ? (
        <ul className="shop-grid">
          {shown.map((laptop) => (
            <Card key={laptop.id} laptop={laptop} />
          ))}
        </ul>
      ) : (
        <p className="shop-empty">No laptops match. Try another search.</p>
      )}
    </>
  );
}
