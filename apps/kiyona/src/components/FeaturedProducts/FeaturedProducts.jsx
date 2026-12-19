import { useState } from "react";
import { motion } from "framer-motion";
import { FEATURED_PRODUCTS, formatLkr } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

const FeaturedProducts = ({ onOpenShop }) => {
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => toggleBeautyWishlist(product, prev));
  };

  return (
    <section
      id="shop"
      className="relative w-full overflow-hidden border-b border-[#c8962e]/20 bg-[#f4ecdc]/65 py-[clamp(64px,6vw,108px)]"
    >
      <div className="mx-auto w-[min(calc(100%-32px),1380px)]">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mb-12 flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="mb-2 mt-0 text-xs font-semibold uppercase tracking-[0.22em] text-[#b8821e]">
              Signature Collection
            </p>
            <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(38px,4vw,64px)] font-light leading-[1.04] tracking-[-0.03em] text-[#2b1a0f]">
              Aaryan Ayurveda{" "}
              <span className="italic text-[#8a5d19]">Flagship Rituals</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenShop}
            className="cursor-pointer rounded-full border border-[#2b1a0f] bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#2b1a0f] transition hover:bg-[#2b1a0f] hover:text-[#faf6ee]"
          >
            View All Products →
          </button>
        </motion.div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {FEATURED_PRODUCTS.map((product, index) => {
            const isWishlisted = wishlistIds.includes(product.id);
            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.12 }}
                whileHover={{ y: -6 }}
                onClick={() => setQuickViewProduct(product)}
                className="group flex cursor-pointer flex-col rounded-[28px] border border-[#c8962e]/25 bg-white p-5 shadow-[0_14px_40px_rgba(43,26,15,0.06)] transition-shadow hover:shadow-[0_26px_60px_rgba(43,26,15,0.12)]"
              >
                <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-b from-[#faf6ee] to-[#f4ecdc] p-5">
                  <img
                    src={product.image}
                    alt={product.fullName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-[#c8962e]/30 bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8a5d19]">
                    {product.badge}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWishlist(product);
                    }}
                    aria-label={`Wishlist ${product.name}`}
                    className={`absolute right-3.5 top-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#c8962e]/30 bg-white/90 text-sm transition hover:scale-105 ${
                      isWishlisted ? "text-[#b8821e]" : "text-[#6e5239]"
                    }`}
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </button>
                </div>

                <div className="mt-5 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8a5d19]">
                      <span>{product.volume}</span>
                      <span>★ {product.rating.toFixed(1)}</span>
                    </div>
                    <h3 className="mb-1.5 mt-1.5 font-['Cormorant_Garamond',serif] text-2xl font-medium text-[#2b1a0f]">
                      {product.name}
                    </h3>
                    <p className="m-0 text-xs leading-relaxed text-[#6e5239] line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#c8962e]/20 pt-4">
                    <span className="text-base font-bold text-[#2b1a0f]">
                      {formatLkr(product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToBeautyCart(product, 1);
                      }}
                      className="cursor-pointer rounded-full border-0 bg-[#2b1a0f] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#faf6ee] transition hover:bg-[#8a5d19]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
};

export default FeaturedProducts;
