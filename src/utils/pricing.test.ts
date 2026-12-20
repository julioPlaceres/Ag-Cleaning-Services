import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SERVICE_DEFINITIONS,
  DEFAULT_PRICING_CONFIG,
  calculateServiceEstimate,
  createDefaultCalculatorInput,
  validateLocationInput,
  validateCustomerProfile,
  formatCurrency,
  type PricingConfig,
} from './pricing';

test('defines all 7 requested cleaning services', () => {
  assert.equal(SERVICE_DEFINITIONS.length, 7);
  const names = SERVICE_DEFINITIONS.map((s) => s.name);
  assert.deepEqual(names, [
    'Regular Cleaning',
    'Deep Cleaning',
    'De-Clutter & Deep Cleaning',
    'Move In/Out Cleaning',
    'After Construction Cleaning',
    'Airbnb',
    'Commercial Cleaning',
  ]);
});

test('calculates Regular Cleaning estimate with sq ft tiers, steppers, and special rooms', () => {
  const result = calculateServiceEstimate('regular', {
    sqFt: 2000, // 2 tiers above 1000 => 2 * 25 = 50
    steppers: { bathrooms: 2, halfBathrooms: 1, bedrooms: 3, kitchens: 1 }, // 44 + 12 + 48 + 28 = 132
    addons: { gymRoom: true, basement: true }, // 25 + 45 = 70
  });
  // Base 110 + 50 + 132 + 70 = 362
  assert.equal(result.total, 362);
  assert.ok(result.summaryText.includes('2,000 sq ft'));
  assert.ok(result.summaryText.includes('Gym Room'));
  assert.ok(result.summaryText.includes('Basement'));
});

test('calculates Move In/Out and After Construction with windows and addons', () => {
  const move = calculateServiceEstimate('moveInOut', {
    sqFt: 1500, // 1 tier => 40
    steppers: { windows: 10 }, // 10 * 8 = 80
    addons: { furnished: true, insideAppliances: true, basement: false }, // 55 + 50 = 105
  });
  // Base 220 + 40 + 80 + 105 = 445
  assert.equal(move.total, 445);

  const post = calculateServiceEstimate('afterConstruction', {
    sqFt: 1000, // 0 tiers => 0
    steppers: { windows: 5 }, // 5 * 12 = 60
    addons: { basement: true }, // 95
  });
  // Base 290 + 0 + 60 + 95 = 445
  assert.equal(post.total, 445);
});

test('calculates Airbnb estimate without sq ft slider', () => {
  const airbnb = calculateServiceEstimate('airbnb', {
    steppers: { bathrooms: 2, laundryLoads: 3, bedrooms: 2 }, // 50 + 54 + 40 = 144
    addons: { pantryOrganizing: true, cabinets: true }, // 40 + 35 = 75
  });
  // Base 95 + 144 + 75 = 314
  assert.equal(airbnb.total, 314);
});

test('calculates Commercial estimate accurately', () => {
  const commercial = calculateServiceEstimate('commercial', {
    sqFt: 3000, // 4 tiers * 35 = 140
    steppers: { desksOffices: 10, bathrooms: 2 }, // 120 + 56 = 176
    addons: { pantry: true, insideAppliances: false }, // 40
  });
  // Base 160 + 140 + 176 + 40 = 516
  assert.equal(commercial.total, 516);
});

test('owner pricingConfig overrides immediately affect calculated totals', () => {
  const customConfig: PricingConfig = structuredClone(DEFAULT_PRICING_CONFIG);
  customConfig.deep.basePrice = 250;
  customConfig.deep.steppers.bathrooms = 50;

  const input = createDefaultCalculatorInput('deep');
  const defaultRes = calculateServiceEstimate('deep', input, DEFAULT_PRICING_CONFIG);
  const customRes = calculateServiceEstimate('deep', input, customConfig);

  // Difference: base +75, bathrooms (2 * +15) = +30 => +105
  assert.equal(customRes.total - defaultRes.total, 105);
});

test('validates locations, customer profiles, and formats currency', () => {
  assert.equal(validateLocationInput({ name: 'Syracuse', lat: 43.0481, lng: -76.1474 }).valid, true);
  assert.equal(validateLocationInput({ name: 'X', lat: 43, lng: -76 }).valid, false);
  assert.equal(validateLocationInput({ name: 'Manlius', lat: 120, lng: -76 }).valid, false);

  assert.equal(
    validateCustomerProfile({
      name: 'Elena Morales',
      email: 'elena@example.com',
      address: '412 James St, Syracuse, NY',
    }).valid,
    true
  );
  assert.equal(
    validateCustomerProfile({ name: 'Elena', email: 'invalid-email', address: '412 James St' }).valid,
    false
  );

  assert.equal(formatCurrency(362), '$362');
});
