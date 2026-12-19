import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ALL_PRODUCTS } from "../../data/products";

gsap.registerPlugin(ScrollTrigger);

const TraditionSection = () => {
  const sectionRef = useRef(null);
  const leadProduct = ALL_PRODUCTS[0];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".tradition-reveal", {
        y: 42,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden border-y border-[#c8962e]/20 bg-[#faf6ee] py-[clamp(72px,7vw,124px)]"
    >
      <div className="mx-auto grid w-[min(calc(100%-32px),1280px)] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left Floating Product Vignette (Matching Reference Strip) */}
        <div className="tradition-reveal lg:col-span-4 flex justify-center lg:justify-start">
          <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-[32px] border border-[#c8962e]/30 bg-gradient-to-br from-[#f4ecdc] to-[#e8d5a7] p-5 shadow-[0_24px_60px_rgba(43,26,15,0.1)]">
            <img
              src={leadProduct.image}
              alt={leadProduct.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain drop-shadow-md"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8a5d19]">
              Small-Batch Crafted
            </span>
          </div>
        </div>

        {/* Right Editorial Statement */}
        <div className="tradition-reveal lg:col-span-8">
          <p className="mb-4 mt-0 text-xs font-semibold uppercase tracking-[0.22em] text-[#b8821e]">
            Heritage &amp; Purity
          </p>
          <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(30px,3.2vw,50px)] font-light leading-[1.22] tracking-[-0.02em] text-[#2b1a0f]">
            Formulated with ethically{" "}
            <strong className="font-semibold text-[#8a5d19]">
              sourced Sri Lankan botanicals
            </strong>{" "}
            and{" "}
            <strong className="font-semibold text-[#8a5d19]">
              modern dermatological actives
            </strong>{" "}
            — for a radiant golden glow that honours nature.
          </h2>
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#c8962e]/25 pt-6 sm:gap-8">
            <div>
              <div className="font-['Cormorant_Garamond',serif] text-3xl font-semibold text-[#2b1a0f]">
                30 g
              </div>
              <div className="text-xs text-[#6e5239]">Kunkumadhi Face Cream</div>
            </div>
            <div>
              <div className="font-['Cormorant_Garamond',serif] text-3xl font-semibold text-[#2b1a0f]">
                50 ml
              </div>
              <div className="text-xs text-[#6e5239]">Anti-Acne Serum</div>
            </div>
            <div>
              <div className="font-['Cormorant_Garamond',serif] text-3xl font-semibold text-[#2b1a0f]">
                COD
              </div>
              <div className="text-xs text-[#6e5239]">Islandwide Delivery</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TraditionSection;
