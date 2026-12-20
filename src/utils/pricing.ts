export type ServiceId =
  | 'regular'
  | 'deep'
  | 'declutter'
  | 'moveInOut'
  | 'afterConstruction'
  | 'airbnb'
  | 'commercial';

export interface StepperDef {
  key: string;
  label: string;
  min: number;
  max: number;
  defaultValue: number;
}

export interface AddonDef {
  key: string;
  label: string;
}

export interface SliderDef {
  min: number;
  max: number;
  step: number;
  tierSize: number;
  defaultValue: number;
  label: string;
}

export interface ServiceDefinition {
  id: ServiceId;
  name: string;
  shortName: string;
  category: 'Residential' | 'Specialty' | 'Hospitality & Commercial';
  description: string;
  iconName:
    | 'Sparkles'
    | 'ShieldCheck'
    | 'Layers'
    | 'Truck'
    | 'HardHat'
    | 'KeyRound'
    | 'Building2';
  slider?: SliderDef;
  steppers: StepperDef[];
  addons: AddonDef[];
}

export interface ServicePricingConfig {
  basePrice: number;
  sqFtTierPrice?: number; // per tierSize (500 sq ft) above slider.min
  steppers: Record<string, number>;
  addons: Record<string, number>;
}

export type PricingConfig = Record<ServiceId, ServicePricingConfig>;

export interface CalculatorInputState {
  sqFt?: number;
  steppers: Record<string, number>;
  addons: Record<string, boolean>;
}

export interface BreakdownItem {
  label: string;
  amount: number;
}

export interface EstimateResult {
  serviceId: ServiceId;
  serviceName: string;
  total: number;
  breakdown: BreakdownItem[];
  summaryText: string;
}

export const SERVICE_DEFINITIONS: ServiceDefinition[] = [
  {
    id: 'regular',
    name: 'Regular Cleaning',
    shortName: 'Regular',
    category: 'Residential',
    description:
      'Consistent weekly or bi-weekly upkeep for kitchens, baths, bedrooms, dusting, and spotless floors.',
    iconName: 'Sparkles',
    slider: {
      min: 1000,
      max: 4500,
      step: 250,
      tierSize: 500,
      defaultValue: 1500,
      label: 'Home Size (Sq Ft)',
    },
    steppers: [
      { key: 'bathrooms', label: 'Bathrooms', min: 0, max: 10, defaultValue: 2 },
      { key: 'halfBathrooms', label: 'Half Bathrooms', min: 0, max: 6, defaultValue: 1 },
      { key: 'bedrooms', label: 'Bedrooms', min: 0, max: 10, defaultValue: 3 },
      { key: 'kitchens', label: 'Kitchens', min: 0, max: 4, defaultValue: 1 },
    ],
    addons: [
      { key: 'gymRoom', label: 'Gym Room' },
      { key: 'playOrderRoom', label: 'Play / Order Room' },
      { key: 'steamRoom', label: 'Steam Room' },
      { key: 'musicRoom', label: 'Music Room' },
      { key: 'basement', label: 'Basement' },
    ],
  },
  {
    id: 'deep',
    name: 'Deep Cleaning',
    shortName: 'Deep Clean',
    category: 'Residential',
    description:
      'Top-to-bottom detailed sanitation including baseboards, vents, grout lines, cabinet fronts, and buildup removal.',
    iconName: 'ShieldCheck',
    slider: {
      min: 1000,
      max: 4500,
      step: 250,
      tierSize: 500,
      defaultValue: 1500,
      label: 'Home Size (Sq Ft)',
    },
    steppers: [
      { key: 'bathrooms', label: 'Bathrooms', min: 0, max: 10, defaultValue: 2 },
      { key: 'halfBathrooms', label: 'Half Bathrooms', min: 0, max: 6, defaultValue: 1 },
      { key: 'bedrooms', label: 'Bedrooms', min: 0, max: 10, defaultValue: 3 },
      { key: 'kitchens', label: 'Kitchens', min: 0, max: 4, defaultValue: 1 },
    ],
    addons: [
      { key: 'gymRoom', label: 'Gym Room' },
      { key: 'playOrderRoom', label: 'Play / Order Room' },
      { key: 'steamRoom', label: 'Steam Room' },
      { key: 'musicRoom', label: 'Music Room' },
      { key: 'basement', label: 'Basement' },
    ],
  },
  {
    id: 'declutter',
    name: 'De-Clutter & Deep Cleaning',
    shortName: 'De-Clutter',
    category: 'Residential',
    description:
      'Hands-on room sorting, storage systems, and pantry or closet organizing paired with a complete deep clean.',
    iconName: 'Layers',
    slider: {
      min: 1000,
      max: 4500,
      step: 250,
      tierSize: 500,
      defaultValue: 1500,
      label: 'Home Size (Sq Ft)',
    },
    steppers: [
      { key: 'bathrooms', label: 'Bathrooms', min: 0, max: 10, defaultValue: 2 },
      { key: 'halfBathrooms', label: 'Half Bathrooms', min: 0, max: 6, defaultValue: 0 },
      { key: 'bedrooms', label: 'Bedrooms', min: 0, max: 10, defaultValue: 3 },
      { key: 'kitchens', label: 'Kitchens', min: 0, max: 4, defaultValue: 1 },
    ],
    addons: [
      { key: 'gymRoom', label: 'Gym Room' },
      { key: 'playOrderRoom', label: 'Play / Order Room' },
      { key: 'steamRoom', label: 'Steam Room' },
      { key: 'musicRoom', label: 'Music Room' },
      { key: 'basement', label: 'Basement' },
    ],
  },
  {
    id: 'moveInOut',
    name: 'Move In/Out Cleaning',
    shortName: 'Move In/Out',
    category: 'Specialty',
    description:
      'Inspection-ready empty or furnished home turnovers covering closets, trim, windows, and kitchen interiors.',
    iconName: 'Truck',
    slider: {
      min: 1000,
      max: 4500,
      step: 250,
      tierSize: 500,
      defaultValue: 1750,
      label: 'Property Size (Sq Ft)',
    },
    steppers: [
      { key: 'windows', label: 'Windows', min: 0, max: 40, defaultValue: 8 },
    ],
    addons: [
      { key: 'furnished', label: 'Furnished' },
      { key: 'basement', label: 'Basement' },
      { key: 'insideAppliances', label: 'Inside Appliances' },
    ],
  },
  {
    id: 'afterConstruction',
    name: 'After Construction Cleaning',
    shortName: 'Post-Build',
    category: 'Specialty',
    description:
      'Fine drywall dust extraction, adhesive and paint-speck removal, window detailing, and finish-safe floor polishing.',
    iconName: 'HardHat',
    slider: {
      min: 1000,
      max: 4500,
      step: 250,
      tierSize: 500,
      defaultValue: 2000,
      label: 'Project Area (Sq Ft)',
    },
    steppers: [
      { key: 'windows', label: 'Windows', min: 0, max: 50, defaultValue: 10 },
    ],
    addons: [
      { key: 'furnished', label: 'Furnished' },
      { key: 'basement', label: 'Basement' },
      { key: 'insideAppliances', label: 'Inside Appliances' },
    ],
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    shortName: 'Airbnb',
    category: 'Hospitality & Commercial',
    description:
      'Fast, reliable five-star guest turnovers with fresh linens, bathroom reset, laundry, and pantry staging.',
    iconName: 'KeyRound',
    steppers: [
      { key: 'bathrooms', label: 'Bathrooms', min: 0, max: 8, defaultValue: 2 },
      { key: 'laundryLoads', label: 'Laundry Loads', min: 0, max: 12, defaultValue: 2 },
      { key: 'bedrooms', label: 'Bedrooms', min: 0, max: 10, defaultValue: 2 },
    ],
    addons: [
      { key: 'insideAppliances', label: 'Inside Appliances' },
      { key: 'pantryOrganizing', label: 'Pantry Organizing' },
      { key: 'cabinets', label: 'Cabinets' },
    ],
  },
  {
    id: 'commercial',
    name: 'Commercial Cleaning',
    shortName: 'Commercial',
    category: 'Hospitality & Commercial',
    description:
      'Dependable after-hours or scheduled care for offices, medical suites, studios, lobbies, and shared breakrooms.',
    iconName: 'Building2',
    slider: {
      min: 1000,
      max: 5000,
      step: 250,
      tierSize: 500,
      defaultValue: 2000,
      label: 'Commercial Space (Sq Ft)',
    },
    steppers: [
      { key: 'desksOffices', label: 'Desks / Offices', min: 0, max: 50, defaultValue: 6 },
      { key: 'bathrooms', label: 'Bathrooms', min: 0, max: 12, defaultValue: 2 },
    ],
    addons: [
      { key: 'pantry', label: 'Pantry / Breakroom' },
      { key: 'insideAppliances', label: 'Inside Appliances' },
    ],
  },
];

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  regular: {
    basePrice: 110,
    sqFtTierPrice: 25,
    steppers: {
      bathrooms: 22,
      halfBathrooms: 12,
      bedrooms: 16,
      kitchens: 28,
    },
    addons: {
      gymRoom: 25,
      playOrderRoom: 25,
      steamRoom: 30,
      musicRoom: 20,
      basement: 45,
    },
  },
  deep: {
    basePrice: 175,
    sqFtTierPrice: 35,
    steppers: {
      bathrooms: 35,
      halfBathrooms: 18,
      bedrooms: 24,
      kitchens: 45,
    },
    addons: {
      gymRoom: 35,
      playOrderRoom: 35,
      steamRoom: 45,
      musicRoom: 30,
      basement: 65,
    },
  },
  declutter: {
    basePrice: 230,
    sqFtTierPrice: 40,
    steppers: {
      bathrooms: 35,
      halfBathrooms: 20,
      bedrooms: 38,
      kitchens: 55,
    },
    addons: {
      gymRoom: 45,
      playOrderRoom: 55,
      steamRoom: 45,
      musicRoom: 40,
      basement: 95,
    },
  },
  moveInOut: {
    basePrice: 220,
    sqFtTierPrice: 40,
    steppers: {
      windows: 8,
    },
    addons: {
      furnished: 55,
      basement: 75,
      insideAppliances: 50,
    },
  },
  afterConstruction: {
    basePrice: 290,
    sqFtTierPrice: 55,
    steppers: {
      windows: 12,
    },
    addons: {
      furnished: 65,
      basement: 95,
      insideAppliances: 60,
    },
  },
  airbnb: {
    basePrice: 95,
    steppers: {
      bathrooms: 25,
      laundryLoads: 18,
      bedrooms: 20,
    },
    addons: {
      insideAppliances: 35,
      pantryOrganizing: 40,
      cabinets: 35,
    },
  },
  commercial: {
    basePrice: 160,
    sqFtTierPrice: 35,
    steppers: {
      desksOffices: 12,
      bathrooms: 28,
    },
    addons: {
      pantry: 40,
      insideAppliances: 45,
    },
  },
};

export function createDefaultCalculatorInput(serviceId: ServiceId): CalculatorInputState {
  const def = SERVICE_DEFINITIONS.find((s) => s.id === serviceId);
  if (!def) {
    return { steppers: {}, addons: {} };
  }
  const steppers: Record<string, number> = {};
  for (const st of def.steppers) {
    steppers[st.key] = st.defaultValue;
  }
  const addons: Record<string, boolean> = {};
  for (const ad of def.addons) {
    addons[ad.key] = false;
  }
  return {
    sqFt: def.slider ? def.slider.defaultValue : undefined,
    steppers,
    addons,
  };
}

export function createAllDefaultInputs(): Record<ServiceId, CalculatorInputState> {
  return {
    regular: createDefaultCalculatorInput('regular'),
    deep: createDefaultCalculatorInput('deep'),
    declutter: createDefaultCalculatorInput('declutter'),
    moveInOut: createDefaultCalculatorInput('moveInOut'),
    afterConstruction: createDefaultCalculatorInput('afterConstruction'),
    airbnb: createDefaultCalculatorInput('airbnb'),
    commercial: createDefaultCalculatorInput('commercial'),
  };
}

export function calculateServiceEstimate(
  serviceId: ServiceId,
  inputs: CalculatorInputState,
  pricingConfig: PricingConfig = DEFAULT_PRICING_CONFIG
): EstimateResult {
  const def = SERVICE_DEFINITIONS.find((s) => s.id === serviceId);
  const config = pricingConfig[serviceId] ?? DEFAULT_PRICING_CONFIG[serviceId];

  if (!def || !config) {
    throw new Error(`Unknown service ID: ${serviceId}`);
  }

  const breakdown: BreakdownItem[] = [];
  const summaryParts: string[] = [];

  const base = Math.max(0, Number(config.basePrice) || 0);
  breakdown.push({ label: `${def.name} Base`, amount: base });

  let total = base;

  if (def.slider) {
    const rawSqFt = Number(inputs.sqFt ?? def.slider.defaultValue);
    const clampedSqFt = Math.max(def.slider.min, Math.min(def.slider.max, rawSqFt));
    const sqFtLabel =
      clampedSqFt >= def.slider.max
        ? `${clampedSqFt.toLocaleString()}+ sq ft`
        : `${clampedSqFt.toLocaleString()} sq ft`;
    summaryParts.push(sqFtLabel);

    const extraSqFt = Math.max(0, clampedSqFt - def.slider.min);
    const tiers = extraSqFt / def.slider.tierSize;
    const tierPrice = Math.max(0, Number(config.sqFtTierPrice) || 0);
    const sqFtCharge = Math.round(tiers * tierPrice);

    if (sqFtCharge > 0) {
      breakdown.push({
        label: `Area Adjustment (${sqFtLabel})`,
        amount: sqFtCharge,
      });
      total += sqFtCharge;
    }
  }

  for (const st of def.steppers) {
    const count = Math.max(
      st.min,
      Math.min(st.max, Math.round(Number(inputs.steppers?.[st.key] ?? 0)))
    );
    const unitPrice = Math.max(0, Number(config.steppers?.[st.key]) || 0);
    if (count > 0) {
      const subtotal = count * unitPrice;
      summaryParts.push(`${count} ${st.label}`);
      breakdown.push({
        label: `${count} × ${st.label}`,
        amount: subtotal,
      });
      total += subtotal;
    }
  }

  const selectedAddonLabels: string[] = [];
  for (const ad of def.addons) {
    if (inputs.addons?.[ad.key]) {
      const fee = Math.max(0, Number(config.addons?.[ad.key]) || 0);
      selectedAddonLabels.push(ad.label);
      breakdown.push({
        label: `Add-on: ${ad.label}`,
        amount: fee,
      });
      total += fee;
    }
  }

  if (selectedAddonLabels.length > 0) {
    summaryParts.push(`Add-ons: ${selectedAddonLabels.join(', ')}`);
  }

  return {
    serviceId,
    serviceName: def.name,
    total: Math.round(total),
    breakdown,
    summaryText: summaryParts.length > 0 ? summaryParts.join(' · ') : 'Standard package',
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function validateLocationInput(input: {
  name: string;
  lat: string | number;
  lng: string | number;
}): { valid: boolean; error?: string; lat?: number; lng?: number } {
  const name = input.name.trim();
  if (name.length < 2) {
    return { valid: false, error: 'Please enter a valid city or town name.' };
  }
  const lat = Number(input.lat);
  const lng = Number(input.lng);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { valid: false, error: 'Latitude must be between -90 and 90.' };
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { valid: false, error: 'Longitude must be between -180 and 180.' };
  }
  return { valid: true, lat, lng };
}

export function validateCustomerProfile(input: {
  name: string;
  email: string;
  address: string;
}): { valid: boolean; error?: string } {
  if (input.name.trim().length < 2) {
    return { valid: false, error: 'Full name is required.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (input.address.trim().length < 5) {
    return { valid: false, error: 'Please enter your physical street address.' };
  }
  return { valid: true };
}
