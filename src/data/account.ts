import { FOUNDER_IMAGE } from './catalog';

export const ABOUT_MEDIA = {
  heroPortrait: {
    src: '/src/assets/images/arce_about_hero_portrait.webp',
    alt: 'ARCE creative director standing by sunlit plaster studio wall with espresso cup',
  },
  quoteStillLife: {
    src: '/src/assets/images/arce_about_quote_stilllife.webp',
    alt: 'Amber glass apothecary bottle beside folded linen and lit candle on wooden stool',
  },
  team: [
    {
      id: 'elodie-march',
      name: 'Elodie March',
      role: 'Lead Fragrance Formulator',
      bio: 'Botanical chemist crafting small-batch fine fragrance accords with transparent, vegan ingredients.',
      image: '/src/assets/images/arce_team_elodie_portrait.webp',
      alt: 'Elodie March working with botanical oil dropper in the studio',
    },
    {
      id: 'sloane-mercer',
      name: 'Sloane Mercer',
      role: 'Creative & Spatial Director',
      bio: 'Shapes ARCE packaging, tactile keepsake vessels, and sensory studio spaces in New York.',
      image: '/src/assets/images/arce_team_sloane_portrait.webp',
      alt: 'Sloane Mercer seated by tall sunlit studio curtains',
    },
    {
      id: 'keta-burke-williams',
      name: 'Keta Burke-Williams',
      role: 'Founder & Chief Nose',
      bio: 'Founded ARCE in the Bronx to build emotionally resonant scents for every story and identity.',
      image: FOUNDER_IMAGE.src,
      alt: FOUNDER_IMAGE.alt,
    },
  ],
};

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export type OrderStatus = 'Processing' | 'Hand-Poured' | 'Shipped' | 'Delivered';

export interface OrderItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  status: OrderStatus;
  trackingNumber: string;
  carrier: string;
  shippingMethod: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  shippingAddress: string;
  customerEmail: string;
  note?: string;
  items: OrderItem[];
}

export interface CustomerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  memberSince: string;
  scentPreference: 'Fresh & Citrusy' | 'Woody & Smoky' | 'Floral & Creamy';
  newsletterSubscribed: boolean;
  addresses: SavedAddress[];
  wishlistIds: string[];
}

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Processing',
  'Hand-Poured',
  'Shipped',
  'Delivered',
];
