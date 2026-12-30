import {
  Wallet,
  Smartphone,
  KeyRound,
  IdCard,
  Glasses,
  CupSoda,
  Bike,
  Package,
} from 'lucide-react';

const ICON_MAP = {
  Wallet,
  Smartphone,
  KeyRound,
  IdCard,
  Glasses,
  CupSoda,
  Bike,
  Package,
};

export function CategoryIcon({ name, className = 'w-5 h-5' }) {
  const Comp = ICON_MAP[name] || Package;
  return <Comp className={className} aria-hidden="true" />;
}
