import { api, type Category, type Laptop, type Status } from "./api";

export type AdminLaptop = Laptop & { createdAt?: string; updatedAt?: string; soldAt?: string | null };

export const STATUS_NAMES: Record<Status, string> = { available: "Available", sold: "Sold", hidden: "Hidden" };

/** What every admin page gets from the shell. */
export type Store = {
  laptops: AdminLaptop[];
  categories: Category[];
  brands: Category[];
  storage: string;
  /** Runs a change, reloads the data, then shows `done` (or the error). */
  run: (action: () => Promise<unknown>, done?: string) => Promise<boolean>;
  ask: (question: { title: string; body: string; confirm: string }) => Promise<boolean>;
};

export const STATUS_OPTIONS = Object.entries(STATUS_NAMES).map(([value, label]) => ({ value, label }));

export const setStatus = (id: string, status: Status) =>
  api(`/admin/products/${id}/status`, { method: "PATCH", body: { status } });

export const categoryName = (categories: Category[], id: string) =>
  categories.find((c) => c.id === id)?.name ?? "Uncategorised";

/** Things a buyer would miss; shown on the dashboard. */
export function missing(laptop: Laptop) {
  return [
    !laptop.price && "price",
    !laptop.images.length && "photos",
    !laptop.originalPrice && "original price",
    !laptop.condition && "condition",
    !laptop.batteryHealth && "battery health",
    !laptop.warranty && "warranty",
  ].filter(Boolean) as string[];
}

export function Thumb({ laptop }: { laptop: Laptop }) {
  return laptop.images[0] ? <img className="adm-thumb" src={laptop.images[0].url} alt="" /> : <span className="adm-thumb" />;
}

export function Badge({ status }: { status: Status }) {
  return <span className={`adm-badge adm-badge-${status}`}>{STATUS_NAMES[status]}</span>;
}
