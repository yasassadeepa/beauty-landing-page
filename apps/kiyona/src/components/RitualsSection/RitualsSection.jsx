import { useMemo, useState } from "react";
import { ALL_PRODUCTS, formatLkr } from "../../data/products";
import { addToBeautyCart } from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

const ritualMap = [
  {
    title: "Morning & evening glow",
    detail: "A familiar face-care ritual with Kunkumadhi Face Cream.",
    productId: "aaryan-kunkumadhi-face-cream",
    tone: "ritual-card--glow",
  },
  {
    title: "Clear & balanced skin",
    detail: "A focused evening step with the Salicylic 2% Face Serum.",
    productId: "aaryan-anti-acne-serum",
    tone: "ritual-card--serum",
  },
  {
    title: "Deep tension & scalp care",
    detail: "A quiet massage ritual with Aaryan Head Massage Oil.",
    productId: "aaryan-head-massage-oil",
    tone: "ritual-card--oil",
  },
  {
    title: "Muscle, joint & body comfort",
    detail: "A body-care ritual with Aaryan Pain Relief Oil.",
    productId: "aaryan-pain-relief-oil",
    tone: "ritual-card--oil",
  },
  {
    title: "Overnight foot repair",
    detail: "Apply Foot Crack Healing Cream before settling in for the night.",
    productId: "aaryan-foot-crack-cream",
    tone: "ritual-card--feet",
  },
  {
    title: "Stronger-looking hair",
    detail: "A few drops of Hair Serum bring a considered finish to scalp care.",
    productId: "aaryan-hair-serum",
    tone: "ritual-card--hair",
  },
];

const bundleMap = [
  {
    title: "The Glow & Clarify Pair",
    kicker: "FACE RITUAL · 2 PRODUCTS",
    productIds: ["aaryan-kunkumadhi-face-cream", "aaryan-anti-acne-serum"],
    description: "Kunkumadhi Face Cream alongside the Salicylic 2% Face Serum.",
  },
  {
    title: "The Restorative Oil Set",
    kicker: "OILS & RELIEF · 2 PRODUCTS",
    productIds: ["aaryan-head-massage-oil", "aaryan-pain-relief-oil"],
    description: "Head Massage Oil paired with Pain Relief Oil for body and scalp care.",
  },
  {
    title: "The Everyday Care Edit",
    kicker: "DAILY CARE · 3 PRODUCTS",
    productIds: [
      "aaryan-kunkumadhi-face-cream",
      "aaryan-foot-crack-cream",
      "aaryan-head-massage-oil",
    ],
    description: "Three familiar essentials for face, feet and a restful massage.",
  },
];

const RitualsSection = () => {
  const productsById = useMemo(
    () => new Map(ALL_PRODUCTS.map((product) => [product.id, product])),
    []
  );
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const addBundle = (bundle) => {
    const products = bundle.productIds.map((id) => productsById.get(id));
    if (products.some((product) => !product || Number(product.price) <= 0)) return;

    bundle.productIds.forEach((id) => {
      const product = productsById.get(id);
      if (product) addToBeautyCart(product, 1);
    });
    window.dispatchEvent(new CustomEvent("beauty-open-cart"));
  };

  return (
    <>
      <section id="rituals" className="rituals-section">
        <div className="rituals-shell">
          <div className="rituals-heading">
            <div>
              <p className="editorial-eyebrow">Care, at your own pace</p>
              <h2>Small rituals. <em>Thoughtfully chosen.</em></h2>
            </div>
            <p className="rituals-intro">
              A considered edit of AARYAN essentials, arranged around the
              moments and routines they are made to support.
            </p>
          </div>

          <div className="rituals-grid">
            {ritualMap.map((ritual) => {
              const product = productsById.get(ritual.productId);
              if (!product) return null;

              return (
                <article className={`ritual-card ${ritual.tone}`} key={ritual.title}>
                  <button
                    type="button"
                    className="ritual-card__image"
                    onClick={() => setQuickViewProduct(product)}
                    aria-label={`View ${product.name}`}
                  >
                    <img src={product.image} alt={product.fullName || product.name} loading="lazy" decoding="async" />
                  </button>
                  <div className="ritual-card__copy">
                    <span>{product.volume} · {product.category}</span>
                    <h3>{ritual.title}</h3>
                    <p>{ritual.detail}</p>
                    <button type="button" onClick={() => setQuickViewProduct(product)}>
                      Explore ritual <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="bundles" className="bundles-section">
        <div className="rituals-shell">
          <div className="bundles-heading">
            <p className="editorial-eyebrow">AARYAN edits</p>
            <h2>Made to be <em>kept together.</em></h2>
            <p>Choose a simple pairing. Each item is added at its listed price.</p>
          </div>
          <div className="bundle-grid">
            {bundleMap.map((bundle) => {
              const products = bundle.productIds
                .map((id) => productsById.get(id))
                .filter(Boolean);
              const hasPendingPrice = products.some((product) => product.price <= 0);
              const total = products.reduce((sum, product) => sum + product.price, 0);

              return (
                <article className="bundle-card" key={bundle.title}>
                  <div className="bundle-card__products">
                    {products.map((product) => (
                      <button
                        type="button"
                        key={product.id}
                        onClick={() => setQuickViewProduct(product)}
                        aria-label={`View ${product.name}`}
                      >
                        <img src={product.image} alt={product.fullName || product.name} loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                  <p className="editorial-eyebrow">{bundle.kicker}</p>
                  <h3>{bundle.title}</h3>
                  <p className="bundle-card__description">{bundle.description}</p>
                  <div className="bundle-card__footer">
                    <span>{hasPendingPrice ? "Price to confirm" : formatLkr(total)}</span>
                    <button
                      type="button"
                      disabled={hasPendingPrice}
                      onClick={() => addBundle(bundle)}
                    >
                      {hasPendingPrice ? "Price to confirm" : "Add set"}
                      {!hasPendingPrice && <span aria-hidden="true">↗</span>}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, quantity) => addToBeautyCart(product, quantity)}
      />
    </>
  );
};

export default RitualsSection;
