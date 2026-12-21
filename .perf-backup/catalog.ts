export interface ProductVariant {
  size: string;
  price: number;
  label?: string;
}

export interface Product {
  id: string;
  indexLabel?: string;
  name: string;
  shortName: string;
  subtitle: string;
  category: 'parfum' | 'discovery' | 'beyond';
  productCategory?: string;
  concentration?: string;
  volume?: string;
  accentColor?: 'moon-dust' | 'of-our-own' | 'nostalgia';
  price: number;
  defaultVariant: string;
  variants: ProductVariant[];
  shortDescription?: string;
  notesSummary: string;
  notes?: {
    top: string;
    heart: string;
    base: string;
  };
  includes?: string[];
  personality?: string;
  story: string;
  image: string;
  alt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
}

export interface CustomerReview {
  id: string;
  quote: string;
  author: string;
  productLabel: string;
  productGroup: 'form-01' | 'form-02' | 'form-03' | 'sets';
  rating: number;
  meta: string;
  image?: string;
  alt?: string;
}

export interface CommunityTile {
  id: string;
  type: 'cta' | 'press' | 'video' | 'photo' | 'editorial';
  title?: string;
  kicker?: string;
  caption?: string;
  image?: string;
  alt?: string;
  href: string;
  objectPosition?: string;
}

export const HERO_IMAGE = {
  src: 'https://lh3.googleusercontent.com/aida/ALJJyrD-ekWF6fUL4R8McEIJC0mJPQLPjjewcDbSft_z9zaCxrqQUbowB3DIlKdAKLZsIkBWbUqATdsEwEvfOd3ecCZR1AT4Vk88WE-z8GqnjkVamFn6Pq-DUBLGVD90lKio3r3y6pIfPDfAHqb__xF_LjPTYfm9-hNSNNyVnp3pFnVcJFA0W-NCt5_WAUw2mmqCJPBPZ1f0dngKc1_zsNTUkuq2famWiKXZpQuGU7AGvPSfsHONLdOeqzf8Pz0',
  alt: 'ARCE The Forms Collection product showcase',
};

export const GIFT_PACK_IMAGE = {
  src: 'https://lh3.googleusercontent.com/aida/ALJJyrCh28FYawtMwenQf9ZdCB_vjeW7_dEIcOnwLnZ8MRV_wK6OZVzKrIevNHvApVaejUpju_pmu9BjYkcj6WhGcNxnY-k4_RH6Pc1B4VYVQNhaRmkYyG1HsKwYC-DiG3h7I_j9-u-2OY1xaBh1HqOu8kzB_XD6ZCANgec0Hqy45gcJPPY5amUGpSKRR4ZqHFkiKYSlkaKpYsUSAlR_xIkAEZ3ZpbxSGHYClBGGgNWT2ciczSxU39hpLrQU2PU',
  alt: 'ARCE — The Signature Gift Set featuring three 100 ml Eau de Parfum bottles in premium gift packaging',
};

export const DISCOVERY_KIT_IMAGE = {
  src: 'https://lh3.googleusercontent.com/aida/ALJJyrCczfJRDJ6gUvrhWJlHX7QjP2ouSC5GiQ-OTxqWo3dfrSJlBzDZcsvwq7teVuGHUe1n745JrV2PhkBKWYeqlsZYFDGP6h02qOYEvTlXDNSWTuOZ-GquoVbYziz5oO0o305UhR2DwdNJocVFlDwd6bssMkQkZhtYitbMAZGBVZd-xHhgEPOHLSII21qyfxzeoAeKBUjELaCLcBFXJlRFNofLh1B1UBs3dQNTmwWyWOgl2O7RLnIhqJr9a74',
  alt: 'ARCE — The Discovery Set featuring 3 × 2 ml Eau de Parfum testers',
};

export const FOUNDER_IMAGE = {
  src: 'https://lh3.googleusercontent.com/aida/ALJJyrA5uumRktHzmo0mu5XRNWoeSLXMpC5goV5YFh04heszkxNT9LDnyZdunTb0ae0zQ22WbZqjT85eobPEk9KYLxzhLh_krECPecpu7uJbdZsa4hJ9bCN6p-A9W1ARKlPMVfEMQimFhjuCOVJj8gGKemlCbWD1DPrm8tS_F6T5tVw6u1zUDAMNNzxAc82Z_JE6X2gRYsRi4VCUoANhKEYjaz8kO8sBn_4OWzApmNPxyg5-v9qVSUv5Af_YNtU',
  alt: 'ARCE studio portrait showcasing The Forms Collection',
};

export const SIGNATURE_SCENTS: Product[] = [
  {
    id: 'moon-dust',
    indexLabel: '001',
    name: 'FORM 01 — Cedar & Iris',
    shortName: 'FORM 01 — Cedar & Iris',
    subtitle: 'Woody Floral · 100 ml Eau de Parfum',
    category: 'parfum',
    productCategory: 'Woody Floral',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    accentColor: 'moon-dust',
    price: 89.0,
    defaultVariant: '100 ml',
    variants: [
      { size: '100 ml', price: 89.0, label: '100 ml / Eau de Parfum' },
    ],
    shortDescription:
      'A warm, sophisticated fragrance blending the earthy character of cedarwood with the delicate elegance of iris.',
    notesSummary: 'Bergamot, Pink Pepper, Iris, Violet, Cedarwood, Sandalwood, Musk',
    notes: {
      top: 'Bergamot, Pink Pepper',
      heart: 'Iris, Violet',
      base: 'Cedarwood, Sandalwood, Musk',
    },
    personality: 'Elegant, calm, timeless.',
    story:
      'Inspired by quiet mornings, sunlit interiors and the comfort of familiar places. FORM 01 opens with fresh bergamot and pink pepper, revealing a soft floral heart of iris and violet. Cedarwood, sandalwood and musk create a warm, refined finish that stays close to the skin.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDMvVT7PgY6bkfnlUvVWmZn-_BeFiv6QlTsQOXXfib5HgLDpvii1Ip5hD8sbUlI3ZErkR31BcfzzK651aqUaifwhQS9HDepn8KtqTfNlpko4das71iJZd5atH1AFBd-JoO5cK_gv6UkbmvCWInLCogFkcnRixVndb3rF0uS_rw75blivAYePcfjyjlwj2fPVtZ2ZPpuA9DXTwbzXeJpomXkHg2vOL_ECsUH9R-dV0-5rnDp8z7oSEhAeJI',
    alt: 'ARCE FORM 01 — Cedar & Iris 100 ml Eau de Parfum bottle',
    secondaryImage: DISCOVERY_KIT_IMAGE.src,
    secondaryAlt: 'ARCE FORM 01 featured in The Discovery Set',
  },
  {
    id: 'of-our-own',
    indexLabel: '002',
    name: 'FORM 02 — Fig & Mineral',
    shortName: 'FORM 02 — Fig & Mineral',
    subtitle: 'Fresh Green · 100 ml Eau de Parfum',
    category: 'parfum',
    productCategory: 'Fresh Green',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    accentColor: 'of-our-own',
    price: 95.0,
    defaultVariant: '100 ml',
    variants: [
      { size: '100 ml', price: 95.0, label: '100 ml / Eau de Parfum' },
    ],
    shortDescription:
      'A refreshing composition of green fig, crisp citrus and mineral accords, capturing the feeling of cool air after rainfall.',
    notesSummary: 'Bergamot, Green Leaves, Fig, Black Tea, Vetiver, White Musk, Mineral Accord',
    notes: {
      top: 'Bergamot, Green Leaves',
      heart: 'Fig, Black Tea',
      base: 'Vetiver, White Musk, Mineral Accord',
    },
    personality: 'Fresh, modern, effortless.',
    story:
      'FORM 02 is inspired by nature in its most effortless form. It begins with sparkling bergamot and green leaves, followed by the soft sweetness of fig and aromatic tea. A clean mineral accord, vetiver and white musk create a fresh, understated finish.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAaJKS5WbCHktxXdkgwXqKcko5pNKH2CrN5ijMvStMMeFFzgGVKDgEd1rDwzKJGm-AiGxqtyWp_a3Z37DmjwFFeL7CotuMj25RAC4wVJIyH14JU6nMTRKo9QwcejmyR00fd5ZPe_9tivuq_zQ2gKiAmD7uoa0NhNs05cb9aviNQhSHqiyHsCEItGlXVgC8-GgUf0BuVF_Xnwp1xIGnb8vQH0CN_g_cS0plv4sdZMYcRUwCFjTJmMgYS3yQ',
    alt: 'ARCE FORM 02 — Fig & Mineral 100 ml Eau de Parfum bottle',
    secondaryImage: FOUNDER_IMAGE.src,
    secondaryAlt: 'ARCE The Forms Collection studio showcase',
  },
  {
    id: 'nostalgia',
    indexLabel: '003',
    name: 'FORM 03 — Amber & Smoke',
    shortName: 'FORM 03 — Amber & Smoke',
    subtitle: 'Amber Woody · 100 ml Eau de Parfum',
    category: 'parfum',
    productCategory: 'Amber Woody',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    accentColor: 'nostalgia',
    price: 99.0,
    defaultVariant: '100 ml',
    variants: [
      { size: '100 ml', price: 99.0, label: '100 ml / Eau de Parfum' },
    ],
    shortDescription:
      'A deep, captivating fragrance combining golden amber, warm spices and smoky woods.',
    notesSummary: 'Cardamom, Black Pepper, Amber, Labdanum, Smoked Cedarwood, Vanilla, Patchouli',
    notes: {
      top: 'Cardamom, Black Pepper',
      heart: 'Amber, Labdanum',
      base: 'Smoked Cedarwood, Vanilla, Patchouli',
    },
    personality: 'Bold, mysterious, magnetic.',
    story:
      'Inspired by late evenings, candlelit rooms and the lingering warmth of a memorable encounter. FORM 03 opens with cardamom and black pepper, unfolding into a rich heart of amber and labdanum. Smoked cedarwood, vanilla and patchouli leave a warm, distinctive trail.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAe2m4dQTKpgYITutlvtuGJyd8Jm0Bh4PoFLBcYWuHNjeu9zy-JEVbd9BfArwrSVm2Kdz647NH7ouJx40r6ARrWeOSNmMtIQG3HbuVLo2nBjF7IEm6P-8LdkcmA1LHVWc6cC4HbSmw8wDUIRocHTZ4aKtS3QLbEoRpi7Fb2ugfhHesnvRHxfRPYRbWlk4fn-wemc9TyNkjLJKBtY9MCCPyRcCs-8NhiNeEmrXUONtc5AQ8Ulr5zM0C94vU',
    alt: 'ARCE FORM 03 — Amber & Smoke 100 ml Eau de Parfum bottle',
    secondaryImage: GIFT_PACK_IMAGE.src,
    secondaryAlt: 'ARCE FORM 03 featured in The Signature Gift Set',
  },
  // Adding a 4th+ scent here automatically switches the Award-Winning Scents section into a horizontal scroll carousel.
];

export const FEATURED_SETS: Product[] = [
  {
    id: 'discovery-kit',
    indexLabel: '004',
    name: 'ARCE — The Discovery Set',
    shortName: 'The Discovery Set',
    subtitle: 'Discovery Set · 3 × 2 ml testers',
    category: 'discovery',
    productCategory: 'Discovery Set',
    volume: '3 × 2 ml testers',
    price: 24.0,
    defaultVariant: '3 × 2 ml testers',
    variants: [
      { size: '3 × 2 ml testers', price: 24.0, label: 'Three 2 ml Eau de Parfum Testers' },
    ],
    shortDescription:
      'Three fragrances. Three different expressions. Find the one that feels like you.',
    notesSummary: 'FORM 01 (2 ml), FORM 02 (2 ml) & FORM 03 (2 ml) testers',
    includes: [
      'FORM 01 — Cedar & Iris (2 ml)',
      'FORM 02 — Fig & Mineral (2 ml)',
      'FORM 03 — Amber & Smoke (2 ml)',
    ],
    personality: 'Exploratory, thoughtful, personal.',
    story:
      'Discover the world of ARCE with our signature Discovery Set. Featuring miniature versions of FORM 01, FORM 02 and FORM 03, this curated collection lets you experience all three fragrance identities before choosing your full-size favourite. From the warmth of Cedar & Iris to the freshness of Fig & Mineral and the depth of Amber & Smoke, explore the complete Forms Collection in one set.',
    image: DISCOVERY_KIT_IMAGE.src,
    alt: DISCOVERY_KIT_IMAGE.alt,
    secondaryImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrDk3giyhY0KkVDKVzWmqC7AGMNmR-53r-RNo3I4GzOrnKCVEo-R08ttev-mBMP1t6og7Rf2FH7eWlB7ZGvFJSsHmAn_lOz1JrnyXGw6oChJnQ8_dme--vi8v3z7qtPqtaGmUVSbjBkyJVdV0z_zHP0-4nXwF8mUzSkeRutl6xOUYzOIlNTTn1YZMXnV_09kCQuB_a7eMz9aU6sJjyPVzAkeX2q96aw79dnUxBjpcfrMGNnPZ7q8jA',
    secondaryAlt: 'ARCE Discovery Set alternate view',
  },
  {
    id: 'gift-pack',
    indexLabel: '005',
    name: 'ARCE — The Signature Gift Set',
    shortName: 'The Signature Gift Set',
    subtitle: 'Gift Set · 3 × 100 ml perfumes',
    category: 'discovery',
    productCategory: 'Gift Set',
    volume: '3 × 100 ml perfumes',
    price: 249.0,
    defaultVariant: '3 × 100 ml perfumes',
    variants: [
      { size: '3 × 100 ml perfumes', price: 249.0, label: 'Complete Forms Collection + Gift Box' },
    ],
    shortDescription:
      'The complete ARCE fragrance experience, beautifully brought together in one signature collection.',
    notesSummary: 'FORM 01 (100 ml), FORM 02 (100 ml), FORM 03 (100 ml) & Premium gift packaging',
    includes: [
      'FORM 01 — Cedar & Iris (100 ml)',
      'FORM 02 — Fig & Mineral (100 ml)',
      'FORM 03 — Amber & Smoke (100 ml)',
      'Premium gift packaging',
    ],
    personality: 'Luxurious, thoughtful, memorable.',
    story:
      'A collection designed to be experienced, remembered and shared. The Signature Gift Set brings together all three fragrances from The Forms Collection in one carefully curated package. Featuring FORM 01, FORM 02 and FORM 03, it offers three distinct fragrance experiences — from understated elegance to refreshing simplicity and captivating warmth. Whether gifted to someone special or chosen as a personal collection, this is the complete expression of ARCE.',
    image: GIFT_PACK_IMAGE.src,
    alt: GIFT_PACK_IMAGE.alt,
    secondaryImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrA6sa4KZ2G_OjQISduLoBD7AyXE3KpltAZhe_FnDz1yrsBSnbO8R7sdafSvVktol10qLf4i2gS1YCL1IVAeKFfBZij3eRfgk2htTpWKtU1zwXDGRUUP3JL7Rx-PIJf9T2VOVKObDbeqjOuoNqhom7PHAKQYmo5gjXArTRw_IJ_63ljQM9IIQ_fpwDILTv4gW0oP7pU0HYmq-GU0uTxM8-RuC6qVtTjm1E2KNOz-SZ5Y8ecG7lrmCUF6akxlt6A',
    secondaryAlt: 'ARCE Signature Gift Set editorial presentation',
  },
];

export const BEYOND_PERFUME: Product[] = [];

export const ALL_CATALOG_PRODUCTS: Product[] = [
  ...SIGNATURE_SCENTS,
  ...FEATURED_SETS,
  ...BEYOND_PERFUME,
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [];

export const COMMUNITY_TILES: CommunityTile[] = [
  {
    id: 'tile-cta',
    type: 'cta',
    title: 'Follow Along — @arce.nyc',
    href: 'https://instagram.com/arce.nyc',
  },
  {
    id: 'tile-allure',
    type: 'press',
    kicker: 'Allure',
    caption: '“Bronx-based, Black-owned fragrance brand whose scents caught our attention.”',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCIE0z-PelrXe19Jyt9VYtkO2wS-OB7arAVLA2WPUulMpZcGg9IkTRO3xEX6l_UZYoJK5ly9Gq-w2nkMtGZBKukfOD6yDrqBMDtNL07uRiFfz5n-dn0irQWlmLF-kvOe0L2kS-eCQH5QJ7Au7ZflGLbFIJ-5xjN5pFF7DQou4BSzB2njw2zyLBijBsG6UJhRjxfgGRk7rPZ76pNR5Fr1l38GK1wewg1KyUZQ1ZATZMq2VIWNZlF7SnJmqfZn_8',
    alt: 'Allure feature on ARCE',
    href: 'https://instagram.com/arce.nyc',
  },
  {
    id: 'tile-video',
    type: 'video',
    caption: 'a cozy gift idea (scent edition)',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBbq2xS4wUCHjUctR1ZiEbA_3aLtY7NYCfHQ1LxtT0gErBfAfm_U3REjC4ZJOwUus3vLqfuAHSIPY1JQdxC0R7i8iptJJpX8ok8a6hL7n7vz0hHbBL_agOhTw2W2zrUKIHJDNmCdrKlltg9R0JHWVEWwrg3JSqeCeMJ-zN124UG45ZxdC5yCTTGi6sSt2_T6HjTEd7pklGG5SR_VE5NL85ioNhgPO-QdqGxhw7FICJInTNO4rwTgH-kNF3p',
    alt: 'A cozy gift idea scent edition',
    objectPosition: 'object-top',
    href: 'https://instagram.com/arce.nyc',
  },
  {
    id: 'tile-giftbox',
    type: 'photo',
    image: GIFT_PACK_IMAGE.src,
    alt: 'ARCE gift set',
    href: 'https://instagram.com/arce.nyc',
  },
  {
    id: 'tile-homebody',
    type: 'editorial',
    kicker: 'Cozy Gift Idea',
    title: 'Homebody & Scent Lover',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrA6sa4KZ2G_OjQISduLoBD7AyXE3KpltAZhe_FnDz1yrsBSnbO8R7sdafSvVktol10qLf4i2gS1YCL1IVAeKFfBZij3eRfgk2htTpWKtU1zwXDGRUUP3JL7Rx-PIJf9T2VOVKObDbeqjOuoNqhom7PHAKQYmo5gjXArTRw_IJ_63ljQM9IIQ_fpwDILTv4gW0oP7pU0HYmq-GU0uTxM8-RuC6qVtTjm1E2KNOz-SZ5Y8ecG7lrmCUF6akxlt6A',
    alt: 'Homebody and scent lover',
    href: 'https://instagram.com/arce.nyc',
  },
  {
    id: 'tile-discovery',
    type: 'photo',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDk3giyhY0KkVDKVzWmqC7AGMNmR-53r-RNo3I4GzOrnKCVEo-R08ttev-mBMP1t6og7Rf2FH7eWlB7ZGvFJSsHmAn_lOz1JrnyXGw6oChJnQ8_dme--vi8v3z7qtPqtaGmUVSbjBkyJVdV0z_zHP0-4nXwF8mUzSkeRutl6xOUYzOIlNTTn1YZMXnV_09kCQuB_a7eMz9aU6sJjyPVzAkeX2q96aw79dnUxBjpcfrMGNnPZ7q8jA',
    alt: 'ARCE Discovery Kit',
    href: 'https://instagram.com/arce.nyc',
  },
];
