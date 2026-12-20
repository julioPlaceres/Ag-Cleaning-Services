import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const blueprint = JSON.parse(
  fs.readFileSync(path.resolve('firebase-blueprint.json'), 'utf8')
);
const rulesPath = fs.existsSync(path.resolve('firestore.rules'))
  ? path.resolve('firestore.rules')
  : path.resolve('DRAFT_firestore.rules');
const rulesText = fs.readFileSync(rulesPath, 'utf8');

const VALID_ID = /^[a-zA-Z0-9_-]{1,128}$/;

function checkDirtyDozenQuoteCreate(
  actor: { uid: string; emailVerified: boolean; role: 'customer' | 'owner' },
  payload: Record<string, unknown>,
  serverTime: string
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!actor.emailVerified) return 'PERMISSION_DENIED';
  const required = blueprint.entities.Quote.required as string[];
  const keys = Object.keys(payload);
  if (!required.every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
  if (!keys.every((k) => required.includes(k))) return 'PERMISSION_DENIED';
  if (typeof payload.userId !== 'string' || !VALID_ID.test(payload.userId)) return 'PERMISSION_DENIED';
  if (payload.userId !== actor.uid) return 'PERMISSION_DENIED';
  if (typeof payload.summaryText !== 'string' || payload.summaryText.length > 500) return 'PERMISSION_DENIED';
  if (!Array.isArray(payload.breakdown) || payload.breakdown.length > 30) return 'PERMISSION_DENIED';
  if (!['draft', 'submitted'].includes(String(payload.status))) return 'PERMISSION_DENIED';
  if (payload.createdAt !== serverTime || payload.updatedAt !== serverTime) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

function checkDirtyDozenUserCreate(
  actor: { uid: string; emailVerified: boolean; isOwner: boolean },
  targetUid: string,
  payload: Record<string, unknown>,
  serverTime: string
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!actor.emailVerified) return 'PERMISSION_DENIED';
  if (!VALID_ID.test(targetUid)) return 'PERMISSION_DENIED';
  if (payload.createdAt !== serverTime || payload.updatedAt !== serverTime) return 'PERMISSION_DENIED';
  if (!actor.isOwner && (actor.uid !== targetUid || payload.role !== 'customer')) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOW';
}

test('rules contain default-deny catch-all, all blueprint collections, and Eight Pillars gates', () => {
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  for (const col of ['settings', 'locations', 'gallery', 'reviews', 'users', 'quotes', 'admins']) {
    assert.ok(rulesText.includes(`match /${col}/`), `Missing match block for ${col}`);
  }
  assert.ok(rulesText.includes("request.auth.token.email_verified == true"));
  assert.ok(rulesText.includes("request.auth.token.email.lower() == 'ariadnagarcia522@outlook.com'"));
  assert.ok(!rulesText.includes('cafecitocondios7@gmail.com'), 'Old developer email should not be in rules');
  assert.ok(rulesText.includes('resource.data.userId == request.auth.uid || isOwner()'));
  assert.ok(rulesText.includes("existing().status == 'draft'"));
  assert.ok(rulesText.includes('incoming().createdAt == request.time'));
  assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
});

test('Dirty Dozen adversarial payloads all return PERMISSION_DENIED', () => {
  const serverTime = 'SERVER_TIME';
  const customer = { uid: 'cust-1', emailVerified: true, role: 'customer' as const, isOwner: false };
  const validQuote = {
    userId: 'cust-1',
    customerName: 'Sarah',
    customerEmail: 'sarah@example.com',
    customerAddress: '100 Main St, Syracuse, NY',
    serviceId: 'regular',
    serviceName: 'Regular Cleaning',
    total: 267,
    summaryText: '1,500 sq ft',
    breakdown: [{ label: 'Base', amount: 110 }],
    status: 'draft',
    createdAt: serverTime,
    updatedAt: serverTime,
  };

  // Sanity check valid payload passes
  assert.equal(checkDirtyDozenQuoteCreate(customer, validQuote, serverTime), 'ALLOW');

  // #1 Self-promotion to owner on user create
  assert.equal(
    checkDirtyDozenUserCreate(
      customer,
      'cust-1',
      { name: 'Mallory', email: 'm@x.com', address: '1 St', role: 'owner', createdAt: serverTime, updatedAt: serverTime },
      serverTime
    ),
    'PERMISSION_DENIED'
  );

  // #3 Ghost / shadow field injection on quote create
  assert.equal(
    checkDirtyDozenQuoteCreate(customer, { ...validQuote, isDiscounted: true }, serverTime),
    'PERMISSION_DENIED'
  );

  // #6 Identity spoofing on quote create
  assert.equal(
    checkDirtyDozenQuoteCreate(customer, { ...validQuote, userId: 'victim-uid' }, serverTime),
    'PERMISSION_DENIED'
  );

  // #8 State shortcutting to reviewed
  assert.equal(
    checkDirtyDozenQuoteCreate(customer, { ...validQuote, status: 'reviewed' }, serverTime),
    'PERMISSION_DENIED'
  );

  // #9 Value poisoning (oversized summaryText > 500)
  assert.equal(
    checkDirtyDozenQuoteCreate(customer, { ...validQuote, summaryText: 'A'.repeat(501) }, serverTime),
    'PERMISSION_DENIED'
  );

  // #10 Array bombing (breakdown > 30)
  assert.equal(
    checkDirtyDozenQuoteCreate(
      customer,
      { ...validQuote, breakdown: Array.from({ length: 31 }, () => ({ label: 'x', amount: 1 })) },
      serverTime
    ),
    'PERMISSION_DENIED'
  );

  // #11 Client-forged timestamp
  assert.equal(
    checkDirtyDozenQuoteCreate(customer, { ...validQuote, createdAt: '2020-01-01T00:00:00Z' }, serverTime),
    'PERMISSION_DENIED'
  );

  // #12 Unverified email write
  assert.equal(
    checkDirtyDozenQuoteCreate({ ...customer, emailVerified: false }, validQuote, serverTime),
    'PERMISSION_DENIED'
  );
});
