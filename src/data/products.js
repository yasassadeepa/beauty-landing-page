import faceCreamImg from "../assets/images/kiyoni/face-cream.jpeg";
import bodyLotionImg from "../assets/images/kiyoni/body-lotion.jpeg";
import hairSerumImg from "../assets/images/kiyoni/hair-serum.jpeg";
import hairSerumLifestyleImg from "../assets/images/kiyoni/hair-serum-lifestyle.jpeg";
import antiWrinkleSerumImg from "../assets/images/kiyoni/anti-wrinkle-serum.jpeg";
import antiWrinkleLifestyleImg from "../assets/images/kiyoni/anti-wrinkle-lifestyle.jpeg";
import salicylicSerumImg from "../assets/images/kiyoni/salicylic-serum.jpeg";
import salicylicLifestyleImg from "../assets/images/kiyoni/salicylic-lifestyle.jpeg";
import vitaminCSerumImg from "../assets/images/kiyoni/vitamin-c-serum.jpeg";
import vitaminCLifestyleImg from "../assets/images/kiyoni/vitamin-c-lifestyle.jpeg";
import ilandaariMenHairSerumImg from "../assets/images/kiyoni/ilandaari-men-hair-serum.jpeg";
import aaryanFootCreamImg from "../assets/images/kiyoni/aaryan-foot-cream.jpeg";
import aaryaHeadacheOilImg from "../assets/images/kiyoni/aarya-headache-oil.jpeg";
import aaryaCatarrhOilImg from "../assets/images/kiyoni/aarya-catarrh-oil.jpeg";
import aaryaJointPainOilImg from "../assets/images/kiyoni/aarya-joint-pain-oil.jpeg";

export const BRAND_INFO = {
  name: "KIYONI",
  tagline: "Ayurvedic Beauty with Modern Science",
  subTagline: "Natural Care. Visible Results.",
  hotline: "+94 74 133 7548",
  hotlineRaw: "0741337548",
  email: "info@aaryaayurveda.com",
  website: "www.aaryaayurveda.com",
  manufacturer: "PureLife Wellness (Pvt) Ltd, 467/1, Ebulgama Road, Panagoda, Sri Lanka.",
  marketer: "Opulux Ayurveda (Pvt) Ltd, 350/1, Meemana, Pokunuwita, Sri Lanka.",
  regNo: "Ayu. Reg. No - 6/2/1/01/219",
};

export const formatLkr = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

export const HERO_SLIDES = [
  {
    id: 1,
    productId: "kiyoni-face-cream",
    productName: "Kiyoni Advanced Skin Lightening Face Cream",
    productImage: faceCreamImg,
    title: ["Advanced Skin", "Lightening", "Face Cream"],
    subtitle: "Dermatologist Recommended • Pure Vitamin C & Alpha-Arbutin",
  },
  {
    id: 2,
    productId: "kiyoni-body-lotion",
    productName: "Kiyoni Advanced Skin Lightening Body Lotion",
    productImage: bodyLotionImg,
    title: ["24h Moisture", "Skin Lightening", "Body Lotion"],
    subtitle: "Ultra-Healing Hydration • No Parabens or Mineral Oils",
  },
  {
    id: 3,
    productId: "kiyoni-hair-serum",
    productName: "Kiyoni Maha Kesha Wardhani Hair Serum",
    productImage: hairSerumImg,
    title: ["Nourish &", "Strengthen", "Hair Serum"],
    subtitle: "Promotes Growth • Reduces Hair Fall & Premature Greying",
  },
];

export const FEATURED_PRODUCTS = [
  {
    id: "kiyoni-face-cream",
    name: "Kiyoni Face Cream",
    fullName: "Kiyoni Advanced Skin Lightening Face Cream",
    brand: "KIYONI",
    volume: "30g (1.06 oz)",
    price: 2450,
    rating: 5.0,
    image: faceCreamImg,
    imageStyle: "panel",
    badge: "Main Product",
    keyActives: "Vitamin C, Alpha-Arbutin, Niacinamide, White Sandalwood, Licorice & Venivel",
    description:
      "Dermatologist-recommended brightening treatment with Advanced Melanin Control Technology. Reduces dark spots and uneven tone for a clearer, radiant glow.",
    benefits: [
      "Targets dark spots and uneven skin tone",
      "Infused with Pure Vitamin C & Alpha-Arbutin",
      "Enriched with Sudu Handun, Welmi & Venivel",
    ],
    howToUse: "Apply twice daily onto cleansed face and neck for best results.",
  },
  {
    id: "kiyoni-body-lotion",
    name: "Kiyoni Body Lotion",
    fullName: "Kiyoni Advanced Skin Lightening Body Lotion",
    brand: "KIYONI",
    volume: "200ml (7.05 oz)",
    price: 2850,
    rating: 5.0,
    image: bodyLotionImg,
    imageStyle: "oval",
    badge: "Main Product",
    keyActives: "Vitamin C, Alpha-Arbutin, Niacinamide, Sandalwood & Licorice",
    description:
      "Nutrient-rich 24-hour ultra-healing daily body care with Advanced Melanin Control Technology. Deeply hydrates while improving skin clarity and softness.",
    benefits: [
      "24h ultra-healing moisture & luminous glow",
      "Dermatologist recommended melanin control",
      "No parabens, artificial colors, mineral oils, or vaseline",
    ],
    howToUse: "Massage generously across the body daily after bathing.",
  },
  {
    id: "kiyoni-hair-serum",
    name: "Kiyoni Hair Serum",
    fullName: "Kiyoni Maha Kesha Wardhani Hair Serum",
    brand: "KIYONI",
    volume: "50ml (1.76 oz)",
    price: 2650,
    rating: 5.0,
    image: hairSerumImg,
    imageStyle: "panel",
    badge: "Main Product",
    keyActives: "Traditional Ayurvedic Maha Kesha Wardhani Herbal Extracts",
    description:
      "Ayurvedic hair nourishment serum formulated to keep hair follicles in the active Anagen growth phase, reducing hair fall, breakage, and premature greying.",
    benefits: [
      "Promotes healthy hair growth & reduces hair fall",
      "Prevents premature greying & strengthens roots",
      "Lightweight, non-greasy formula for all hair types",
    ],
    howToUse: "Apply directly to the scalp and massage gently with fingertips.",
  },
];

export const ALL_PRODUCTS = [
  {
    id: "kiyoni-face-cream",
    name: "Kiyoni Face Cream",
    fullName: "Kiyoni Advanced Skin Lightening Face Cream",
    brand: "KIYONI",
    volume: "30g",
    price: 2450,
    rating: 5.0,
    image: faceCreamImg,
    lifestyleImage: faceCreamImg,
    tags: ["all-needs", "face-care", "brightening"],
    keyActives: "Pure Vitamin C, Alpha-Arbutin, Niacinamide & Herbal Extracts",
    description:
      "Brightening face cream powered by Advanced Melanin Control Technology to visibly reduce dark spots and promote even, luminous skin.",
    howToUse: "Apply morning and evening on cleansed face and neck.",
  },
  {
    id: "kiyoni-body-lotion",
    name: "Kiyoni Body Lotion",
    fullName: "Kiyoni Advanced Skin Lightening Body Lotion",
    brand: "KIYONI",
    volume: "200ml",
    price: 2850,
    rating: 5.0,
    image: bodyLotionImg,
    lifestyleImage: bodyLotionImg,
    tags: ["all-needs", "body-foot", "brightening"],
    keyActives: "Vitamin C, Alpha-Arbutin, Niacinamide, Sudu Handun & Welmi",
    description:
      "24-hour ultra-healing body lotion that deeply moisturizes while brightening and evening overall body skin tone. Free from parabens and mineral oils.",
    howToUse: "Apply evenly all over the body daily.",
  },
  {
    id: "kiyoni-hair-serum",
    name: "Kiyoni Hair Serum",
    fullName: "Kiyoni Maha Kesha Wardhani Hair Serum",
    brand: "KIYONI",
    volume: "50ml",
    price: 2650,
    rating: 5.0,
    image: hairSerumImg,
    lifestyleImage: hairSerumLifestyleImg,
    tags: ["all-needs", "hair-care"],
    keyActives: "Maha Kesha Wardhani Ayurvedic Botanical Formula",
    description:
      "Nourishes hair from root to tip, extends the Anagen growth phase, reduces hair fall, and adds natural shine without greasiness.",
    howToUse: "Dispense a few drops onto scalp and massage gently daily.",
  },
  {
    id: "kiyoni-anti-wrinkle-serum",
    name: "Anti-Wrinkle Serum",
    fullName: "Kiyoni Skin Renewing Anti-Wrinkle Serum",
    brand: "KIYONI",
    volume: "50ml",
    price: 2950,
    rating: 4.9,
    image: antiWrinkleSerumImg,
    lifestyleImage: antiWrinkleLifestyleImg,
    tags: ["all-needs", "face-care", "acne-anti-aging"],
    keyActives: "Retinol, Niacinamide, Ashwagandha, Moringa & Gotukola Extracts",
    description:
      "Visibly reduces the appearance of wrinkles and fine lines, boosts collagen production, and improves skin firmness and elasticity for all skin types.",
    howToUse: "Apply a few drops to cleansed face and neck using gentle upward strokes.",
  },
  {
    id: "kiyoni-salicylic-serum",
    name: "Acne Defense Serum",
    fullName: "Kiyoni Acne Defense Salicylic 2% Serum",
    brand: "KIYONI",
    volume: "50ml",
    price: 2750,
    rating: 4.9,
    image: salicylicSerumImg,
    lifestyleImage: salicylicLifestyleImg,
    tags: ["all-needs", "face-care", "acne-anti-aging"],
    keyActives: "Salicylic Acid 2%, ZnPCA, Niacinamide, Neem & Green Tea",
    description:
      "High-performance formula for oily and acne-prone skin. Unclogs pores, fights blackheads and whiteheads, controls excess oil, and calms active breakouts.",
    howToUse: "Apply 2–3 drops to cleansed face, focusing on congested areas. Follow with moisturizer and SPF.",
  },
  {
    id: "kiyoni-vitamin-c-serum",
    name: "Radiance Vitamin C Serum",
    fullName: "Kiyoni Radiance Boost Vitamin C Serum",
    brand: "KIYONI",
    volume: "50ml",
    price: 2800,
    rating: 5.0,
    image: vitaminCSerumImg,
    lifestyleImage: vitaminCLifestyleImg,
    tags: ["all-needs", "face-care", "brightening"],
    keyActives: "Vitamin C 2%, Niacinamide 2%, Manjistha & Licorice Extracts",
    description:
      "Brightens dull skin, evens complexion, provides antioxidant protection, and supports collagen synthesis for a healthy daily glow.",
    howToUse: "Apply a few drops morning and evening onto cleansed skin before moisturizer.",
  },
  {
    id: "ilandaari-men-hair-serum",
    name: "Ilandaari Hair Serum",
    fullName: "Ilandaari Men's Hair Serum",
    brand: "ILANDAARI",
    volume: "50ml",
    price: 2650,
    rating: 4.9,
    image: ilandaariMenHairSerumImg,
    lifestyleImage: ilandaariMenHairSerumImg,
    tags: ["all-needs", "hair-care"],
    keyActives: "Traditional Ayurvedic Hair Growth Extracts for Men",
    description:
      "Formulated specifically for men to prevent premature hair fall and greying, nourish follicles, and promote thicker, stronger hair without oiliness.",
    howToUse: "Apply directly to dry or towel-dried scalp with dropper and massage in. Leave-in formula.",
  },
  {
    id: "aaryan-foot-cream",
    name: "Aaryan Foot Cream",
    fullName: "Aaryan Ayurvedic Cracked Heel Repair Foot Cream",
    brand: "AARYAN",
    volume: "Ayurvedic Jar",
    price: 1650,
    rating: 4.8,
    image: aaryanFootCreamImg,
    lifestyleImage: aaryanFootCreamImg,
    tags: ["all-needs", "body-foot"],
    keyActives: "Ghee, Beeswax, Shea Butter, Virgin Coconut Oil, Aloe Vera, Bee Honey & Hyaluronic Acid",
    description:
      "Intensive moisturizing and repairing Ayurvedic foot cream crafted to heal cracked heels and restore soft, healthy feet.",
    howToUse: "Wash and dry feet, then massage into heels and soles daily.",
  },
  {
    id: "aarya-headache-oil",
    name: "Headache Relieving Oil",
    fullName: "Aarya Sirsha Roga Harani Headache-Relieving Oil",
    brand: "AARYA AYURVEDA",
    volume: "100ml",
    price: 1850,
    rating: 4.9,
    image: aaryaHeadacheOilImg,
    lifestyleImage: aaryaHeadacheOilImg,
    tags: ["all-needs", "ayurveda-oils", "hair-care"],
    keyActives: "Traditional Ayurvedic Herbal Oil Decoction",
    description:
      "Prepared according to ancient Ayurvedic prescriptions to relieve headaches, ease mental stress, cool the scalp, and reduce hair fall.",
    howToUse: "Gently massage into the scalp daily at night for continuous relief.",
  },
  {
    id: "aarya-catarrh-oil",
    name: "Pinas Catarrh Oil",
    fullName: "Aarya Pinas Catarrh Oil",
    brand: "AARYA AYURVEDA",
    volume: "100ml",
    price: 1850,
    rating: 4.8,
    image: aaryaCatarrhOilImg,
    lifestyleImage: aaryaCatarrhOilImg,
    tags: ["all-needs", "ayurveda-oils"],
    keyActives: "Traditional Ayurvedic Sinus & Catarrh Herbal Oil",
    description:
      "Provides gentle relief from sinus congestion, sneezing, runny nose, sinus headaches, and catarrh-related premature greying.",
    howToUse: "Apply daily morning and evening and massage gently onto the scalp.",
  },
  {
    id: "aarya-joint-pain-oil",
    name: "Pain Relief Joint Oil",
    fullName: "Aarya Sarva Vedana Harani Pain Relief Joint Oil",
    brand: "AARYA AYURVEDA",
    volume: "50ml",
    price: 1950,
    rating: 5.0,
    image: aaryaJointPainOilImg,
    lifestyleImage: aaryaJointPainOilImg,
    tags: ["all-needs", "ayurveda-oils"],
    keyActives: "Ayurvedic Joint & Muscle Analgesic Herbal Oil",
    description:
      "Targeted external Ayurvedic oil for arthritis, joint pain, muscle stiffness, swelling, sprains, and everyday body aches.",
    howToUse: "Apply externally to affected joints or muscles and massage gently.",
  },
];

export const TESTIMONIAL_IMAGE = hairSerumLifestyleImg;

