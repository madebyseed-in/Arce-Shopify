import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Heart,
  Images,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  StarHalf,
  Trash2,
  Truck,
  User,
  Video,
  X,
} from 'lucide-react';

interface IconProps {
  className?: string;
}

export function ArrowForward({ className = 'w-4 h-4' }: IconProps) {
  return <ArrowRight className={className} strokeWidth={1.5} aria-hidden="true" />;
}

export function ArrowBack({ className = 'w-4 h-4' }: IconProps) {
  return <ArrowLeft className={className} strokeWidth={1.5} aria-hidden="true" />;
}

export function Collections({ className = 'w-4 h-4' }: IconProps) {
  return <Images className={className} strokeWidth={1.5} aria-hidden="true" />;
}

export function Videocam({ className = 'w-4 h-4' }: IconProps) {
  return <Video className={className} strokeWidth={1.5} aria-hidden="true" />;
}

export {
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  StarHalf,
  Trash2,
  Truck,
  User,
  X,
};
