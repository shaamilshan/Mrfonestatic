export type Status = "available" | "sold" | "hidden";
export type Photo = { id: string; url: string };
export type Category = { id: string; name: string };
export type Spec = { label: string; value: string };

export type Laptop = {
  id: string;
  title: string;
  brand: string;
  categoryId: string;
  processor: string;
  graphics: string;
  ram: string;
  storage: string;
  display: string;
  os: string;
  year: string;
  condition: string;
  batteryHealth: string;
  warranty: string;
  accessories: string;
  description: string;
  notes?: string;
  specs: Spec[];
  price: number | null;
  originalPrice: number | null;
  status: Status;
  featured: boolean;
  images: Photo[];
};

export const CONDITIONS = ["Open box", "Like new", "Excellent", "Good", "Fair"];

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const { method = "GET", body } = options;
  const isForm = body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method,
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw Object.assign(new Error(data?.error ?? "The shop server is not running."), { status: response.status });
  }
  return data as T;
}

export const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export const discount = ({ price, originalPrice }: Laptop) =>
  price && originalPrice && originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;

export function enquiryLink(laptop: Laptop) {
  const specs = [laptop.processor, laptop.ram, laptop.storage].filter(Boolean).join(", ");
  const message = [
    "Hi MrFone! Is this laptop available?",
    "",
    laptop.title,
    specs,
    laptop.price ? `Price: ${rupees(laptop.price)}` : "",
    window.location.href.split("#")[0] + `#/offers/${laptop.id}`,
  ];
  return `https://wa.me/919562452000?text=${encodeURIComponent(message.filter((line, i) => line || i === 1).join("\n"))}`;
}
