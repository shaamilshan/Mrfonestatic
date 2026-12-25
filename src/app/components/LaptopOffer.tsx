import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import bannerWide from "../../assets/offer/banner-wide.jpg";
import popupArt from "../../assets/offer/popup-landscape.jpg";
import salePost from "../../assets/offer/sale-post.jpg";
import { Listing } from "../shop/Listing";
import { ProductPage } from "../shop/ProductPage";

/* Artwork from Figma: "Laptops - bag post" (page "campaign") and the wide banner made from its layers (page "Website pop-up"). */
const BRAND_YELLOW = "#ffcb05";

export const OFFERS_HASH = "#/offers";
/** Kept in memory only, so every refresh shows the pop-up again. */
let popupSeen = false;
/** The sale in the artwork runs 26–31 Dec 2026. */
const SALE_ENDS = new Date("2027-01-01T00:00:00+05:30").getTime();
const saleOver = () => Date.now() >= SALE_ENDS;
const LABEL = "Massive discount sale on laptops, 26 to 31 December. See the offers";

/** Wide screens get the banner, phones get the campaign post as it is. */
const bannerArt = (
  <picture>
    <source media="(min-width: 640px)" srcSet={bannerWide} width={2400} height={625} />
    <img src={salePost} alt="" width={1080} height={1350} className="block w-full aspect-square object-cover object-top sm:aspect-auto sm:h-[clamp(240px,18vw,320px)] sm:object-cover sm:object-bottom lg:object-contain" style={{ background: BRAND_YELLOW }} />
  </picture>
);

/** Home page banner; opens the offers page. */
export function OfferBanner() {
  if (saleOver()) return null;
  return (
    <a href={OFFERS_HASH} aria-label={LABEL} style={{ display: "block", background: BRAND_YELLOW }}>
      {bannerArt}
    </a>
  );
}

/** Shows on every page load; opens the offers page. */
export function OfferPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (saleOver() || popupSeen) return;
    const timer = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const close = () => {
    popupSeen = true;
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="block gap-0 overflow-hidden border-0 p-0 w-[min(calc(100vw-16px),calc((100dvh-32px)*1.714),920px)] max-w-none sm:max-w-none [&>button:last-child]:top-2 [&>button:last-child]:right-2 sm:[&>button:last-child]:top-4 sm:[&>button:last-child]:right-4 [&>button:last-child]:p-1 [&>button:last-child]:bg-transparent [&>button:last-child]:data-[state=open]:bg-transparent [&>button:last-child]:border-0 [&>button:last-child]:shadow-none [&>button:last-child]:outline-none [&>button:last-child]:ring-offset-0 [&>button:last-child:focus]:ring-0 [&>button:last-child:focus]:ring-offset-0 [&>button:last-child]:text-black [&>button:last-child]:opacity-60 [&>button:last-child:hover]:opacity-100">
        <DialogTitle className="sr-only">Massive discount sale on laptops</DialogTitle>
        <DialogDescription className="sr-only">26 to 31 December 2026 at Mr.Fone, Koduvally.</DialogDescription>
        <a href={OFFERS_HASH} onClick={close} aria-label={LABEL} style={{ display: "block" }}>
          <img src={popupArt} alt="" width={1800} height={1050} style={{ display: "block", width: "100%", height: "auto" }} />
        </a>
      </DialogContent>
    </Dialog>
  );
}

/** The laptop shop: every laptop, or one laptop when an id is given. */
export function OffersPage({ laptopId }: { laptopId?: string }) {
  useEffect(() => {
    popupSeen = true;
    document.title = "Laptops | Mr.Fone";
    window.scrollTo(0, 0);
    return () => {
      document.title = "Mr.Fone";
    };
  }, [laptopId]);

  return (
    <div className="shop">
      {!laptopId && !saleOver() && (
        <button
          type="button"
          aria-label="See the laptops"
          onClick={() => document.getElementById("laptops")?.scrollIntoView({ behavior: "smooth" })}
          style={{ display: "block", width: "100%", cursor: "pointer" }}
        >
          {bannerArt}
        </button>
      )}
      <main id="laptops" className="shop-main">
        {laptopId ? (
          <ProductPage id={laptopId} />
        ) : (
          <>
            <h1 className="shop-title">Laptops at Mr.Fone</h1>
            <Listing />
          </>
        )}
      </main>
    </div>
  );
}
