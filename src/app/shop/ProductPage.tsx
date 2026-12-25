import { useEffect, useState } from "react";
import { api, enquiryLink, type Category, type Laptop } from "./api";
import { Price } from "./Listing";
import { WhatsAppIcon } from "./WhatsAppIcon";
import "./shop.css";

export function ProductPage({ id }: { id: string }) {
  const [laptop, setLaptop] = useState<Laptop | null>(null);
  const [category, setCategory] = useState("");
  const [missing, setMissing] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLaptop(null);
    setMissing(false);
    setIndex(0);
    api<Laptop>(`/products/${encodeURIComponent(id)}`)
      .then(async (item) => {
        setLaptop(item);
        document.title = `${item.title} | Mr.Fone`;
        const list = await api<Category[]>("/categories");
        setCategory(list.find((c) => c.id === item.categoryId)?.name ?? "");
      })
      .catch(() => setMissing(true));
  }, [id]);

  if (missing) {
    return (
      <div className="shop-empty">
        <p>This laptop is no longer listed.</p>
        <a className="shop-button" href="#/offers">See all laptops</a>
      </div>
    );
  }
  if (!laptop) return <p className="shop-empty">Loading…</p>;

  const rows = [
    ["Brand", laptop.brand],
    ["Category", category],
    ["Processor", laptop.processor],
    ["Graphics", laptop.graphics],
    ["RAM", laptop.ram],
    ["Storage", laptop.storage],
    ["Display", laptop.display],
    ["Condition", laptop.condition],
    ["Battery health", laptop.batteryHealth],
    ["Warranty", laptop.warranty],
    ["In the box", laptop.accessories],
    ...laptop.specs.map((spec) => [spec.label, spec.value]),
  ].filter(([, value]) => value);
  const count = laptop.images.length;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  return (
    <div className="shop-product">
      <a href="#/offers" className="shop-back">← All laptops</a>
      <div className="shop-split">
        <div>
          <div className="shop-viewer">
            {count > 0 && <img src={laptop.images[index].url} alt={`${laptop.title}, photo ${index + 1}`} />}
            {count > 1 && (
              <>
                <button type="button" className="prev" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
                <button type="button" className="next" aria-label="Next photo" onClick={() => step(1)}>›</button>
              </>
            )}
          </div>
          {count > 1 && (
            <div className="shop-thumbs">
              {laptop.images.map((image, i) => (
                <button key={image.id} type="button" aria-pressed={i === index} aria-label={`Photo ${i + 1}`} onClick={() => setIndex(i)}>
                  <img src={image.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1>{laptop.title}</h1>
          <Price laptop={laptop} />
          {laptop.status === "sold" ? (
            <span className="shop-button shop-button-off">Sold out</span>
          ) : (
            <a className="shop-button" href={enquiryLink(laptop)} target="_blank" rel="noreferrer">
              <WhatsAppIcon />
              Enquire on WhatsApp
            </a>
          )}
          {laptop.description && <p className="shop-description">{laptop.description}</p>}
          <dl className="shop-specs">
            {rows.map(([label, value], i) => (
              <div key={`${label}-${i}`}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
