import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Layers,
  Truck,
  HardHat,
  KeyRound,
  Building2,
} from 'lucide-react';
import type { ServiceDefinition } from '../utils/pricing';

interface ServiceIconProps {
  name: ServiceDefinition['iconName'];
  size?: 'sm' | 'md' | 'lg';
}

const ICONS = {
  Sparkles,
  ShieldCheck,
  Layers,
  Truck,
  HardHat,
  KeyRound,
  Building2,
};

export const ServiceIcon: React.FC<ServiceIconProps> = ({ name, size = 'md' }) => {
  const Icon = ICONS[name] || Sparkles;
  const boxSize =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-14 w-14' : 'h-12 w-12';
  const iconSize =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex ${boxSize} shrink-0 items-center justify-center rounded-full bg-white text-[#0284C7] ring-2 ring-[#FF49B8] shadow-xs`}
    >
      <Icon className={iconSize} />
    </div>
  );
};
