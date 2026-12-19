import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_PRODUCTS, formatLkr } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

const tabs = [
  { id: "all-needs", label: "All Products" },
  { id: "face-care", label: "Face Care" },
  { id: "body-foot", label: "Body & Foot Care" },
  { id: "hair-care", label: "Hair Care" },
  { id: "ayurveda-oils", label: "Ayurvedic Oils" },
  { id: "brightening", label: "Brightening" },
  { id: "acne-anti-aging", label: "Acne Care" },
];

const AllProducts = ({ onOpenShop }) => {
  const [activeTab, setActiveTab] = useState("all-needs");
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const filteredProducts = useMemo(
    () =>
      ALL_PRODUCTS.filter((product) =>
        (product.tags || ["all-needs"]).includes(activeTab)
      ),
    [activeTab]
  );

  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => toggleBeautyWishlist(product, prev));
  };

  return (
    <section
      id="all-products"
      className="relative z-0 w-full overflow-hidden border-b border-[#c8962e]/20 bg-[#faf6ee] py-[clamp(64px,6vw,108px)]"
    >
      <div className="mx-auto grid w-[min(calc(100%-32px),1380px)] grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Filter Column */}
        <div className="lg:col-span-4">
          <p className="mb-2 mt-0 text-xs font-semibold uppercase tracking-[0.22em] text-[#b8821e]">
            Complete Collection
          </p>
          <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(38px,3.8vw,60px)] font-light leading-[1.06] tracking-[-0.03em] text-[#2b1a0f]">
            Curated for{" "}
            <span className="italic text-[#8a5d19]">every ritual</span>
          </h2>
          <p className="mb-6 mt-4 text-sm leading-relaxed text-[#6e5239]">
            Explore our complete Aaryan Ayurveda range—crafted for radiance,
            hair strength, clear skin, and everyday comfort.
          </p>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin] lg:max-w-full">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border border-[#2b1a0f] bg-[#2b1a0f] text-[#faf6ee]"
                      : "border border-[#c8962e]/30 bg-white text-[#5a3f28] hover:border-[#b8821e]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {onOpenShop && (
            <button
              type="button"
              onClick={onOpenShop}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#2b1a0f] bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#2b1a0f] transition hover:bg-[#2b1a0f] hover:text-[#faf6ee]"
            >
              <span>Open Full Shop Page</span>
              <span>→</span>
            </button>
          )}
        </div>

        {/* Right Products Grid */}
        <div className="lg:col-span-8">
          <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const isWishlisted = wishlistIds.includes(product.id);
                return (
                  <motion.article
                    layout
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.35 }}
                    onClick={() => setQuickViewProduct(product)}
                    className="group flex cursor-pointer flex-col rounded-[24px] border border-[#c8962e]/25 bg-white p-4 shadow-[0_10px_30px_rgba(43,26,15,0.05)] transition hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(43,26,15,0.11)]"
                  >
                    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[18px] border border-[#E7DDD0] bg-[radial-gradient(ellipse_at_center,#FFFFFF_0%,#FFFFFF_65%,#F5EFE4_100%)] p-5">
                      <img
                        src={product.image}
                        alt={product.fullName}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(product);
                        }}
                        aria-label={`Wishlist ${product.name}`}
                        className={`absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#c8962e]/30 bg-white/90 text-xs ${
                          isWishlisted ? "text-[#b8821e]" : "text-[#6e5239]"
                        }`}
                      >
                        {isWishlisted ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="mt-4 flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#8a5d19]">
                          <span>{product.category}</span>
                          <span>{product.volume}</span>
                        </div>
                        <h3 className="mb-1 mt-1 font-['Cormorant_Garamond',serif] text-xl font-medium text-[#2b1a0f]">
                          {product.name}
                        </h3>
                        <p className="m-0 text-xs text-[#6e5239] line-clamp-2">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#c8962e]/20 pt-3">
                        <span className="text-sm font-bold text-[#2b1a0f]">
                          {formatLkr(product.price)}
                        </span>
                        <button
                          type="button"
                          disabled={!product.price}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToBeautyCart(product, 1);
                          }}
                          className="cursor-pointer rounded-full border-0 bg-[#2b1a0f] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#faf6ee] transition hover:bg-[#8a5d19] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          {product.price ? "Add to Cart" : "Price to confirm"}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
};

export default AllProducts;
