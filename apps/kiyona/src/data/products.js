import antiWrinkleSerumImg from "../assets/images/aaryan/optimized/anti-wrinkle-face-serum.jpg";
import antiAcneSerumImg from "../assets/images/aaryan/optimized/anti-acne-serum.jpg";
import headMassageOilImg from "../assets/images/aaryan/optimized/head-massage-oil.jpg";
import painReliefOilImg from "../assets/images/aaryan/optimized/pain-relief-oil.jpg";
import peenasOilImg from "../assets/images/aaryan/optimized/peenas-oil.jpg";
import hairSerumImg from "../assets/images/aaryan/optimized/hair-serum.jpg";
import footCrackCreamImg from "../assets/images/aaryan/optimized/foot-crack-healing-cream.jpg";
import elixirPerfumeImg from "../assets/images/aaryan/optimized/elixir-perfume.jpg";
import elixirPourHommeImg from "../assets/images/aaryan/optimized/elixir-pour-homme.jpg";
import herbalSoapImg from "../assets/images/aaryan/optimized/herbal-soap.jpg";
import vitaminCSerumImg from "../assets/images/aaryan/optimized/vitamin-c-face-serum.jpg";
import bodyLotionImg from "../assets/images/aaryan/optimized/body-lotion.jpg";
import kumkumadhiFaceCreamImg from "../assets/images/aaryan/optimized/kumkumadhi-face-cream.jpg";

export const BRAND_INFO = {
  name: "AARYAN",
  subName: "Ayurveda",
  tagline: "Ayurvedic Beauty with Modern Science",
  subTagline: "Natural Care. Visible Results.",
  hotline: "+94 74 133 7548",
  hotlineRaw: "0741337548",
  email: "info@aaryaayurveda.com",
  website: "www.aaryaayurveda.com",
  manufacturer:
    "PureLife Wellness (Pvt) Ltd, 467/1, Ebulgama Road, Panagoda, Sri Lanka.",
  marketer:
    "JS super enterprises (Pvt) Ltd, 350/1, Meemana, Pokunuwita, Sri Lanka.",
  regNo: "Ayu. Reg. No - 6/2/1/01/219",
};

export const formatLkr = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

export const TESTIMONIAL_IMAGE = antiWrinkleSerumImg;

export const HERO_SOCIAL_PROOF = {
  ratingLabel: "2k+ positive reviews",
  promise:
    "Our customers value authentic Sri Lankan Ayurveda, visible skin clarity, and pure botanical formulations.",
};

export const HERO_SLIDES = [
  {
    id: 1,
    productId: "aaryan-anti-wrinkle-serum",
    productName: "Aaryan Skin Renewing Anti-Wrinkle Face Serum",
    productImage: antiWrinkleSerumImg,
    title: ["Skin Renewing", "Anti-Wrinkle", "Face Serum"],
    subtitle: "Reduces Fine Lines • Improves Skin Firmness • Restores Radiance",
  },
  {
    id: 2,
    productId: "aaryan-hair-serum",
    productName: "Aaryan Hair Serum",
    productImage: hairSerumImg,
    title: ["Nourish &", "Strengthen", "Hair Serum"],
    subtitle: "Hair Fall Control • Stronger Roots • Thicker & Healthier Hair",
  },
  {
    id: 3,
    productId: "aaryan-elixir-perfume",
    productName: "Aaryan Élixir Eau de Parfum",
    productImage: elixirPerfumeImg,
    title: ["Aaryan Élixir", "Eau de", "Parfum"],
    subtitle: "Signature Botanical Fragrance • Long-Lasting Luxury",
  },
];

export const FEATURED_PRODUCTS = [
  {
    id: "aaryan-anti-wrinkle-serum",
    name: "Aaryan Anti-Wrinkle Face Serum",
    fullName: "Aaryan Ayurveda Skin Renewing Anti-Wrinkle Face Serum",
    brand: "AARYAN AYURVEDA",
    volume: "50 ml",
    price: 2190,
    rating: 5.0,
    image: antiWrinkleSerumImg,
    imageStyle: "panel",
    badge: "Flagship Care",
    keyActives: "Ayurvedic Youth Botanicals, Peptides & Restorative Actives",
    description:
      "Skin-renewing Ayurvedic facial serum that reduces fine lines, improves skin firmness, and restores youthful radiance.",
    benefits: [
      "Reduces fine lines and visible signs of aging",
      "Improves skin firmness and elasticity",
      "Restores youthful, luminous radiance",
    ],
    howToUse:
      "Apply 2–3 drops onto cleansed face and neck morning and night.",
  },
  {
    id: "aaryan-hair-serum",
    name: "Aaryan Hair Serum",
    fullName: "Aaryan Ayurveda Hair Serum",
    brand: "AARYAN AYURVEDA",
    volume: "50 ml",
    price: 1990,
    rating: 5.0,
    image: hairSerumImg,
    imageStyle: "oval",
    badge: "Best Seller",
    keyActives: "Ayurvedic Root-Strengthening Herbal Extracts",
    description:
      "Concentrated Ayurvedic hair nourishment serum formulated for hair fall control, stronger hair roots, and thicker, healthier hair.",
    benefits: [
      "Hair fall control & reduced breakage",
      "Stronger hair roots and scalp nourishment",
      "Thicker, healthier, non-greasy finish",
    ],
    howToUse:
      "Apply a few drops onto scalp and hair lengths, massaging gently.",
  },
  {
    id: "aaryan-anti-acne-serum",
    name: "Aaryan Anti-Acne Salicylic 2% Serum",
    fullName: "Aaryan Ayurveda Acne Defense Anti-Acne Salicylic 2% Serum",
    brand: "AARYAN AYURVEDA",
    volume: "50 ml",
    price: 1990,
    rating: 5.0,
    image: antiAcneSerumImg,
    imageStyle: "panel",
    badge: "Salicylic 2%",
    keyActives: "Salicylic Acid 2%, Neem & Clarifying Botanicals",
    description:
      "Acne-defense facial serum with 2% Salicylic Acid that helps reduce acne, controls excess oil, and clarifies pores.",
    benefits: [
      "Helps reduce acne and breakouts",
      "Controls excess oil & shine",
      "Clarifies pores and smoothens skin",
    ],
    howToUse:
      "Apply 2–3 drops onto clean, dry skin in the evening before moisturizer.",
  },
];

export const ALL_PRODUCTS = [
  {
    id: "aaryan-anti-wrinkle-serum",
    name: "Aaryan Anti-Wrinkle Face Serum",
    fullName: "Aaryan Ayurveda Skin Renewing Anti-Wrinkle Face Serum",
    brand: "AARYAN AYURVEDA",
    category: "Serums",
    tags: ["all-needs", "face-care", "acne-anti-aging", "brightening"],
    volume: "50 ml",
    price: 2190,
    rating: 5.0,
    image: antiWrinkleSerumImg,
    keyActives: "Skin-Renewing Botanicals & Firming Actives",
    description:
      "Skin-renewing facial serum formulated to reduce fine lines, improve skin firmness, and restore youthful radiance.",
    benefits: [
      "Reduces fine lines",
      "Improves skin firmness",
      "Restores youthful radiance",
    ],
    howToUse: "Apply 2–3 drops onto cleansed face and neck twice daily.",
  },
  {
    id: "aaryan-anti-acne-serum",
    name: "Aaryan Anti-Acne Salicylic 2% Serum",
    fullName: "Aaryan Ayurveda Acne Defense Anti-Acne Salicylic 2% Serum",
    brand: "AARYAN AYURVEDA",
    category: "Serums",
    tags: ["all-needs", "face-care", "acne-anti-aging"],
    volume: "50 ml",
    price: 1990,
    rating: 5.0,
    image: antiAcneSerumImg,
    keyActives: "Salicylic Acid 2% & Clarifying Herbs",
    description:
      "Targeted Acne Defense Salicylic 2% serum that helps reduce acne, controls excess oil, and clarifies pores.",
    benefits: [
      "Helps reduce acne",
      "Controls excess oil",
      "Clarifies pores",
    ],
    howToUse: "Apply 2–3 drops on clean skin before moisturizer at night.",
  },
  {
    id: "aaryan-hair-serum",
    name: "Aaryan Hair Serum",
    fullName: "Aaryan Ayurveda Hair Serum",
    brand: "AARYAN AYURVEDA",
    category: "Hair Care",
    tags: ["all-needs", "hair-care"],
    volume: "50 ml",
    price: 1990,
    rating: 5.0,
    image: hairSerumImg,
    keyActives: "Ayurvedic Root-Nourishing Herbal Extracts",
    description:
      "Lightweight Ayurvedic hair serum for hair fall control, stronger hair roots, and thicker, healthier hair.",
    benefits: [
      "Hair fall control",
      "Stronger hair roots",
      "Thicker & healthier hair",
    ],
    howToUse: "Massage a few drops into the scalp and hair lengths daily.",
  },
  {
    id: "aaryan-foot-crack-cream",
    name: "Aaryan Foot Crack Healing Cream",
    fullName: "Aaryan Ayurveda Foot Crack Healing Cream",
    brand: "AARYAN AYURVEDA",
    category: "Foot Care",
    tags: ["all-needs", "body-foot"],
    volume: "30 g",
    price: 1990,
    rating: 5.0,
    image: footCrackCreamImg,
    keyActives: "Deep-Moisturizing Herbal Butters & Barrier Repair Actives",
    description:
      "Heals dry & cracked skin with deep moisturizing care, repairing cracked heels and restoring skin softness.",
    benefits: [
      "Deep moisturizing",
      "Repairs cracked skin",
      "Restores skin softness",
    ],
    howToUse: "Massage generously onto clean, dry feet every night.",
  },
  {
    id: "aaryan-kumkumadhi-face-cream",
    name: "Aaryan Kumkumadhi Face Cream",
    fullName: "Aaryan Ayurveda Kumkumadhi Face Cream",
    brand: "AARYAN AYURVEDA",
    category: "Face Care",
    tags: ["all-needs", "face-care", "brightening"],
    volume: "30 g",
    price: 2190,
    rating: 5.0,
    image: kumkumadhiFaceCreamImg,
    keyActives: "Kumkumadhi Botanicals & Radiance-Boosting Herbal Extracts",
    description:
      "Ayurvedic Kumkumadhi face cream designed to nourish skin, support a healthy glow, and soften dry texture.",
    benefits: [
      "Supports a natural healthy glow",
      "Nourishes and softens facial skin",
      "Daily radiance care with Ayurvedic botanicals",
    ],
    howToUse: "Apply a small amount to cleansed face and neck daily.",
  },
  {
    id: "aaryan-vitamin-c-face-serum",
    name: "Aaryan Vitamin C Face Serum",
    fullName: "Aaryan Ayurveda Radiant Boost Vitamin C Face Serum",
    brand: "AARYAN AYURVEDA",
    category: "Serums",
    tags: ["all-needs", "face-care", "brightening"],
    volume: "50 ml",
    price: 1990,
    rating: 5.0,
    image: vitaminCSerumImg,
    keyActives: "Vitamin C, Antioxidants & Brightening Botanical Extracts",
    description:
      "Radiant Boost Vitamin C serum that helps brighten skin, even skin tone, and support antioxidant care.",
    benefits: [
      "Brightens dull-looking skin",
      "Helps even skin tone",
      "Supports daily antioxidant care",
    ],
    howToUse: "Apply 2–3 drops to clean skin before moisturizer each morning.",
  },
  {
    id: "aaryan-body-lotion",
    name: "Aaryan Body Lotion",
    fullName: "Aaryan Ayurveda Body Lotion",
    brand: "AARYAN AYURVEDA",
    category: "Body Care",
    tags: ["all-needs", "body-foot", "brightening"],
    volume: "200 ml",
    price: 2490,
    rating: 5.0,
    image: bodyLotionImg,
    keyActives: "Natural Herbal Extracts & Deep Moisturizing Emollients",
    description:
      "Nourishing body lotion made to hydrate deeply, moisturize dry skin, and leave a natural healthy glow.",
    benefits: [
      "Nourishes and hydrates",
      "Deep moisturization for dry skin",
      "Leaves skin with a natural healthy glow",
    ],
    howToUse: "Massage generously over clean body skin after bathing.",
  },
  {
    id: "aaryan-herbal-soap",
    name: "Aaryan Herbal Soap",
    fullName: "Aaryan Ayurveda Purifying Herbal Soap",
    brand: "AARYAN AYURVEDA",
    category: "Body Care",
    tags: ["all-needs", "body-foot"],
    volume: "100 g",
    price: 990,
    rating: 5.0,
    image: herbalSoapImg,
    keyActives: "Purifying Herbal Cleansers & Skin-Refreshing Botanicals",
    description:
      "Purifying herbal soap for clean, healthy-feeling skin with a gentle everyday Ayurvedic cleanse.",
    benefits: [
      "Cleanses skin gently",
      "Leaves skin feeling fresh",
      "Daily purifying herbal care",
    ],
    howToUse: "Lather onto wet skin, cleanse gently, and rinse well.",
  },
  {
    id: "aaryan-head-massage-oil",
    name: "Aaryan Head Massage Oil",
    fullName: "Aaryan Ayurveda Head Massage Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "hair-care", "ayurveda-oils"],
    volume: "100 ml",
    price: 1490,
    rating: 4.9,
    image: headMassageOilImg,
    keyActives: "Cooling & Relaxing Sri Lankan Herbal Oils",
    description:
      "Traditional Ayurvedic head massage oil that relieves headache, reduces stress, and nourishes scalp & hair.",
    benefits: [
      "Relieves headache",
      "Reduces stress",
      "Nourishes scalp & hair",
    ],
    howToUse: "Apply gently onto scalp and temples in circular motions.",
  },
  {
    id: "aaryan-pain-relief-oil",
    name: "Aaryan Pain Relief Oil",
    fullName: "Aaryan Ayurveda Pain Relief Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "ayurveda-oils"],
    volume: "100 ml",
    price: 2250,
    rating: 5.0,
    image: painReliefOilImg,
    keyActives: "Warming Ayurvedic Joint & Muscle Botanicals",
    description:
      "Fast-absorbing Ayurvedic oil formulated for muscle, joint & body pain relief.",
    benefits: [
      "Targets muscle & back stiffness",
      "Soothes knee & shoulder joint pain",
      "Authentic warming herbal blend",
    ],
    howToUse: "Massage gently onto affected joints or muscles twice daily.",
  },
  {
    id: "aaryan-peenas-oil",
    name: "Aaryan Peenas Oil",
    fullName: "Aaryan Ayurveda Peenas Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "ayurveda-oils"],
    volume: "100 ml",
    price: 1490,
    rating: 4.9,
    image: peenasOilImg,
    keyActives: "Traditional Ayurvedic Sinus & Catarrh Relief Herbs",
    description:
      "Authentic Ayurvedic relief from catarrh, sinus congestion & nasal blockage.",
    benefits: [
      "Relief from catarrh",
      "Clears sinus congestion",
      "Eases nasal blockage naturally",
    ],
    howToUse:
      "Apply gently onto forehead and bridge of nose as needed.",
  },
  {
    id: "aaryan-elixir-perfume",
    name: "Aaryan Élixir Eau de Parfum",
    fullName: "Aaryan Ayurveda Élixir Eau de Parfum",
    brand: "AARYAN AYURVEDA",
    category: "Fragrance",
    tags: ["all-needs", "brightening"],
    volume: "30 ml",
    price: 5190,
    rating: 5.0,
    image: elixirPerfumeImg,
    keyActives: "Warm Amber, Golden Vanilla & Botanical Musk",
    description:
      "Luminous ivory & gold signature Eau de Parfum crafted for lasting elegance throughout the day.",
    benefits: [
      "Long-lasting Eau de Parfum concentration",
      "Warm golden amber & floral heart",
      "Travel-friendly 30 ml luxury flacon",
    ],
    howToUse: "Mist lightly onto pulse points at wrists and neck.",
  },
  {
    id: "aaryan-elixir-pour-homme",
    name: "Aaryan Élixir Pour Homme",
    fullName: "Aaryan Ayurveda Élixir Pour Homme Eau de Parfum",
    brand: "AARYAN AYURVEDA",
    category: "Fragrance",
    tags: ["all-needs"],
    volume: "30 ml",
    price: 6290,
    rating: 5.0,
    image: elixirPourHommeImg,
    keyActives: "Spiced Sandalwood, Cedar & Rich Amber",
    description:
      "Bold black & gold Pour Homme Eau de Parfum blending warm woods, spice, and refined masculine depth.",
    benefits: [
      "Rich woody & spiced amber signature",
      "Long-lasting Eau de Parfum formula",
      "30 ml luxury glass flacon",
    ],
    howToUse: "Spray onto pulse points for lasting all-day presence.",
  },
];
