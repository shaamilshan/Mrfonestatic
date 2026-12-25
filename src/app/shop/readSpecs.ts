// Picks laptop details out of pasted text (a spec sheet, a WhatsApp message, a seller's list).
// It runs in the browser and only reports what it can actually see in the text.

export type Found = Partial<Record<
  "title" | "brand" | "processor" | "ram" | "storage" | "graphics" | "display" | "batteryHealth" | "warranty" | "accessories" | "condition" | "price" | "originalPrice",
  string
>>;

const FAMILIES: [RegExp, string][] = [
  [/elitebook|omnibook|pavilion|probook|envy|spectre|zbook|victus|omen/i, "HP"],
  [/thinkpad|ideapad|thinkbook|legion|yoga/i, "Lenovo"],
  [/latitude|inspiron|xps|vostro|alienware/i, "Dell"],
  [/macbook/i, "Apple"],
  [/vivobook|zenbook|rog|tuf/i, "Asus"],
  [/aspire|nitro|swift|predator/i, "Acer"],
];

const number = (text: string) => text.replace(/\D/g, "");

export function readSpecs(text: string, brands: string[], conditions: string[]): Found {
  // WhatsApp *bold*, bullets and emoji only get in the way.
  const clean = text.replace(/[*_~]|[\p{Extended_Pictographic}️]/gu, " ");
  const lines = clean.split(/\n+/).map((line) => line.replace(/^[\s•\-–>]+/, "").trim()).filter(Boolean);
  const all = lines.join("\n");
  const found: Found = {};
  /** The value of a "Label: value" line. */
  const labelled = (label: string) => all.match(new RegExp(`^(?:${label})\\s*(?::|=| - | – )\\s*(.+)$`, "im"))?.[1].trim();

  const processor =
    labelled("processor|cpu") ??
    all.match(/(?:\d{1,2}(?:st|nd|rd|th)[ -]gen(?:eration)?\s+)?(?:intel\s+)?core\s+(?:ultra\s+\d(?:\s+\d{3}[a-z]{0,2})?|i[3579](?:[- ]?\d{4,5}[a-z0-9]{0,3})?)(?:\s*\([\d.]+\s*ghz\))?/i)?.[0] ??
    all.match(/(?:amd\s+)?ryzen\s+(?:ai\s+)?\d(?:\s+pro)?(?:\s+\d{3,4}[a-z]{0,2})?(?:\s*\([\d.]+\s*ghz\))?/i)?.[0] ??
    all.match(/snapdragon\s+x(?:\s+(?:elite|plus|next gen))?/i)?.[0] ??
    all.match(/(?:apple\s+)?\bm[1-5](?:\s+(?:pro|max))?\b(?=.*)/i)?.[0] ??
    all.match(/\bi[3579](?:[- ]?\d{4,5}[a-z0-9]{0,3})?(?:\s+\d{1,2}(?:st|nd|rd|th)[ -]gen)?/i)?.[0].replace(/^i/i, "Intel Core i") ??
    all.match(/(?:intel\s+)?(?:celeron|pentium)(?:\s+[a-z]?\d{4}[a-z]?)?/i)?.[0];
  if (processor) found.processor = processor.trim().replace(/^m(?=\d)/i, "Apple M");

  const pair = all.match(/\b(4|8|12|16|24|32|64)\s*(?:gb)?\s*(?:\/|\+|\|)\s*(128|256|512|1024|[12](?=\s*tb))\s*(gb|tb)?\s*(ssd|hdd)?/i);

  const ram =
    all.match(/\b(\d{1,3})\s*gb\s*(?:(?:lp)?ddr\d?x?\s*)?(?:ram|memory|unified)\b/i)?.[1] ??
    labelled("ram|memory")?.match(/\d{1,3}/)?.[0] ??
    all.match(/\b(\d{1,3})\s*gb\s*(?:lp)?ddr\d/i)?.[1] ??
    pair?.[1] ??
    // a plain "16GB" that is not the graphics card's memory
    all.match(/(?<!(?:rtx|gtx|graphics|mx)[^\n,|]{0,12})\b(4|8|12|16|24|32|64)\s*gb\b(?!\s*(?:ssd|hdd|nvme|graphics|gddr|nvidia|rtx|gtx))/i)?.[1];
  if (ram) found.ram = `${ram} GB`;

  const drive =
    all.match(/\b(\d{3,4}\s*gb|[1248]\s*tb)\s*(?:(?:pcie|nvme|m\.2)\s*)*(ssd|hdd)\b/i) ??
    labelled("storage|ssd|hdd|hard ?disk")?.match(/(\d{3,4}\s*gb|[1248]\s*tb)\s*(ssd|hdd)?/i) ??
    all.match(/\b(128\s*gb|256\s*gb|512\s*gb|[12]\s*tb)\b\s*(ssd|hdd)?/i);
  if (drive) {
    const size = drive[1].toUpperCase().replace(/\s*(GB|TB)/, " $1");
    found.storage = `${size} ${(drive[2] ?? "SSD").toUpperCase()}`;
  } else if (pair) {
    const size = Number(pair[2]) <= 2 ? `${pair[2]} TB` : `${pair[2]} GB`;
    found.storage = `${size} ${(pair[4] ?? "SSD").toUpperCase()}`;
  }

  const graphics =
    labelled("graphics(?: card)?|gpu") ??
    all.match(/(?:\d{1,2}\s*gb\s+)?(?:nvidia\s+)?(?:geforce\s+)?\b(?:rtx|gtx|mx)\s*-?\d{3,4}(?:\s*ti)?(?:\s+\d{1,2}\s*gb)?/i)?.[0] ??
    all.match(/(?:intel\s+)?(?:iris\s*xe|arc)(?:\s+graphics)?|intel\s+u?hd(?:\s+graphics)?(?:\s+\d{3})?/i)?.[0] ??
    all.match(/(?:amd\s+)?radeon(?:\s+(?:rx\s*)?\d{3,4}[a-z]?)?(?:\s+graphics)?/i)?.[0] ??
    all.match(/(?:qualcomm\s+)?adreno(?:\s+gpu)?/i)?.[0];
  if (graphics) found.graphics = graphics.trim();

  const screen = all.match(/\b(1[0-8](?:\.\d)?)\s*(?:-?\s*inch(?:es)?|["”″])[ \t]*(full hd|fhd\+?|wuxga|wqxga|qhd|oled|ips|2\.5k|2\.8k|3k|4k|hd\+?|uhd(?! graphics))?([ \t]*touch(?:[ \t]*screen)?)?/i);
  if (screen) {
    const touch = screen[3] || /touch[ -]?screen/i.test(all) ? " touch" : "";
    found.display = `${screen[1]} inch${screen[2] ? ` ${screen[2].toUpperCase().replace("FULL HD", "FHD")}` : ""}${touch}`;
  } else {
    const value = labelled("display|screen(?: size)?");
    if (value) found.display = value;
  }

  const battery = all.match(/battery(?:\s*health)?\D{0,10}?(\d{2,3})\s*%/i)?.[1] ?? all.match(/(\d{2,3})\s*%\s*battery/i)?.[1];
  if (battery) found.batteryHealth = `${battery}%`;

  const warranty = labelled("warranty") ?? all.match(/\d+\s*(?:months?|years?|days?)\s*(?:shop\s*|company\s*|brand\s*|seller\s*)?warranty/i)?.[0];
  if (warranty) found.warranty = warranty;

  const box = labelled("in (?:the )?box|accessories|includes") ?? all.match(/(?:with|includes?)\s+((?:original\s+)?charger(?:\s*(?:and|&|,|\+)\s*(?:laptop\s+)?bag)?)/i)?.[1];
  if (box) found.accessories = box;

  const condition = conditions.find((c) => new RegExp(`\\b${c.replace(/ /g, "[ -]?")}\\b(?:\\s+condition)?`, "i").test(all));
  if (condition) found.condition = condition;

  // Prices: only amounts marked as money, so model numbers are never mistaken for one.
  const amount = (value?: string) => {
    if (!value) return "";
    const digits = /\dk\b/i.test(value) ? String(Math.round(parseFloat(value.replace(/[^\d.]/g, "")) * 1000)) : number(value);
    return Number(digits) >= 1000 && Number(digits) < 10_000_000 ? digits : "";
  };
  const MONEY = String.raw`(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?\s*k?)\b`;
  const was = amount(all.match(new RegExp(`(?:mrp|actual(?: price)?|original(?: price)?|new price|was)\\s*[:=\\-]?\\s*${MONEY}`, "i"))?.[1]);
  const said = amount(all.match(new RegExp(`(?:offer(?: price)?|selling price|sale price|our price|(?<!actual |original |new )price|now|only)\\s*[:=\\-]?\\s*${MONEY}`, "i"))?.[1]);
  const marked = [...all.matchAll(/(?:₹|\brs\.?|\binr)\s*(\d[\d,]*(?:\.\d+)?\s*k?)\b|\b(\d[\d,]{3,})\s*\/-|\b(\d{2,3}(?:\.\d)?k)\b(?!\s*(?:display|screen|oled))/gi)]
    .map((m) => amount(m[1] ?? m[2] ?? m[3]))
    .filter((value) => value && value !== was)
    .map(Number);
  const price = said || (marked.length ? String(Math.min(...marked)) : "");
  const original = was || (marked.length > 1 && Math.max(...marked) > Number(price) ? String(Math.max(...marked)) : "");
  if (price) found.price = price;
  if (original) found.originalPrice = original;

  // The name: a "Model:" line, or the first line that names a maker or a product family.
  const makers = new RegExp(`\\b(${[...brands, "HP", "Dell", "Lenovo", "Apple", "Asus", "Acer", "MSI", "Samsung", "Microsoft"].map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");
  const naming = labelled("model|name|laptop") ?? lines.find((line) => makers.test(line) && !/^(processor|cpu|graphics|gpu|warranty)\b/i.test(line)) ?? lines.find((line) => FAMILIES.some(([family]) => family.test(line)));
  if (naming) {
    // keep what comes before the first spec or price
    const title = naming
      .split(/\s*(?:[,|•(/]|\s[-–:]\s|\b(?:intel|amd|core|ryzen|snapdragon|i[3579]\b|\d{1,2}(?:st|nd|rd|th) gen|\d{1,3}\s*gb|price|for sale)\b|₹)/i)[0]
      .replace(/\blaptop\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (title.length >= 3 && title.length <= 70) found.title = title;
  }
  const named = brands.find((b) => new RegExp(`\\b${b}\\b`, "i").test(found.title ?? all));
  const brand = named ?? FAMILIES.find(([family]) => family.test(all))?.[1];
  if (brand) found.brand = brand;

  return found;
}
