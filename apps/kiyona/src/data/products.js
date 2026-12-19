import kunkumadhiFaceCreamImg from "../assets/images/aaryan/kunkumadhi-face-cream.jpg";
import hairSerumImg from "../assets/images/aaryan/hair-serum.jpg";
import footCrackCreamImg from "../assets/images/aaryan/foot-crack-healing-cream.jpg";
import antiAcneSerumImg from "../assets/images/aaryan/anti-acne-face-serum.jpg";
import headMassageOilImg from "../assets/images/aaryan/head-massage-oil.jpg";
import peenasOilImg from "../assets/images/aaryan/peenas-oil.jpg";

const painReliefOilImg =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Aaryan%20Ayurveda%20Pain%20Relief%20Oil%20Set-MadTaUcGAaZtrKNVV99xrjIgnVzHhT.png";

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
    "Opulux Ayurveda (Pvt) Ltd, 350/1, Meemana, Pokunuwita, Sri Lanka.",
  regNo: "Ayu. Reg. No - 6/2/1/01/219",
};

export const formatLkr = (price) =>
  Number(price) > 0
    ? `Rs. ${Number(price).toLocaleString("en-LK")}`
    : "Price to confirm";

export const TESTIMONIAL_IMAGE = kunkumadhiFaceCreamImg;

export const HERO_SOCIAL_PROOF = {
  ratingLabel: "Verified customer rating",
  promise: "Rooted in Sri Lankan Ayurveda, made for the everyday rituals that bring you back to yourself.",
};

export const HERO_SLIDES = [
  {
    id: 1,
    productId: "aaryan-kunkumadhi-face-cream",
    productName: "Aaryan Kunkumadhi Face Cream",
    productImage: kunkumadhiFaceCreamImg,
    title: ["Kunkumadhi", "Ayurvedic", "Face Cream"],
    subtitle: "Radiant Glow • Saffron & Traditional Kunkumadhi Botanicals",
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
    productId: "aaryan-anti-acne-serum",
    productName: "Aaryan Anti-Acne Face Serum",
    productImage: antiAcneSerumImg,
    title: ["Salicylic 2%", "Anti-Acne", "Face Serum"],
    subtitle: "Reduces Pimples & Acne • Controls Excess Oil • Clarifies Skin",
  },
];

export const FEATURED_PRODUCTS = [
  {
    id: "aaryan-kunkumadhi-face-cream",
    name: "Aaryan Kunkumadhi Face Cream",
    fullName: "Aaryan Ayurveda Kunkumadhi Face Cream",
    brand: "AARYAN AYURVEDA",
    volume: "30 g",
    price: 2450,
    rating: 5.0,
    image: kunkumadhiFaceCreamImg,
    imageStyle: "panel",
    badge: "Flagship Care",
    keyActives:
      "Kunkumadhi Taila, Pure Saffron, Sandalwood, Licorice & Botanical Extracts",
    description:
      "Luxurious Ayurvedic brightening cream enriched with authentic Kunkumadhi formulation to diminish dark spots, even skin tone, and restore a luminous golden glow.",
    benefits: [
      "Targets dark spots and uneven skin tone",
      "Infused with traditional Kunkumadhi & Saffron actives",
      "Deeply nourishes for a smooth, radiant complexion",
    ],
    howToUse:
      "Apply twice daily onto cleansed face and neck with gentle upward strokes.",
  },
  {
    id: "aaryan-hair-serum",
    name: "Aaryan Hair Serum",
    fullName: "Aaryan Ayurveda Hair Serum",
    brand: "AARYAN AYURVEDA",
    volume: "50 ml",
    price: 2650,
    rating: 5.0,
    image: hairSerumImg,
    imageStyle: "oval",
    badge: "Best Seller",
    keyActives:
      "Ayurvedic Root-Strengthening Herbal Extracts & Essential Botanicals",
    description:
      "Concentrated Ayurvedic hair nourishment serum formulated for hair fall control, stronger hair roots, and noticeably thicker, healthier hair.",
    benefits: [
      "Helps control hair fall and breakage",
      "Strengthens hair roots and nourishes the scalp",
      "Promotes thicker, shinier, healthier-looking hair",
    ],
    howToUse:
      "Apply a few drops directly onto the scalp and hair lengths, massaging gently.",
  },
  {
    id: "aaryan-anti-acne-serum",
    name: "Aaryan Anti-Acne Face Serum",
    fullName: "Aaryan Ayurveda Anti-Acne Face Serum (Salicylic 2%)",
    brand: "AARYAN AYURVEDA",
    volume: "50 ml",
    price: 2200,
    rating: 5.0,
    image: antiAcneSerumImg,
    imageStyle: "panel",
    badge: "Salicylic 2%",
    keyActives: "Salicylic Acid 2%, Neem, Tea Tree & Soothing Botanicals",
    description:
      "Targeted clarifying treatment formulated with 2% Salicylic Acid and calming Ayurvedic extracts to unclog pores, reduce pimples, and balance excess oil.",
    benefits: [
      "Reduces pimples, blackheads, and acne breakouts",
      "Controls excess sebum and pore congestion",
      "Clarifies and smoothens uneven skin texture",
    ],
    howToUse:
      "Apply 2–3 drops onto clean, dry skin in the evening before moisturizing.",
  },
];

export const ALL_PRODUCTS = [
  {
    id: "aaryan-kunkumadhi-face-cream",
    name: "Aaryan Kunkumadhi Face Cream",
    fullName: "Aaryan Ayurveda Kunkumadhi Face Cream",
    brand: "AARYAN AYURVEDA",
    category: "Skincare",
    tags: ["all-needs", "face-care", "brightening"],
    volume: "30 g",
    price: 2450,
    rating: 5.0,
    image: kunkumadhiFaceCreamImg,
    keyActives:
      "Kunkumadhi Taila, Pure Saffron, White Sandalwood & Licorice",
    description:
      "Luxurious Ayurvedic brightening cream that reduces dark spots and uneven tone for a clearer, radiant glow.",
    benefits: [
      "Brightens dull skin & reduces dark spots",
      "Authentic Kunkumadhi herbal nourishment",
      "Gentle daily care for face & neck",
    ],
    howToUse: "Apply twice daily onto cleansed face and neck.",
  },
  {
    id: "aaryan-hair-serum",
    name: "Aaryan Hair Serum",
    fullName: "Aaryan Ayurveda Hair Serum",
    brand: "AARYAN AYURVEDA",
    category: "Hair Care",
    tags: ["all-needs", "hair-care"],
    volume: "50 ml",
    price: 2650,
    rating: 5.0,
    image: hairSerumImg,
    keyActives: "Ayurvedic Root-Nourishing Herbal Extracts",
    description:
      "Lightweight Ayurvedic hair serum designed for hair fall control, stronger hair roots, and thicker, healthier hair.",
    benefits: [
      "Hair fall control & reduced breakage",
      "Stronger hair roots & scalp vitality",
      "Thicker, healthier, non-greasy finish",
    ],
    howToUse: "Massage a few drops into the scalp and hair lengths daily.",
  },
  {
    id: "aaryan-anti-acne-serum",
    name: "Aaryan Anti-Acne Face Serum",
    fullName: "Aaryan Ayurveda Anti-Acne Face Serum (Salicylic 2%)",
    brand: "AARYAN AYURVEDA",
    category: "Serums",
    tags: ["all-needs", "face-care", "acne-anti-aging"],
    volume: "50 ml",
    price: 2200,
    rating: 5.0,
    image: antiAcneSerumImg,
    keyActives: "Salicylic Acid 2%, Neem & Clarifying Herbal Extracts",
    description:
      "Clarifying Salicylic 2% facial serum that reduces pimples & acne, controls excess oil, and smoothens skin texture.",
    benefits: [
      "Reduces pimples & acne breakouts",
      "Controls excess oil & shine",
      "Clarifies & smoothens skin",
    ],
    howToUse: "Apply 2–3 drops on clean skin before moisturizer at night.",
  },
  {
    id: "aaryan-foot-crack-cream",
    name: "Aaryan Foot Crack Healing Cream",
    fullName: "Aaryan Ayurveda Foot Crack Healing Cream",
    brand: "AARYAN AYURVEDA",
    category: "Foot Care",
    tags: ["all-needs", "body-foot"],
    volume: "30 g",
    price: 1350,
    rating: 5.0,
    image: footCrackCreamImg,
    keyActives: "Deep-Hydrating Ayurvedic Butters & Skin Barrier Herbs",
    description:
      "Intensive repair cream that heals dry & cracked skin, restores the skin barrier, and softens rough heels.",
    benefits: [
      "Heals dry & cracked heels",
      "Deep hydration & skin barrier repair",
      "Softens rough, calloused skin",
    ],
    howToUse:
      "Massage generously onto clean, dry heels and feet every night.",
  },
  {
    id: "aaryan-head-massage-oil",
    name: "Aaryan Head Massage Oil",
    fullName: "Aaryan Ayurveda Head Massage Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "hair-care", "ayurveda-oils"],
    volume: "100 ml",
    price: 1508,
    rating: 4.9,
    image: headMassageOilImg,
    keyActives: "Cooling & Stress-Relieving Sri Lankan Herbal Oils",
    description:
      "Soothing Ayurvedic head massage oil formulated to relieve headache, reduce stress, and promote deep relaxation.",
    benefits: [
      "Relieves headache & scalp tension",
      "Reduces daily stress & fatigue",
      "Promotes calm relaxation & restful sleep",
    ],
    howToUse:
      "Apply gently onto scalp and temples and massage in circular motions.",
  },
  {
    id: "aaryan-pain-relief-oil",
    name: "Aaryan Pain Relief Oil",
    fullName: "Aaryan Ayurveda Pain Relief Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "ayurveda-oils"],
    volume: "100 ml",
    price: 0,
    pricePending: true,
    image: painReliefOilImg,
    description: "For Muscle, Joint & Body Pain Relief.",
    benefits: ["For Muscle, Joint & Body Pain Relief"],
  },
  {
    id: "aaryan-peenas-oil",
    name: "Aaryan Peenas Oil",
    fullName: "Aaryan Ayurveda Peenas Catarrh Relief Oil",
    brand: "AARYAN AYURVEDA",
    category: "Ayurvedic Wellness",
    tags: ["all-needs", "ayurveda-oils"],
    volume: "100 ml",
    price: 1392,
    rating: 4.9,
    image: peenasOilImg,
    keyActives: "Traditional Ayurvedic Sinus & Catarrh Relief Herbs",
    description:
      "Authentic Ayurvedic catarrh relief oil that helps reduce nasal discharge, relieve nasal congestion, and control sneezing.",
    benefits: [
      "Reduces nasal discharge & sinus heaviness",
      "Relieves nasal congestion naturally",
      "Helps control frequent sneezing",
    ],
    howToUse:
      "Apply gently onto the forehead, bridge of nose, or as directed by your Ayurvedic practitioner.",
  },
];
