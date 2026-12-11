const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { randomUUID, createHash } = require('node:crypto');

// Run the actual route code with isolated Firebase/Stripe boundaries, without credentials.
function load(file, env = {}) {
  const context = vm.createContext({ Buffer, Date, URL, AbortSignal, console, randomUUID, createHash, process: { env },
    notifyAdminSafely: async () => {}, errorAlertReference: (source, stage) => source + ':' + stage,
    adminEmailConfigured: () => false, deliverAdminAlert: async () => ({ status: 'skipped' }),
    FieldValue: { increment: n => ({ increment: n }), serverTimestamp: () => 'timestamp', delete: () => null } });
  const helper = fs.readFileSync('lib/billing-environment.js', 'utf8').replace(/^export /gm, '');
  vm.runInContext(helper, context);
  const trialCredits = fs.readFileSync('lib/subscription-trial-credits.mjs', 'utf8').replace(/^export /gm, '');
  vm.runInContext(trialCredits, context);
  if (file === 'api/stripe-webhook.js' || file === 'lib/stripe-adjustments.js') {
    const adjustments = fs.readFileSync('lib/stripe-adjustments.js', 'utf8').replace(/^import .*;\n/gm, '').replace(/^export /gm, '');
    vm.runInContext(adjustments, context);
    if (file === 'lib/stripe-adjustments.js') return context;
  }
  if (file === 'api/generate-reply.js') {
    const core = fs.readFileSync('lib/ai-core.mjs', 'utf8').replace(/^export /gm, '');
    vm.runInContext(core, context);
  }
  const source = fs.readFileSync(file, 'utf8').replace(/^import .*;\n/gm, '')
    .replace(/^export async function /gm, 'async function ')
    .replace('export const config', 'const config').replace('export default async function', 'async function');
  vm.runInContext(source, context);
  return context;
}
function store(initial = {}) {
  let records = structuredClone(initial), queue = Promise.resolve();
  const col = path => ({ doc: id => ref(path + '/' + id), limit: n => ({ queryPath:path, limit:n }) });
  const snap = path => ({ exists: path in records, data: () => structuredClone(records[path]) });
  function write(path, data, merge = true) {
    const current = merge ? records[path] || {} : {};
    for (const [key, value] of Object.entries(data)) current[key] = value?.increment !== undefined ? (current[key] || 0) + value.increment : value;
    records[path] = current;
  }
  const ref = path => ({ path, collection: name => col(path + '/' + name), get: async () => snap(path),
    set: async (data, options) => write(path, data, options?.merge),
    create: async data => { assert.ok(!(path in records)); write(path, data, false); } });
  return { collection: col, read: path => records[path], paths: () => Object.keys(records),
    collectionGroup: name => ({ name }),
    async runTransaction(fn) {
      const run = queue.then(async () => {
        const writes = [];
        const result = await fn({ get: async r => r.queryPath ? ({empty:!Object.keys(records).some(k=>k.startsWith(r.queryPath+"/")&&!k.slice(r.queryPath.length+1).includes("/"))}) : snap(r.path),
          set: (r, data, options) => writes.push(() => write(r.path, data, options?.merge)),
          update: (r,data) => { assert.ok(r.path in records); writes.push(() => write(r.path,data,true)); },
          delete: r => writes.push(() => { delete records[r.path]; }),
          create: (r, data) => { assert.ok(!(r.path in records)); writes.push(() => write(r.path, data, false)); } });
        for (const operation of writes) operation();
        return result;
      });
      queue = run.catch(() => {});
      return run;
    }
  };
}
const billing = 'users/u/billing_test/current';
const order = { uid: 'u', type: 'credit_pack', packId: 'mini', credits: 10000, amount: 500, currency: 'usd', stripeCheckoutSessionId: 'cs_1' };
const session = { id: 'cs_1', metadata: { orderId: 'o', firebaseUID: 'u', packId: 'mini' }, payment_status: 'paid', payment_intent: 'pi_1', mode: 'payment', currency: 'usd', amount_total: 500 };
test('pack grants atomically to the shared billing balance and only once across events', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/o': order, [billing]: { creditBalance: 7 } });
  await c.fulfillCreditPack({ db, session, uid: 'u', event: { id: 'e1' } });
  await c.fulfillCreditPack({ db, session, uid: 'u', event: { id: 'e2' } });
  assert.equal(db.read(billing).creditBalance, 10007);
  assert.equal(db.read('billingOrders/o').status, 'paid');
  assert.equal(db.read('users/u/creditLedger/stripe_pack_o').credits, 10000);
});
for (const [name, patch, orderPatch] of [
  ['unpaid', { payment_status: 'unpaid' }, {}], ['amount', { amount_total: 1 }, {}],
  ['currency', { currency: 'eur' }, {}], ['session', { id: 'cs_wrong' }, {}],
  ['owner', {}, { uid: 'other' }], ['order currency', {}, { currency: 'eur' }]
]) test(`pack rejects ${name} without granting`, async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/o': { ...order, ...orderPatch } });
  try { await c.fulfillCreditPack({ db, session: { ...session, ...patch }, uid: 'u', event: { id: 'e' } }); }
  catch (e) { assert.match(e.message, /match/); }
  assert.equal(db.read(billing), undefined);
  assert.equal(db.read('users/u/creditLedger/stripe_pack_o'), undefined);
});
for (const interval of ['month', 'quarter', 'year']) test(`${interval} subscription grants once per paid invoice`, async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/o': { uid: 'u', planId: 'lite', interval: interval === 'year' ? 'yearly' : interval === 'quarter' ? 'quarterly' : 'monthly', priceId: 'price_1', currency: 'usd' } });
  const subscription = { id: 'sub_1', metadata: { orderId: 'o', planId: 'lite' }, items: { data: [{ current_period_start: 1769817600, price: { id: 'price_1', recurring: { interval: interval === 'quarter' ? 'month' : interval, interval_count: interval === 'quarter' ? 3 : 1 } } }] } };
  const invoice = { id: 'in_1', status: 'paid', currency: 'usd', billing_reason: 'subscription_cycle', lines: { data: [{ price: { id: 'price_1' } }] } };
  for (let i = 0; i < 2; i++) await c.grantSubscriptionInvoice({ db, invoice, subscription, uid: 'u' });
  assert.equal(db.read(billing).creditBalance, interval === 'year' ? 12000 : interval === 'quarter' ? 11000 : 10000);
  assert.equal(db.read('users/u/creditLedger/stripe_invoice_in_1').credits, interval === 'year' ? 12000 : interval === 'quarter' ? 11000 : 10000);
  if (interval !== 'month') { assert.ok(db.read(billing).nextCreditGrantAt instanceof Date); assert.equal(db.read(billing).annualCreditGrantAmount, interval === 'year' ? 12000 : 11000); }
  await assert.rejects(c.grantSubscriptionInvoice({ db, invoice: { ...invoice, id: 'in_bad', status: 'open' }, subscription, uid: 'u' }), /paid USD/);
  await assert.rejects(c.grantSubscriptionInvoice({ db, invoice: { ...invoice, id: 'in_bad', currency: 'eur' }, subscription, uid: 'u' }), /paid USD/);
  await assert.rejects(c.grantSubscriptionInvoice({ db, invoice: { ...invoice, lines: { data: [] } }, subscription, uid: 'u' }), /supported/);
  assert.equal(db.read(billing).creditBalance, interval === 'year' ? 12000 : interval === 'quarter' ? 11000 : 10000);
});
test('two successful monthly renewals grant once per unique invoice without changing earlier ledger', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/renewal-order': {
    uid: 'renewal-user', planId: 'lite', interval: 'monthly', priceId: 'price_lite_month', currency: 'usd'
  } });
  const subscription = {
    id: 'sub_renewal', metadata: { orderId: 'renewal-order', planId: 'lite' },
    items: { data: [{ current_period_start: 1769817600, price: { id: 'price_lite_month', recurring: { interval: 'month' } } }] }
  };
  const invoice = (id) => ({
    id, status: 'paid', amount_paid: 1000, currency: 'usd',
    billing_reason: 'subscription_cycle', lines: { data: [{ price: { id: 'price_lite_month' } }] }
  });
  await c.grantSubscriptionInvoice({ db, invoice: invoice('in_cycle_1'), subscription, uid: 'renewal-user' });
  await c.grantSubscriptionInvoice({ db, invoice: invoice('in_cycle_2'), subscription, uid: 'renewal-user' });
  await c.grantSubscriptionInvoice({ db, invoice: invoice('in_cycle_2'), subscription, uid: 'renewal-user' });
  assert.equal(db.read('users/renewal-user/billing_test/current').creditBalance, 20000);
  assert.equal(db.read('users/renewal-user/creditLedger/stripe_invoice_in_cycle_1').credits, 10000);
  assert.equal(db.read('users/renewal-user/creditLedger/stripe_invoice_in_cycle_2').credits, 10000);
});

for (const file of ['api/stripe-checkout.js', 'api/stripe-credit-checkout.js']) {
  for (const [env, key, flag] of [['preview', 'sk_live_dummy', undefined], ['production', 'sk_live_dummy', undefined], ['production', 'sk_test_dummy', 'true']]) {
    test(`${file} fails closed for ${env}/${key}/${flag}`, async () => {
      const c = load(file, { VERCEL_ENV: env, STRIPE_SECRET_KEY: key, STRIPE_LIVE_CHECKOUT_ENABLED: flag, FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: '{}' });
      await assert.rejects(c.getServices(), /disabled|Test Mode|not configured/);
    });
  }
}
test('invalid webhook signature stops before any Firestore access', async () => {
  const c = load('api/stripe-webhook.js');
  c.mockServices = { stripe: { webhooks: { constructEvent() { throw Error('bad signature'); } } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'invalid' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, 400);
});
test('calendar grants preserve month-end anchors and metadata UID excludes client_reference_id', () => {
  const c = load('api/stripe-annual-credit-grant.js');
  assert.equal(c.addUtcMonth(new Date('2026-01-31T00:00:00Z'), 31).toISOString(), '2026-02-28T00:00:00.000Z');
  const w = load('api/stripe-webhook.js');
  assert.equal(w.getFirebaseUid({ client_reference_id: 'attacker' }), null);
  assert.equal(w.getFirebaseUid({ metadata: { firebaseUID: 'u' } }), 'u');
});
test('subscription guard scans all pages and blocks unpaid subscriptions', async () => {
  const c = load('api/stripe-checkout.js');
  const calls = [];
  const stripe = { subscriptions: { async list(params) {
    calls.push(params);
    return calls.length === 1 ? { data: [{ id: 'old', status: 'canceled' }], has_more: true } : { data: [{ id: 'blocking', status: 'unpaid' }], has_more: false };
  } } };
  assert.equal((await c.findActiveSubscription(stripe, 'cus_1')).id, 'blocking');
  assert.equal(calls[1].starting_after, 'old');
});
for (const processed of [true, false]) test(`webhook ${processed ? 'processed event is acknowledged' : 'active lease requests retry'}`, async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'stripeWebhookEvents/e1': { processed, processingStatus: 'processing', processingLeaseUntilMs: Date.now() + 300000 } });
  c.mockServices = { db, stripe: { webhooks: { constructEvent: () => ({ livemode: false, id: 'e1', type: 'checkout.session.completed' }) } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'mock' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, processed ? 200 : 500);
  assert.equal(db.read(billing), undefined);
});
test('Checkout reconciliation retrieves current metadata before binding and grants only once', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/o': { ...order, createdAt: 1000 }, [billing]: { creditBalance: 3, pendingSubscriptionCheckout: { orderId: 'o', sessionId: 'cs_1' } } });
  let deliveries = 0;
  const verified = [];
  c.mockServices = { db, auth: { async getUser(uid) { verified.push(uid); return { emailVerified: true }; } }, stripe: {
    webhooks: { constructEvent: () => ({ livemode: false, id: 'fresh_' + (++deliveries), created: 10, type: 'checkout.session.completed', data: { object: { id: 'cs_1', metadata: { firebaseUID: 'stale' } } } }) },
    paymentIntents: { retrieve: async () => ({ livemode: false, latest_charge: { id: 'ch_1', livemode: false, amount: 500, currency: 'usd', payment_intent: 'pi_1' } }) },
    checkout: { sessions: { retrieve: async () => ({ ...session, payment_intent: 'pi_1', livemode: false, created: 9, metadata: { ...session.metadata, purchaseType: 'credit_pack' } }) } }
  } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  for (let i = 0; i < 2; i++) {
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
    await c.handler({ method: 'POST', headers: { 'stripe-signature': 'mock' }, rawBody: Buffer.from('{}') }, res);
    assert.equal(res.code, 200);
  }
  assert.deepEqual(verified, ['u', 'u']);
  assert.equal(db.read(billing).creditBalance, 10003);
  assert.equal(db.read(billing).pendingSubscriptionCheckout, null);
  assert.equal(db.read('billingOrders/o').status, 'paid');
});
test('unlinked billing events retry and release their processing lease without email matching', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store();
  c.mockServices = { db, auth: { getUserByEmail() { throw Error('email lookup must not occur'); } }, stripe: {
    webhooks: { constructEvent: () => ({ livemode: false, id: 'unlinked', type: 'checkout.session.completed', data: { object: { id: 'cs_1' } } }) },
    checkout: { sessions: { retrieve: async () => ({ livemode: false, id: 'cs_1', customer_email: 'someone@example.com', payment_status: 'paid' }) } }
  } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'mock' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, 500);
  assert.equal(db.read('stripeWebhookEvents/unlinked').processingStatus, 'retryable');
  assert.equal(db.read('stripeWebhookEvents/unlinked').processed, false);
  assert.equal(db.read(billing), undefined);
});
for (const [type, metadata, clock, environment, expected] of [
  ['customer.subscription.created', {}, 'clock_1', 'preview', 200],
  ['invoice.paid', {}, 'clock_1', 'preview', 200],
  ['invoice.payment_failed', {}, 'clock_1', 'preview', 200],
  ['invoice.paid', { orderId: 'website-order' }, 'clock_1', 'preview', 500],
  ['customer.subscription.created', {}, 'clock_other', 'preview', 500],
  ['customer.subscription.created', {}, 'clock_1', 'production', 500]
]) test(`standalone Test Clock: ${type}, ${clock}, ${environment}, HTTP ${expected}`, async () => {
  const c = load('api/stripe-webhook.js', { VERCEL_ENV: environment });
  const db = store();
  const livemode = environment === 'production';
  const subscription = { id: 'sub_1', customer: 'cus_1', livemode, test_clock: 'clock_1', metadata };
  const invoice = { id: 'in_1', customer: 'cus_1', livemode, subscription: 'sub_1', status: 'paid' };
  const object = type.startsWith('invoice.') ? invoice : subscription;
  c.mockServices = { db, stripe: {
    webhooks: { constructEvent: () => ({ livemode, id: 'clock_event', type, data: { object } }) },
    subscriptions: { retrieve: async () => subscription },
    invoices: { retrieve: async () => invoice },
    customers: { retrieve: async () => ({ id: 'cus_1', livemode, test_clock: clock }) }
  } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'mock' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, expected);
  assert.equal(db.read('stripeWebhookEvents/clock_event').ignoredReason,
    expected === 200 ? 'standalone_test_clock' : undefined);
  assert.equal(db.paths().some(path => path.startsWith('users/')), false);
});
test('order timestamps retain nanosecond ordering', () => {
  const c = load('api/stripe-webhook.js');
  assert.ok(c.timestampOrderKey({ seconds: 100, nanoseconds: 1 }) < c.timestampOrderKey({ seconds: 100, nanoseconds: 2 }));
});

test('Test and Live namespace every root, balance, customer, ledger and Cron group independently', async () => {
  const native = store({ 'users/u/billing/current': { creditBalance: 123, stripeCustomerId: 'legacy' } });
  for (const [environment, mode] of [['preview', 'test'], ['production', 'live']]) {
    const c = load('api/account-billing.js', { VERCEL_ENV: environment });
    const db = c.billingDb(native);
    await db.collection('users').doc('u').collection(c.billingCollection()).doc('current').set({ creditBalance: mode === 'test' ? 10000 : 5, stripeCustomerId: mode + '_customer' });
    await db.collection('billingOrders').doc('same-order').set({ mode });
    assert.equal(db.collectionGroup('billing').name, 'billing_' + mode);
    assert.equal(db.collection('stripeWebhookEvents').doc('e').path, 'billing_' + mode + '_stripeWebhookEvents/e');
    assert.equal(db.collection('users').doc('u').collection('creditLedger').doc('r').path, 'billing_' + mode + '_users/u/creditLedger/r');
  }
  assert.equal(native.read('billing_test_users/u/billing_test/current').creditBalance, 10000);
  assert.equal(native.read('billing_live_users/u/billing_live/current').creditBalance, 5);
  assert.equal(native.read('users/u/billing/current').creditBalance, 123);
  assert.equal(native.read('users/u/billing/current').stripeCustomerId, 'legacy');
});
test('legacy Live accounts are held for review without migrating or deleting history', async () => {
  const c = load('api/account-billing.js', { VERCEL_ENV: 'production' });
  const native = store({ 'users/u/billing/current': { creditBalance: 123 } });
  await assert.rejects(c.assertLegacyReviewed(c.billingDb(native), 'u'), /Legacy billing review/);
  assert.equal(native.paths().length, 1);
  await native.collection('billing_live_users').doc('u').collection('billing_live').doc('current').set({ legacyReviewComplete: true, creditBalance: 123 });
  await c.assertLegacyReviewed(c.billingDb(native), 'u');
  assert.equal(native.read('users/u/billing/current').creditBalance, 123);
});
for (const [environment, livemode] of [['preview', true], ['production', false]]) test(`${environment} webhook rejects cross-mode signed events before writes`, async () => {
  const c = load('api/stripe-webhook.js', { VERCEL_ENV: environment });
  const db = store();
  c.mockServices = { db, stripe: { webhooks: { constructEvent: () => ({ livemode, id: 'wrong-mode' }) } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = response();
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'valid-mock' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, 400);
  assert.equal(db.paths().length, 0);
});
function response() { return { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } }; }
function adjustmentFixture() {
  const c = load('lib/stripe-adjustments.js');
  const native = store({
    'billing_test_billingOrders/o': { ...order, stripePaymentIntentId: 'pi_1' },
    'billing_test_users/u/billing_test/current': { creditBalance: 3000 },
    'billing_test_users/u/creditLedger/stripe_pack_o': { credits: 10000, stripePaymentIntentId: 'pi_1' }
  });
  const state = { refunded: 0, pending: 0, disputed: false, disputeStatus: 'needs_response' };
  const stripe = {
    charges: { retrieve: async () => ({ id: 'ch_1', livemode: false, payment_intent: 'pi_1', amount: 500, currency: 'usd', disputed: state.disputed }) },
    paymentIntents: { retrieve: async () => ({ id: 'pi_1', livemode: false, metadata: { firebaseUID: 'u', orderId: 'o', purchaseType: 'credit_pack' } }) },
    refunds: { list: async () => ({ data: [
      { livemode: false, amount: state.refunded, status: 'succeeded' },
      { livemode: false, amount: state.pending, status: 'pending' }
    ], has_more: false }) },
    disputes: { retrieve: async () => ({ id: 'dp_1', livemode: false, charge: 'ch_1', status: state.disputeStatus }) }
  };
  const event = (type = 'charge.refunded', id = 'e') => ({ type, id, data: { object: type.startsWith('charge.dispute.') ? { id: 'dp_1', charge: 'ch_1' } : { id: 'ch_1' } } });
  return { c, native, db: c.billingDb(native), state, stripe, event };
}
test('partial refunds reconcile cumulatively, ignore pending amounts and do not debit on replay', async () => {
  const f = adjustmentFixture(); f.state.refunded = 100; f.state.pending = 100;
  await f.c.reconcileAdjustment({ ...f, event: f.event() });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, 1000);
  await f.c.reconcileAdjustment({ ...f, event: f.event('charge.refunded', 'another-delivery') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, 1000);
  f.state.refunded = 500;
  await f.c.reconcileAdjustment({ ...f, event: f.event() });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
  assert.equal(f.native.paths().filter(p => p.includes('/creditLedger/stripe_adjustment_')).length, 2);
});
test('dispute hold, won restore and refunds share one cap without duplicate revocation', async () => {
  const f = adjustmentFixture(); f.state.disputed = true;
  await f.c.reconcileAdjustment({ ...f, event: f.event('charge.dispute.created') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
  f.state.refunded = 100;
  await f.c.reconcileAdjustment({ ...f, event: f.event() });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
  f.state.disputeStatus = 'won';
  await f.c.reconcileAdjustment({ ...f, event: f.event('charge.dispute.closed') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, 1000);
  await f.c.reconcileAdjustment({ ...f, event: f.event('charge.dispute.closed') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, 1000);
});
test('lost dispute stays revoked and unrelated legacy payment is queued without touching balances', async () => {
  const f = adjustmentFixture(); f.state.disputed = true; f.state.disputeStatus = 'lost';
  await f.c.reconcileAdjustment({ ...f, event: f.event('charge.dispute.closed') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
  f.stripe.paymentIntents.retrieve = async () => ({ id: 'pi_legacy', livemode: false, metadata: {} });
  await f.c.reconcileAdjustment({ ...f, event: f.event() });
  assert.equal(f.native.read('billing_test_stripeChargeAdjustments/ch_1').manualReview, true);
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
});
test('refund arriving before fulfillment is retried; late Checkout cannot grant refunded Credits', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({ 'billingOrders/o': order });
  const charge = { id: 'ch_1', amount: 500, currency: 'usd', payment_intent: 'pi_1', amount_refunded: 500 };
  await c.fulfillCreditPack({ db, session, uid: 'u', event: { id: 'late-checkout' }, charge });
  assert.equal(db.read(billing).creditBalance, 0);
  assert.equal(db.read('users/u/creditLedger/stripe_pack_initial_hold_o').credits, -10000);
});
test('AI debit, exact single refund, cache, insufficient balance and debt remain consistent', async () => {
  const c = load('api/generate-reply.js');
  const db = store({ [billing]: { creditBalance: 2 } });
  const first = await c.reserveCredits(db, 'u', 'r1', 'h1');
  assert.equal(db.read(billing).creditBalance, 1);
  assert.equal((await c.reserveCredits(db, 'u', 'r1', 'h1')).status, 409);
  assert.equal(await c.refundCredits(db, 'u', 'r1', 'error', 'stale'), false);
  assert.equal(await c.refundCredits(db, 'u', 'r1', 'error', first.leaseToken), true);
  assert.equal(await c.refundCredits(db, 'u', 'r1', 'error', first.leaseToken), false);
  const second = await c.reserveCredits(db, 'u', 'r2', 'h2');
  await c.completeCredits(db, 'u', 'r2', 'h2', 'reply', second.leaseToken);
  assert.equal((await c.reserveCredits(db, 'u', 'r2', 'h2')).cachedReply, 'reply');
  assert.equal(db.read(billing).creditBalance, 1);
  await db.collection('users').doc('u').collection('billing_test').doc('current').set({ creditBalance: -10 });
  assert.equal((await c.reserveCredits(db, 'u', 'r3', 'h3')).status, 402);
  assert.equal(db.read(billing).creditBalance, -10);
});
test('new subscriptions default closed while existing billing management remains available', async () => {
  const c = load('api/stripe-checkout.js'); const res = response();
  await c.handler({ method: 'POST', headers: {} }, res);
  assert.equal(res.code, 503);
  assert.match(res.body.error, /One-time Credits/);
});

test('portal opens the verified customer cancellation portal and refuses another user customer', async () => {
  for (const owner of ['u', 'other']) {
    const c = load('api/stripe-portal.js', { STRIPE_SECRET_KEY: 'sk_test_dummy', SITE_URL: 'https://kenji-smart-tools.vercel.app', FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: '{"project_id":"p"}' });
    const native = store({ 'billing_test_users/u/billing_test/current': { stripeCustomerId: 'cus_1' } });
    let calls = 0;
    c.getApps = () => [{}]; c.getFirestore = () => native;
    c.getAuth = () => ({ verifyIdToken: async () => ({ uid: 'u', email_verified: true }) });
    c.Stripe = function () { return {
      customers: { retrieve: async () => ({ id: 'cus_1', livemode: false, metadata: { firebaseUID: owner } }) },
      billingPortal: { sessions: { create: async params => { calls++; assert.equal(params.customer, 'cus_1'); assert.equal(params.return_url, 'https://kenji-smart-tools.vercel.app/workspace/billing.html'); return { url: 'https://billing.stripe.com/p/session' }; } } }
    }; };
    const res = response();
    await c.handler({ method: 'POST', headers: { authorization: 'Bearer token' } }, res);
    assert.equal(res.code, owner === 'u' ? 200 : 503);
    assert.equal(calls, owner === 'u' ? 1 : 0);
  }
});
test('older refund snapshots cannot overwrite newer reconciliations', async () => {
  const f = adjustmentFixture();
  let release, entered;
  const waiting = new Promise(resolve => { release = resolve; });
  const started = new Promise(resolve => { entered = resolve; });
  let chargeReads = 0;
  const retrieve = f.stripe.charges.retrieve;
  f.stripe.charges.retrieve = async () => { if (++chargeReads === 1) { entered(); await waiting; } return retrieve(); };
  const older = f.c.reconcileAdjustment({ ...f, event: f.event() });
  await started;
  f.state.refunded = 500;
  await f.c.reconcileAdjustment({ ...f, event: f.event() });
  f.state.refunded = 0; // simulate an older API snapshot reaching the transaction late
  release(); await older;
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
});
for (const [environment, key] of [['preview', 'sk_live_dummy'], ['production', 'sk_test_dummy']]) test(`annual Cron ${environment} rejects a cross-mode key`, async () => {
  const c = load('api/stripe-annual-credit-grant.js', { VERCEL_ENV: environment, STRIPE_SECRET_KEY: key });
  await assert.rejects(c.getServices(), /Test Mode|not configured/);
});
test('actionable fraud warning holds Credits and clears without duplicate deductions', async () => {
  const f = adjustmentFixture(); let actionable = true;
  f.stripe.radar = { earlyFraudWarnings: { retrieve: async () => ({ livemode: false, charge: 'ch_1', actionable }) } };
  const event = type => ({ id: 'warning-event', type, data: { object: { id: 'issfr_1', charge: 'ch_1' } } });
  await f.c.reconcileAdjustment({ ...f, event: event('radar.early_fraud_warning.created') });
  await f.c.reconcileAdjustment({ ...f, event: event('radar.early_fraud_warning.created') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, -7000);
  actionable = false;
  await f.c.reconcileAdjustment({ ...f, event: event('radar.early_fraud_warning.updated') });
  assert.equal(f.native.read('billing_test_users/u/billing_test/current').creditBalance, 3000);
});

// Link and execute the actual ESM maintenance scripts with synthetic SDK boundaries.
// No credentials, network requests or real database writes are used.
async function runMaintenance(script, native, manifest, apply = true) {
  const path = require('node:path');
  const crypto = require('node:crypto');
  const context = vm.createContext({ console: { log() {} }, process: { env: {
    VERCEL_ENV: 'production', STRIPE_SECRET_KEY: 'sk_live_dummy', FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: '{"project_id":"p"}'
  }, argv: ['node', script, 'reviewed.json', ...(apply ? ['--apply'] : [])] } });
  const modules = new Map();
  const stripe = { customers: { retrieve: async () => ({ id: 'cus_live', livemode: true, metadata: { firebaseUID: 'u' } }) },
    charges: { retrieve: async () => ({ id: 'ch_live', livemode: true, customer: 'cus_live' }) } };
  const dependencies = {
    'node:fs': { default: { readFileSync: () => JSON.stringify(manifest) } },
    'node:crypto': { createHash: crypto.createHash },
    stripe: { default: function Stripe() { return stripe; } },
    'firebase-admin/app': { cert: x => x, getApps: () => [{}], initializeApp: () => ({}) },
    'firebase-admin/firestore': { getFirestore: () => native, FieldValue: { serverTimestamp: () => 'timestamp' } }
  };
  async function getModule(specifier, parent) {
    const id = dependencies[specifier] ? specifier : path.resolve(path.dirname(parent), specifier);
    if (modules.has(id)) return modules.get(id);
    let module;
    if (dependencies[id]) {
      const values = dependencies[id];
      module = new vm.SyntheticModule(Object.keys(values), function () { for (const [name, value] of Object.entries(values)) this.setExport(name, value); }, { context, identifier: id });
    } else module = new vm.SourceTextModule(fs.readFileSync(id, 'utf8'), { context, identifier: id });
    modules.set(id, module);
    await module.link((specifier, referencing) => getModule(specifier, referencing.identifier));
    return module;
  }
  const module = await getModule('./' + script, path.resolve('entry.mjs'));
  await module.evaluate();
}
test('reviewed Live import is dry-run by default, additive and idempotent; leaves history untouched', async () => {
  const native = store({ 'users/u/billing/current': { creditBalance: 9999 }, 'billing_live_users/u/billing_live/current': { creditBalance: 5 } });
  const originalCollection = native.collection;
  native.collection = name => {
    const result = originalCollection(name);
    if (name !== 'users') return result;
    return { doc: uid => ({ collection: sub => ({ doc: id => ({ ...originalCollection('users').doc(uid).collection(sub).doc(id), legacy: true }) }) }) };
  };
  const originalTransaction = native.runTransaction;
  native.runTransaction = callback => originalTransaction(tx => callback({ ...tx, get: async ref => {
    const snap = await tx.get(ref);
    if (ref.legacy) snap.updateTime = { seconds: 100, nanoseconds: 1 };
    return snap;
  } }));
  const entry = [{ uid: 'u', reviewedCreditBalance: 100, reviewReference: 'review-1', legacyUpdateTime: '100:1' }];
  await runMaintenance('scripts/import-reviewed-live-billing.mjs', native, entry, false);
  assert.equal(native.read('billing_live_users/u/billing_live/current').creditBalance, 5);
  await runMaintenance('scripts/import-reviewed-live-billing.mjs', native, entry);
  await runMaintenance('scripts/import-reviewed-live-billing.mjs', native, entry);
  assert.equal(native.read('billing_live_users/u/billing_live/current').creditBalance, 105);
  assert.equal(native.read('users/u/billing/current').creditBalance, 9999);
});
test('reviewed legacy refund case applies exactly once and rejects changed reuse of its ID', async () => {
  const native = store({ 'billing_live_users/u/billing_live/current': { creditBalance: 5, legacyReviewComplete: true } });
  const entry = { uid: 'u', creditsDelta: -10, caseId: 'refund-case-1', reviewReference: 'refund-check', chargeId: 'ch_live' };
  await runMaintenance('scripts/apply-reviewed-credit-adjustment.mjs', native, entry);
  await runMaintenance('scripts/apply-reviewed-credit-adjustment.mjs', native, entry);
  assert.equal(native.read('billing_live_users/u/billing_live/current').creditBalance, -5);
  await assert.rejects(runMaintenance('scripts/apply-reviewed-credit-adjustment.mjs', native, { ...entry, creditsDelta: -20 }), /different adjustment/);
});
test('cancellation webhook updates current subscription state without altering Credits', async () => {
  const c = load('api/stripe-webhook.js');
  const subscription = { id: 'sub_1', livemode: false, created: 100, status: 'canceled', metadata: { firebaseUID: 'u' }, items: { data: [] } };
  const db = store({ [billing]: { creditBalance: 77, stripeSubscriptionId: 'sub_1', status: 'active', active: true } });
  c.mockServices = { db, auth: { getUser: async () => ({ emailVerified: true }) }, stripe: {
    webhooks: { constructEvent: () => ({ id: 'cancel', livemode: false, type: 'customer.subscription.deleted', data: { object: subscription } }) },
    subscriptions: { retrieve: async () => subscription }
  } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = response();
  await c.handler({ method: 'POST', headers: { 'stripe-signature': 'mock' }, rawBody: Buffer.from('{}') }, res);
  assert.equal(res.code, 200);
  assert.equal(db.read(billing).active, false);
  assert.equal(db.read(billing).status, 'canceled');
  assert.equal(db.read(billing).creditBalance, 77);
});
test('annual Cron skips foreign roots and refuses cross-mode subscriptions without granting', async () => {
  const c = load('api/stripe-annual-credit-grant.js', { CRON_SECRET: 'cron-test' });
  const native = store();
  let pages = 0;
  const start = new Date(Date.now() - 50 * 86400000), due = new Date(Date.now() - 86400000), end = new Date(Date.now() + 200 * 86400000);
  const data = { active: true, nextCreditGrantAt: due, currentPeriodEnd: end, currentPeriodStart: start, annualCreditGrantPeriodStart: start, stripeSubscriptionId: 'sub_test', annualCreditGrantSubscriptionId: 'sub_test', planId: 'lite' };
  const goodRef = { path: 'billing_test_users/u/billing_test/current', parent: { parent: { id: 'u' } } };
  const docs = [ { ref: { path: 'billing_live_users/u/billing_test/current' }, data: () => data }, { ref: goodRef, data: () => data } ];
  native.collectionGroup = name => {
    assert.equal(name, 'billing_test');
    const query = { where: () => query, limit: () => query, startAfter: () => query,
      get: async () => ++pages === 1 ? { empty: false, size: 2, docs } : { empty: true, docs: [] } };
    return query;
  };
  c.mockServices = { db: c.billingDb(native), stripe: { subscriptions: { retrieve: async () => ({ livemode: true }) } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const res = response();
  await c.handler({ method: 'GET', headers: { authorization: 'Bearer cron-test' } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.granted, 0);
  assert.equal(res.body.skipped, 1);
  assert.equal(res.body.failed, 1);
  assert.equal(native.paths().length, 0);
});

test('annual Credits Cron grants two overdue months once, then stops before next month', async () => {
  const c = load('api/stripe-annual-credit-grant.js', { CRON_SECRET: 'cron-test' });
  // Freeze this isolated VM between the October and November grant dates.
  // Native Date's prototype is preserved for Firestore Date instanceof checks.
  const fixedNow = Date.UTC(2026, 10, 15, 12);
  c.Date = new Proxy(Date, {
    construct(target, args) { return Reflect.construct(target, args.length ? args : [fixedNow]); },
    get(target, key, receiver) { return key === 'now' ? () => fixedNow : Reflect.get(target, key, receiver); }
  });
  const start = new Date(Date.UTC(2026, 0, 31));
  const firstDue = new Date(Date.UTC(2026, 8, 30));
  const end = new Date(Date.UTC(2027, 0, 31));
  const path = 'billing_test_users/annual-user/billing_test/current';
  const native = store({ [path]: {
    active: true, status: 'active', interval: 'year', planId: 'lite', creditBalance: 10000,
    stripeSubscriptionId: 'sub_annual', annualCreditGrantSubscriptionId: 'sub_annual',
    annualCreditGrantPlanId: 'lite', annualCreditGrantAnchorDay: 31,
    currentPeriodStart: start, currentPeriodEnd: end, annualCreditGrantPeriodStart: start,
    nextCreditGrantAt: firstDue
  } });
  const ref = { path, parent: { parent: { id: 'annual-user' } } };
  let pageNumber = 0;
  native.collectionGroup = name => {
    assert.equal(name, 'billing_test');
    const query = { where: () => query, limit: () => query, startAfter: () => query,
      get: async () => ++pageNumber === 1
        ? { empty: false, size: 1, docs: [{ ref, data: () => native.read(path) }] }
        : { empty: true, size: 0, docs: [] } };
    return query;
  };
  let status = 'active';
  let periodStart = start.getTime() / 1000;
  c.mockServices = { db: c.billingDb(native), stripe: { subscriptions: {
    retrieve: async () => ({ livemode: false, status, cancel_at_period_end: false,
      items: { data: [{ current_period_start: periodStart, price: { recurring: { interval: 'year', interval_count: 1 } } }] } })
  } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const run = async () => {
    pageNumber = 0;
    const res = response();
    await c.handler({ method: 'GET', headers: { authorization: 'Bearer cron-test' } }, res);
    assert.equal(res.code, 200);
    return res.body;
  };
  assert.equal((await run()).granted, 1);
  assert.equal(native.read(path).creditBalance, 20000);
  assert.equal(native.read(path).nextCreditGrantAt.toISOString(), '2026-10-31T00:00:00.000Z');
  assert.equal((await run()).granted, 1);
  assert.equal(native.read(path).creditBalance, 30000);
  assert.equal(native.read(path).nextCreditGrantAt.toISOString(), '2026-11-30T00:00:00.000Z');
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 30000);
  assert.equal(native.read('billing_test_users/annual-user/creditLedger/annual_sub_annual_2026-09').credits, 10000);
  assert.equal(native.read('billing_test_users/annual-user/creditLedger/annual_sub_annual_2026-10').credits, 10000);
  // The same due month cannot grant after the Stripe subscription is canceled.
  native.read(path).nextCreditGrantAt = new Date(Date.UTC(2026, 10, 1));
  status = 'canceled';
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 30000);
  // A renewed Stripe period cannot consume the previous year's stale grant schedule.
  status = 'active';
  periodStart = Date.UTC(2027, 0, 31) / 1000;
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 30000);
});

test('annual bonus Credits Cron grants 12000 per month without duplicates', async () => {
  const c = load('api/stripe-annual-credit-grant.js', { CRON_SECRET: 'cron-test' });
  // Freeze this isolated VM between the October and November grant dates.
  // Native Date's prototype is preserved for Firestore Date instanceof checks.
  const fixedNow = Date.UTC(2026, 10, 15, 12);
  c.Date = new Proxy(Date, {
    construct(target, args) { return Reflect.construct(target, args.length ? args : [fixedNow]); },
    get(target, key, receiver) { return key === 'now' ? () => fixedNow : Reflect.get(target, key, receiver); }
  });
  const start = new Date(Date.UTC(2026, 0, 31));
  const firstDue = new Date(Date.UTC(2026, 8, 30));
  const end = new Date(Date.UTC(2027, 0, 31));
  const path = 'billing_test_users/annual-user/billing_test/current';
  const native = store({ [path]: {
    active: true, status: 'active', interval: 'year', planId: 'lite', creditBalance: 12000,
    stripeSubscriptionId: 'sub_annual', annualCreditGrantSubscriptionId: 'sub_annual',
    annualCreditGrantPlanId: 'lite', annualCreditGrantAmount: 12000, annualCreditGrantAnchorDay: 31,
    currentPeriodStart: start, currentPeriodEnd: end, annualCreditGrantPeriodStart: start,
    nextCreditGrantAt: firstDue
  } });
  const ref = { path, parent: { parent: { id: 'annual-user' } } };
  let pageNumber = 0;
  native.collectionGroup = name => {
    assert.equal(name, 'billing_test');
    const query = { where: () => query, limit: () => query, startAfter: () => query,
      get: async () => ++pageNumber === 1
        ? { empty: false, size: 1, docs: [{ ref, data: () => native.read(path) }] }
        : { empty: true, size: 0, docs: [] } };
    return query;
  };
  let status = 'active';
  let periodStart = start.getTime() / 1000;
  c.mockServices = { db: c.billingDb(native), stripe: { subscriptions: {
    retrieve: async () => ({ livemode: false, status, cancel_at_period_end: false,
      items: { data: [{ current_period_start: periodStart, price: { recurring: { interval: 'year', interval_count: 1 } } }] } })
  } } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  const run = async () => {
    pageNumber = 0;
    const res = response();
    await c.handler({ method: 'GET', headers: { authorization: 'Bearer cron-test' } }, res);
    assert.equal(res.code, 200);
    return res.body;
  };
  assert.equal((await run()).granted, 1);
  assert.equal(native.read(path).creditBalance, 24000);
  assert.equal(native.read(path).nextCreditGrantAt.toISOString(), '2026-10-31T00:00:00.000Z');
  assert.equal((await run()).granted, 1);
  assert.equal(native.read(path).creditBalance, 36000);
  assert.equal(native.read(path).nextCreditGrantAt.toISOString(), '2026-11-30T00:00:00.000Z');
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 36000);
  assert.equal(native.read('billing_test_users/annual-user/creditLedger/annual_sub_annual_2026-09').credits, 12000);
  assert.equal(native.read('billing_test_users/annual-user/creditLedger/annual_sub_annual_2026-10').credits, 12000);
  // The same due month cannot grant after the Stripe subscription is canceled.
  native.read(path).nextCreditGrantAt = new Date(Date.UTC(2026, 10, 1));
  status = 'canceled';
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 36000);
  // A renewed Stripe period cannot consume the previous year's stale grant schedule.
  status = 'active';
  periodStart = Date.UTC(2027, 0, 31) / 1000;
  assert.equal((await run()).granted, 0);
  assert.equal(native.read(path).creditBalance, 36000);
});

test('billing UI previews four membership plans and keeps four Credits packs purchasable', () => {
  const html = fs.readFileSync('workspace/billing.html', 'utf8');
  const cards = html.split('<article').slice(1).map(piece =>
    '<article' + piece.split('</article>')[0] + '</article>');
  for (const label of ['Lite', 'Pro', 'Pro+', 'Ultra']) {
    const card = cards.find(piece => piece.includes('>' + label + '</div>') && piece.includes('class="btn checkout-btn"'));
    assert.ok(card, 'subscription plan ' + label + ' missing');
    assert.match(card, /class="btn checkout-btn"/);
    assert.match(card, />Coming soon<\/button>/);
  }
  for (const pack of ['mini', 'basic', 'pro', 'business']) {
    assert.match(html, new RegExp('<button[^>]*class="btn credit-pack-btn"[^>]*data-pack="' + pack + '"'));
  }
  assert.match(html, /\/api\/stripe-credit-checkout/);
  assert.doesNotMatch(html, /\/api\/stripe-checkout/);
  for (const plan of ['lite', 'pro', 'pro_plus', 'ultra']) {
    assert.match(html, new RegExp('class="btn checkout-btn"[^>]*data-plan="' + plan + '"'));
  }
});

test('scoped Stripe keys preserve the billing mode and live checkout gate', () => {
  const check = (environment, key, gate) => {
    const c = load('api/stripe-credit-checkout.js', {
      VERCEL_ENV: environment, STRIPE_LIVE_CHECKOUT_ENABLED: gate
    });
    try { c.assertStripeKey(key, true); return "ok"; }
    catch (error) { return error.message; }
  };
  assert.equal(check('production', 'rk_live_restricted_fixture', 'true'), 'ok');
  assert.equal(check('production', 'sk_live_secret_fixture', 'true'), 'ok');
  assert.match(check('production', 'rk_live_restricted_fixture', 'false'), /disabled/);
  assert.match(check('production', 'rk_test_fixture', 'true'), /not configured/);
  assert.match(check('production', 'sk_test_fixture', 'true'), /not configured/);
  assert.equal(check('preview', 'rk_test_restricted_fixture'), 'ok');
  assert.match(check('preview', 'rk_live_fixture'), /Test Mode/);
  assert.match(check('preview', 'sk_live_fixture'), /Test Mode/);
});

test('subscription and live payment gates remain explicit before deployment', () => {
  const subscription = fs.readFileSync('api/stripe-checkout.js', 'utf8');
  const credit = fs.readFileSync('api/stripe-credit-checkout.js', 'utf8');
  const environment = fs.readFileSync('lib/billing-environment.js', 'utf8');
  assert.match(subscription, /STRIPE_SUBSCRIPTIONS_ENABLED/);
  assert.match(subscription, /STRIPE_PRICE_LITE_MONTHLY/);
  assert.match(subscription, /STRIPE_PRICE_ULTRA_YEARLY/);
  assert.match(subscription, /assertStripeKey\(stripeKey, true\)/);
  assert.match(credit, /assertStripeKey\(stripeKey, true\)/);
  assert.match(environment, /STRIPE_LIVE_CHECKOUT_ENABLED/);
});

test('subscription trial is opt-in, defaults to three days and supports seven days', () => {
  const checkout = fs.readFileSync('api/stripe-checkout.js', 'utf8');
  assert.match(checkout, /STRIPE_SUBSCRIPTION_TRIAL_ENABLED === "true"/);
  assert.match(checkout, /trial_period_days: 3/);
  assert.match(checkout, /payment_method_collection: "always"/);
  assert.match(checkout, /missing_payment_method: "cancel"/);
  assert.match(checkout, /subscription_data: subscriptionData/);
});

test('zero-dollar trial invoice never grants Credits before first charge', async () => {
  const c = load('api/stripe-webhook.js');
  const db = store({
    'billingOrders/o': { uid: 'u', planId: 'lite', interval: 'monthly', priceId: 'price_1', currency: 'usd' }
  });
  const subscription = {
    id: 'sub_trial', status: 'trialing',
    metadata: { orderId: 'o', planId: 'lite' },
    items: { data: [{ price: { id: 'price_1', recurring: { interval: 'month' } } }] }
  };
  const invoice = {
    id: 'in_trial', status: 'paid', amount_paid: 0, currency: 'usd',
    billing_reason: 'subscription_create',
    lines: { data: [{ price: { id: 'price_1' } }] }
  };
  await c.grantSubscriptionInvoice({ db, invoice, subscription, uid: 'u' });
  assert.equal(db.read(billing), undefined);
  assert.equal(db.read('users/u/creditLedger/stripe_invoice_in_trial'), undefined);
  // Replay a delayed $0 trial invoice after Stripe already marks the subscription active.
  await c.grantSubscriptionInvoice({
    db, invoice: { ...invoice, id: 'in_delayed_trial' },
    subscription: { ...subscription, status: 'active' }, uid: 'u'
  });
  assert.equal(db.read(billing), undefined);
  assert.equal(db.read('users/u/creditLedger/stripe_invoice_in_delayed_trial'), undefined);
  const paidSubscription = { ...subscription, status: 'active' };
  await c.grantSubscriptionInvoice({
    db,
    invoice: { ...invoice, id: 'in_first_paid', amount_paid: 1000, billing_reason: 'subscription_cycle' },
    subscription: paidSubscription, uid: 'u'
  });
  assert.equal(db.read(billing).creditBalance, 10000);
  assert.equal(db.read('users/u/creditLedger/stripe_invoice_in_first_paid').credits, 10000);
});

test('trial eligibility denies repeat trials across paginated canceled subscriptions', async () => {
  const checkout = load('api/stripe-checkout.js');
  const requests = [];
  const stripe = { subscriptions: { list: async params => {
    requests.push(params);
    if (!params.starting_after) return {
      data: [{ id: 'sub_old', trial_start: null, trial_end: null }], has_more: true
    };
    return {
      data: [{ id: 'sub_trial', trial_start: 1700000000, trial_end: 1700259200 }],
      has_more: false
    };
  } } };
  assert.equal(await checkout.customerHasUsedTrial(stripe, 'cus_one'), true);
  assert.equal(requests.length, 2);
  assert.equal(requests[1].starting_after, 'sub_old');
  assert.equal(await checkout.customerHasUsedTrial({
    subscriptions: { list: async () => ({ data: [{ id: 'sub_untested' }], has_more: false }) }
  }, 'cus_new'), false);
  const checkoutSource = fs.readFileSync('api/stripe-checkout.js', 'utf8');
  assert.match(checkoutSource, /!\(await customerHasUsedTrial\(stripe, freshCustomerId\)\)/);
});

test('read-only release preflight validates Preview and fails closed on missing Live gates', () => {
  const { spawnSync } = require('node:child_process');
  const priceNames = [
    'STRIPE_PRICE_LITE_MONTHLY', 'STRIPE_PRICE_LITE_YEARLY',
    'STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_PRO_YEARLY',
    'STRIPE_PRICE_PRO_PLUS_MONTHLY', 'STRIPE_PRICE_PRO_PLUS_YEARLY',
    'STRIPE_PRICE_ULTRA_MONTHLY', 'STRIPE_PRICE_ULTRA_YEARLY'
  ];
  const env = {
    VERCEL_ENV: 'preview', STRIPE_SECRET_KEY: 'sk_test_private_fixture',
    STRIPE_WEBHOOK_SECRET: 'whsec_private_fixture',
    FIREBASE_PROJECT_ID: 'project_fixture',
    FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
      type: 'service_account', project_id: 'project_fixture',
      client_email: 'unit-test@example.invalid', private_key: 'private_fixture'
    }),
    SITE_URL: 'https://example.invalid/', GROQ_API_KEY: 'groq_private_fixture',
    CRON_SECRET: 'cron_private_fixture', STRIPE_SUBSCRIPTIONS_ENABLED: 'true'
  };
  priceNames.forEach((name, index) => { env[name] = 'price_fixture' + index; });
  const run = vars => spawnSync(process.execPath, ['scripts/check-billing-config.mjs'], {
    env: vars, encoding: 'utf8'
  });
  const preview = run(env);
  assert.equal(preview.status, 0, preview.stderr + preview.stdout);
  assert.match(preview.stdout, /All eight subscription Price IDs present/);
  assert.doesNotMatch(preview.stdout, /private_fixture/);
  const liveBlocked = run({ ...env, VERCEL_ENV: 'production' });
  assert.equal(liveBlocked.status, 1);
  assert.match(liveBlocked.stdout, /Live Checkout explicitly enabled/);
  const liveReady = run({
    ...env, VERCEL_ENV: 'production',
    STRIPE_SECRET_KEY: 'sk_live_private_fixture', STRIPE_LIVE_CHECKOUT_ENABLED: 'true'
  });
  assert.equal(liveReady.status, 0, liveReady.stderr + liveReady.stdout);
  const duplicatePrice = run({ ...env, STRIPE_PRICE_PRO_YEARLY: env.STRIPE_PRICE_LITE_YEARLY });
  assert.equal(duplicatePrice.status, 1);
  assert.match(duplicatePrice.stdout, /Subscription Price IDs are distinct/);
});

test('published billing prices and Credits match server checkout and webhook grants', () => {
  const html = fs.readFileSync('workspace/billing.html', 'utf8');
  const subscriptions = load('api/stripe-checkout.js');
  const packCheckout = load('api/stripe-credit-checkout.js');
  const webhook = load('api/stripe-webhook.js');
  const cards = html.split('<article').slice(1).map(piece =>
    '<article' + piece.split('</article>')[0] + '</article>');
  // Published subscription prices and Credits must match server-side entitlements.
  const planAmounts = {
    lite: { label: 'Lite', monthly: 1000, yearly: 10000, currentCredits: 10000 },
    pro: { label: 'Pro', monthly: 2000, yearly: 20000, currentCredits: 30000 },
    pro_plus: { label: 'Pro+', monthly: 6000, yearly: 60000, currentCredits: 100000 },
    ultra: { label: 'Ultra', monthly: 20000, yearly: 200000, currentCredits: 400000 }
  };
  const checkoutPlans = vm.runInContext('PLAN_PRICE_AMOUNTS', subscriptions);
  const webhookPlans = vm.runInContext('PLAN_CREDITS', webhook);
  for (const [id, expected] of Object.entries(planAmounts)) {
    const card = cards.find(piece => piece.includes('>' + expected.label + '</div>') && piece.includes('class="btn checkout-btn"'));
    assert.ok(card, 'subscription plan ' + id + ' missing');
    assert.ok(card.includes('data-plan="' + id + '"'));
    assert.ok(card.includes('data-month="' + expected.monthly / 100 + '"'));
    assert.ok(card.includes('data-year="' + expected.yearly / 100 + '"'));
    assert.ok(card.includes(expected.currentCredits.toLocaleString('en-US') + ' Credits'));
    assert.equal(checkoutPlans[id].monthly, expected.monthly);
    assert.equal(checkoutPlans[id].yearly, expected.yearly);
    assert.equal(webhookPlans[id], expected.currentCredits);
  }
  const packs = {
    mini: { amount: 500, credits: 10000 },
    basic: { amount: 2000, credits: 50000 },
    pro: { amount: 3500, credits: 100000 },
    business: { amount: 15000, credits: 500000 }
  };
  const checkoutPacks = vm.runInContext('PACKS', packCheckout);
  const webhookPacks = vm.runInContext('CREDIT_PACKS', webhook);
  for (const [id, expected] of Object.entries(packs)) {
    const card = cards.find(piece => piece.includes('data-pack="' + id + '"'));
    assert.ok(card, 'pack ' + id + ' missing');
    assert.ok(card.includes('$' + expected.amount / 100));
    assert.ok(card.includes(expected.credits.toLocaleString('en-US') + ' Credits'));
    assert.equal(checkoutPacks[id].amount, expected.amount);
    assert.equal(checkoutPacks[id].credits, expected.credits);
    assert.equal(webhookPacks[id].amount, expected.amount);
    assert.equal(webhookPacks[id].credits, expected.credits);
  }
});

test('Stripe customer linking never adopts an unowned email match or unowned stored pointer', async () => {
  const checkout = load('api/stripe-checkout.js');
  const user = { uid: 'user_1', email: 'buyer@example.invalid' };
  const writes = [];
  const billingRef = { set: async value => { writes.push(value); } };
  const unowned = { id: 'cus_legacy', email: user.email, metadata: {} };
  const stripe = {
    customers: {
      retrieve: async () => unowned,
      list: async () => ({ data: [unowned], has_more: false }),
      create: async () => { throw Error('must not create on unowned email match'); },
      update: async () => { throw Error('must not claim unowned customer'); }
    }
  };
  await assert.rejects(checkout.ensureStripeCustomer({
    stripe, billingRef, billingData: {}, user
  }), /manual billing ownership review/);
  await assert.rejects(checkout.ensureStripeCustomer({
    stripe, billingRef, billingData: { stripeCustomerId: 'cus_legacy' }, user
  }), /manual billing review/);
  assert.equal(writes.length, 0);
});

test('Stripe customer linking permits only exact Firebase UID and creates verified new ownership', async () => {
  const checkout = load('api/stripe-checkout.js');
  const user = { uid: 'user_1', email: 'buyer@example.invalid' };
  const writes = [];
  const billingRef = { set: async value => { writes.push(value); } };
  const stripe = { customers: {
    retrieve: async () => ({ id: 'cus_owned', metadata: { firebaseUID: user.uid } }),
    list: async () => ({ data: [], has_more: false }),
    create: async data => ({ id: 'cus_created', metadata: data.metadata, email: data.email })
  } };
  const linked = await checkout.ensureStripeCustomer({
    stripe, billingRef, billingData: { stripeCustomerId: 'cus_owned' }, user
  });
  assert.equal(linked, 'cus_owned');
  const created = await checkout.ensureStripeCustomer({ stripe, billingRef, billingData: {}, user });
  assert.equal(created, 'cus_created');
  assert.equal(writes.length, 2);
  assert.deepEqual(writes.map(value => value.stripeCustomerId), ['cus_owned', 'cus_created']);
  await assert.rejects(checkout.ensureStripeCustomer({
    stripe: { customers: { retrieve: async () => ({
      id: 'cus_wrong', metadata: { firebaseUID: 'someone_else' }
    }) } },
    billingRef, billingData: { stripeCustomerId: 'cus_wrong' }, user
  }), /linked to another account/);
  assert.equal(writes.length, 2);
});

test('Credits checkout rejects unverified stored Stripe customers and keeps new accounts independent', async () => {
  const creditCheckout = load('api/stripe-credit-checkout.js');
  const valid = { id: 'cus_owner', livemode: false, deleted: false, metadata: { firebaseUID: 'uid1' } };
  const stripe = { customers: { retrieve: async () => valid } };
  assert.equal(await creditCheckout.verifiedCreditCustomerId(stripe, 'cus_owner', 'uid1'), 'cus_owner');
  assert.equal(await creditCheckout.verifiedCreditCustomerId(stripe, null, 'uid1'), null);
  await assert.rejects(creditCheckout.verifiedCreditCustomerId(stripe, 'cus_owner', 'uid2'), /ownership review/);
  await assert.rejects(creditCheckout.verifiedCreditCustomerId(stripe, 'random-id', 'uid1'), /ownership review/);
  await assert.rejects(creditCheckout.verifiedCreditCustomerId({
    customers: { retrieve: async () => ({ ...valid, metadata: {} }) }
  }, 'cus_owner', 'uid1'), /ownership review/);
  await assert.rejects(creditCheckout.verifiedCreditCustomerId({
    customers: { retrieve: async () => ({ ...valid, livemode: true }) }
  }, 'cus_owner', 'uid1'), /environment mismatch/);
  await assert.rejects(creditCheckout.verifiedCreditCustomerId({
    customers: { retrieve: async () => ({ ...valid, deleted: true }) }
  }, 'cus_owner', 'uid1'), /ownership review/);
});

test('subscription redirects accept only a configured HTTPS origin', () => {
  const req = { headers: {} };
  const valid = load('api/stripe-checkout.js', { SITE_URL: 'https://kenji-smart-tools.vercel.app/' });
  assert.equal(valid.siteBase(req), 'https://kenji-smart-tools.vercel.app');
  for (const origin of [
    'https://user:pass@example.com/',
    'https://example.com:8443/',
    'https://example.com/path',
    'https://example.com/?q=1',
    'https://example.com/#fragment',
    'http://example.com/'
  ]) {
    const c = load('api/stripe-checkout.js', { SITE_URL: origin });
    assert.throws(() => c.siteBase(req), /HTTPS origin/);
  }
});

test('first Credits purchase creates a UID-owned Stripe customer usable for subscriptions', async () => {
  const credit = load('api/stripe-credit-checkout.js');
  const user = { uid: 'u_credits', email: 'buyer@example.invalid' };
  const saved = [];
  const calls = [];
  const stripe = { customers: {
    list: async opts => { calls.push(['list', opts.email]); return { data: [], has_more: false }; },
    create: async (data, opts) => {
      calls.push(['create', data.metadata.firebaseUID, opts.idempotencyKey]);
      return { id: 'cus_first', metadata: data.metadata, livemode: false, deleted: false };
    }
  } };
  const id = await credit.ensureCreditCustomer({
    stripe, billingRef: { set: async data => saved.push(data) }, billingData: {}, user
  });
  assert.equal(id, 'cus_first');
  assert.equal(saved[0].stripeCustomerId, 'cus_first');
  assert.deepEqual(calls[1], ['create', 'u_credits', 'kenji-customer-u_credits']);
  const source = fs.readFileSync('api/stripe-credit-checkout.js', 'utf8');
  assert.match(source, /customer: customerId,/);
  assert.doesNotMatch(source, /customer_email: typeof customerId/);
});

test('Credits customer lookup reuses only verified UID matching existing customer', async () => {
  const credit = load('api/stripe-credit-checkout.js');
  const user = { uid: 'u_owner', email: 'buyer@example.invalid' };
  const owned = { id: 'cus_owned', metadata: { firebaseUID: user.uid }, livemode: false, deleted: false };
  const unowned = { id: 'cus_unowned', metadata: {}, livemode: false, deleted: false };
  const writes = [];
  let created = false;
  const stripe = { customers: {
    list: async () => ({ data: [unowned, owned], has_more: false }),
    create: async () => { created = true; throw Error('must not create'); }
  } };
  const linked = await credit.ensureCreditCustomer({
    stripe, billingRef: { set: async data => writes.push(data) }, billingData: {}, user
  });
  assert.equal(linked, 'cus_owned');
  assert.equal(created, false);
  assert.equal(writes[0].stripeCustomerId, 'cus_owned');
  await assert.rejects(credit.ensureCreditCustomer({
    stripe: { customers: { list: async () => ({ data: [unowned], has_more: false }),
      create: async () => { throw Error('must not create'); } } },
    billingRef: { set: async () => { throw Error('must not save'); } }, billingData: {}, user
  }), /ownership review/);
});

test('paid Credits session recovers safely when Firestore did not save the Checkout pointer', async () => {
  const c = load('api/stripe-webhook.js');
  const verifiedCharge = {
    id: 'ch_verified', amount: 500, currency: 'usd', payment_intent: 'pi_1',
    amount_refunded: 0, disputed: false
  };
  const creditOrder = { uid: 'u', type: 'credit_pack', packId: 'mini', credits: 10000,
    amount: 500, currency: 'usd', status: 'checkout_creation_failed' };
  const db = store({ 'billingOrders/o': creditOrder });
  await c.fulfillCreditPack({ db, session, uid: 'u', event: { id: 'evt_recovered' }, charge: verifiedCharge });
  await c.fulfillCreditPack({ db, session, uid: 'u', event: { id: 'evt_again' }, charge: verifiedCharge });
  assert.equal(db.read('billingOrders/o').stripeCheckoutSessionId, 'cs_1');
  assert.equal(db.read('billingOrders/o').status, 'paid');
  assert.equal(db.read(billing).creditBalance, 10000);
  assert.equal(db.read('users/u/creditLedger/stripe_pack_o').credits, 10000);

  const noProof = store({ 'billingOrders/o': creditOrder });
  await assert.rejects(c.fulfillCreditPack({
    db: noProof, session, uid: 'u', event: { id: 'evt_without_charge' }
  }), /verified charge/);
  assert.equal(noProof.read(billing), undefined);

  const conflict = store({ 'billingOrders/o': { ...creditOrder, stripeCheckoutSessionId: 'cs_other' } });
  await assert.rejects(c.fulfillCreditPack({
    db: conflict, session, uid: 'u', event: { id: 'evt_wrong_session' }, charge: verifiedCharge
  }), /does not match/);
  assert.equal(conflict.read(billing), undefined);
});

test('AI KENJI plan knowledge matches published prices and does not promise roadmap features', () => {
  const api = fs.readFileSync('api/generate-reply.js', 'utf8');
  const billingPage = fs.readFileSync('workspace/billing.html', 'utf8');
  assert.match(api, /Pro \$20\/month or \$200\/year with 30,000 Credits\/month/);
  assert.match(billingPage, /data-month="20" data-year="200"/);
  assert.match(api, /Future roadmap, not currently included in any purchase/);
  assert.match(api, /Only apply these KENJI facts when the conversation concerns KENJI products/);
});

test('AI reply retries preserve an ID only for the same input and bound the upstream wait', () => {
  const page = fs.readFileSync('ai-customer-reply.html', 'utf8');
  const api = fs.readFileSync('api/generate-reply.js', 'utf8');
  // Chat-style AI & K J uses the same request UUID only when retrying the identical prompt.
  assert.match(page, /pendingRequest\.key!==key/);
  assert.match(page, /JSON\.stringify\(\[requestPayload,"service","professional",activeProject\?\.id,images,earlierContext,task\]\)/);
  assert.match(page, /activeProject=selected;resetChat\(\)/);
  assert.match(api, /mode === "general" \? \{mode\} : \{\}/);
  assert.match(page, /requestId\}\)/);
  assert.match(page, /if\(pending\)return/);
  assert.match(api, /signal: AbortSignal\.timeout\(45_000\)/);
  assert.ok(45_000 < 5 * 60 * 1000, 'provider timeout must expire before Credits reservation lease');
});


function aiReplyRouteFixture({ balance = 2, providerResponse, providerError, visionModel } = {}) {
  const c = load('api/generate-reply.js', { GROQ_API_KEY: 'test-only-groq-key', ...(visionModel?{GROQ_VISION_MODEL:visionModel}:{}) });
  const db = store({ [billing]: { creditBalance: balance } });
  c.mockServices = { db, auth: { verifyIdToken: async () => ({
    uid: 'u', email: 'verified@example.invalid', email_verified: true
  }) } };
  vm.runInContext('servicesPromise = Promise.resolve(mockServices)', c);
  let requests = 0;
  c.fetch = async () => {
    requests++;
    if (providerError) throw providerError;
    return providerResponse ?? { ok: true, json: async () => ({
      choices: [{ message: { content: 'A suitable customer response.' } }]
    }) };
  };
  const req = requestId => ({ method: 'POST',
    headers: { authorization: 'Bearer test-only-token' },
    body: { message: 'Could you clarify the order?', scenario: 'service',
      tone: 'professional', requestId }
  });
  return { c, db, req, getRequests: () => requests };
}

test('AI route succeeds, debits once, and replays the cached reply without a second provider call', async () => {
  const f = aiReplyRouteFixture();
  const requestId = 'b84e12c0-119a-4d2f-b142-4abf793de140';
  const first = response();
  await f.c.handler(f.req(requestId), first);
  assert.equal(first.code, 200);
  assert.equal(first.body.reply, 'A suitable customer response.');
  assert.equal(f.db.read(billing).creditBalance, 1);
  assert.equal(f.db.read('users/u/creditLedger/' + requestId).status, 'completed');
  const again = response();
  await f.c.handler(f.req(requestId), again);
  assert.equal(again.code, 200);
  assert.equal(again.body.cached, true);
  assert.equal(f.db.read(billing).creditBalance, 1);
  assert.equal(f.getRequests(), 1);
});

for (const failure of ['network', '429', 'empty']) {
  test('AI route refunds a failed provider response exactly once: ' + failure, async () => {
    const f = aiReplyRouteFixture({
      providerError: failure === 'network' ? new Error('provider unavailable') : null,
      providerResponse: failure === '429'
        ? { ok: false, status: 429, json: async () => ({}) }
        : { ok: true, json: async () => ({ choices: [] }) }
    });
    const requestId = 'a9330bfc-ff70-40e0-abaf-d785422f2294';
    const result = response();
    await f.c.handler(f.req(requestId), result);
    assert.equal(result.code, failure === '429' ? 503 : 502);
    assert.equal(f.db.read(billing).creditBalance, 2);
    const ledger = f.db.read('users/u/creditLedger/' + requestId);
    assert.equal(ledger.status, 'refunded');
    assert.equal(ledger.credits, -1);
    assert.equal(await f.c.refundCredits(f.db, 'u', requestId, 'duplicate', 'old-token'), false);
    assert.equal(f.db.read(billing).creditBalance, 2);
  });
}

test('AI route with zero Credits returns 402 without calling the provider or writing an AI ledger entry', async () => {
  const f = aiReplyRouteFixture({ balance: 0 });
  const requestId = '60a5cae6-b334-4275-a260-6eb6435b576d';
  const result = response();
  await f.c.handler(f.req(requestId), result);
  assert.equal(result.code, 402);
  assert.equal(f.getRequests(), 0);
  assert.equal(f.db.read(billing).creditBalance, 0);
  assert.equal(f.db.read('users/u/creditLedger/' + requestId), undefined);
});

test('AI reservation recovery preserves the original single Credit debit and rejects stale refunds', async () => {
  const c = load('api/generate-reply.js');
  const requestId = 'a081a511-02d2-44bf-a49b-f0229ef263cb';
  const db = store({ [billing]: { creditBalance: 2 } });
  const first = await c.reserveCredits(db, 'u', requestId, 'same-hash');
  assert.equal(db.read(billing).creditBalance, 1);
  await db.collection('users').doc('u').collection('creditLedger').doc(requestId).set({
    leaseExpiresAtMs: Date.now() - 1
  }, { merge: true });
  const recovered = await c.reserveCredits(db, 'u', requestId, 'same-hash');
  assert.equal(recovered.recovered, true);
  assert.equal(db.read(billing).creditBalance, 1);
  assert.equal(await c.refundCredits(db, 'u', requestId, 'stale', first.leaseToken), false);
  assert.equal(await c.refundCredits(db, 'u', requestId, 'new', recovered.leaseToken), true);
  assert.equal(db.read(billing).creditBalance, 2);
});

test('Credits confirmation only reports success for an authenticated paid order with matching ledger', () => {
  const api = fs.readFileSync('api/account-billing.js', 'utf8');
  const page = fs.readFileSync('workspace/checkout-success.html', 'utf8');
  assert.match(api, /verifyIdToken\(token, true\)/);
  assert.match(api, /order\.uid !== user\.uid/);
  assert.match(api, /order\.status !== "paid"/);
  assert.match(api, /doc\("stripe_pack_" \+ doc\.id\)/);
  assert.match(api, /entry\.stripeCheckoutSessionId !== sessionId/);
  assert.match(api, /entry\.credits !== order\.credits/);
  assert.match(api, /state: "paid"/);
  assert.match(page, /\/api\/account-billing\?session_id=/);
  assert.match(page, /if\(receipt\.state==="paid"\)/);
  assert.match(page, /Payment successful/);
  assert.match(page, /Do not pay again/);
});


test('signup credit status reports why a verified account receives or does not receive the existing grant', async () => {
  const balancePath='billing_live_users/u/billing_live/current';
  const markerPath='billing_live_users/u/creditLedger/signup_trial_v1';
  for (const [flag, creationTime, initial, expected, balance] of [
    ['0','2026-12-02T00:00:00Z',{},'not_configured',0],
    ['20','2026-11-08T00:00:00Z',{},'granted',20],
    ['20','invalid',{},'date_unavailable',0],
    ['20','2026-12-03T00:00:00Z',{},'date_unavailable',0],
    ['20','2026-12-02T00:00:00Z',{[markerPath]:{credits:20}},'already_granted',0],
    ['20','2026-12-02T00:00:00Z',{[balancePath]:{creditBalance:9996}},'existing_billing',9996],
    ['20','2026-12-02T00:00:00Z',{[balancePath]:{creditBalance:0,status:'active'}},'existing_billing',0],
    ['20','2026-11-08T00:00:00Z',{[balancePath]:{creditBalance:0,stripeCustomerId:'cus_previous'}},'existing_billing',0],
    ['20','2026-11-08T00:00:00Z',{'billing_live_users/u/creditLedger/stripe_pack_old':{credits:10000}},'existing_billing',0],
    ['20','2026-11-08T00:00:00Z',{'users/u/creditLedger/old':{credits:10000}},'existing_billing',0],
    ['20','2026-11-08T00:00:00Z',{[balancePath]:{creditBalance:-5}},'existing_billing',0],
    ['20','2026-11-08T00:00:00Z',{[balancePath]:{creditBalance:0,status:'inactive'}},'granted',20],
    ['20','2026-12-02T00:00:00Z',{},'granted',20]
  ]) {
    const c=load('api/account-billing.js',{VERCEL_ENV:'production',FREE_SIGNUP_CREDITS:flag});
    // Pin this fixture's clock so UTC runner time cannot make a valid signup look future-dated.
    c.Date=class extends Date { static now(){return Date.parse('2026-12-02T12:00:00Z');} };
    const native=store(initial),db=c.billingDb(native);
    c.preferenceRef=(d,uid)=>d.collection('testPreferences').doc(uid);
    c.mockServices={db,auth:{verifyIdToken:async()=>({uid:'u',email:'test@example.com',email_verified:true}),getUser:async()=>({disabled:false,emailVerified:true,email:'test@example.com',metadata:{creationTime}})}};
    vm.runInContext('servicesPromise=Promise.resolve(mockServices)',c);
    const req={method:'GET',headers:{authorization:'Bearer dummy'},query:{}};
    const call=async()=>{const res={setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await c.handler(req,res);assert.equal(res.code,200);return res.body;};
    c.sendSignupCreditEmail=async()=>{throw Error('simulated provider failure');};
    const result=await call();
    assert.equal(result.signupCreditStatus,expected);
    assert.equal(result.creditBalance,balance);
    if(expected==='granted'){assert.equal(native.read(markerPath).credits,20);assert.equal((await call()).signupCreditStatus,'already_granted');assert.equal(native.read(balancePath).creditBalance,20);}
    else assert.deepEqual(native.read(balancePath),initial[balancePath]);
  }
});

test('trial credit receipt uses committed grant, verified recipient, and stable idempotency key', async()=>{
  const c=load('lib/signup-credit-email.js');
  const now=Date.now(),uid='u',path='users/u/creditLedger/signup_trial_v1';
  const db=store({[path]:{type:'signup_trial_grant',source:'verified_account_trial',credits:20,notificationCreatedAtMs:now}});
  const grantLedgerRef=db.collection('users').doc(uid).collection('creditLedger').doc('signup_trial_v1');
  const user={uid,email:'test@example.com',emailVerified:true,disabled:false};
  const env={VERCEL_ENV:'production',RESEND_API_KEY:'fake',RESEND_FROM_EMAIL:'alerts@kenjismarttools.com'};
  const calls=[],send=async(url,o)=>{calls.push({url,o});return {ok:true,json:async()=>({id:'mock-message'})};};
  const run=(overrides={})=>c.sendSignupCreditEmail({db,user,uid,grantLedgerRef,now,send,env,...overrides});
  assert.equal((await run({user:{...user,emailVerified:false}})).status,'ineligible');
  assert.equal((await run({env:{...env,VERCEL_ENV:'preview'}})).status,'disabled');
  assert.equal(calls.length,0);
  let failureKey;
  assert.equal((await run({send:async(url,o)=>{failureKey=o.headers['Idempotency-Key'];throw Error('timeout');}})).status,'pending');
  await Promise.all([run(),run()]);
  assert.equal((await run()).status,'sent');
  assert.equal(calls.length,1);
  assert.equal(calls[0].o.headers['Idempotency-Key'],failureKey);
  const p=JSON.parse(calls[0].o.body);
  assert.equal(p.to[0],user.email);assert.match(p.subject,/20/);assert.match(p.text,/No payment/);
  assert.equal(db.read(path).credits,20);
});

test('project management rejects cross-account edits and deletion, preserves billing and requires confirmation', async()=>{
 const c=load('api/generate-reply.js');
 const id='ABCDEFGHIJKLMNOPQRST',other='abcdefghijklmnopqrst';
 const own='users/u/aiProjects/'+id,foreign='users/v/aiProjects/'+other;
 const db=store({[own]:{name:'Original',instructions:'old'},[foreign]:{name:'Private'},[billing]:{creditBalance:17}});
 c.mockServices={db,auth:{verifyIdToken:async token=>({uid:'u',email_verified:token==='verified'})}};
 vm.runInContext('servicesPromise=Promise.resolve(mockServices)',c);
 const call=async(body,token='verified')=>{const res={code:200,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await c.handleProjects({method:'POST',headers:{authorization:'Bearer '+token},body},res);return res;};
 assert.equal((await call({action:'update',id,name:'New'},'unverified')).code,403);
 assert.equal((await call({action:'update',id:other,name:'Intrusion'})).code,404);
 assert.equal((await call({action:'delete',id:other,confirm:true})).code,404);
 assert.equal((await call({action:'delete',id})).code,400);
 assert.equal((await call({action:'update',id:'../invalid',name:'New'})).code,400);
 assert.equal((await call({action:'update',id,name:'New',instructions:'x'.repeat(2001)})).code,400);
 assert.equal((await call({action:'update',id,name:'New',instructions:'New instructions'})).code,200);
 assert.equal(db.read(own).name,'New');
 assert.equal(db.read(own).instructions,'New instructions');
 assert.equal((await call({action:'delete',id,confirm:true})).code,200);
 assert.equal(db.read(own),undefined);
 assert.equal(db.read(foreign).name,'Private');
 assert.equal(db.read(billing).creditBalance,17);
});

test('image validation rejects invalid attachments before authentication or credit debit', async () => {
  const c = load('api/generate-reply.js', { GROQ_API_KEY: 'dummy', GROQ_VISION_MODEL: 'dummy' });
  let authCalls=0;
  c.getApps=()=>{authCalls++;throw Error('must not reach Firebase');};
  for(const image of [
    'data:image/png;base64,'+Buffer.from('not an image').toString('base64'),
    'data:image/jpeg;base64,/9j/',
    'data:image/webp;base64,'+Buffer.from('not a webp image').toString('base64'),
    'data:image/jpeg;base64,'+Buffer.concat([Buffer.from([255,216,255]),Buffer.alloc(1000000)]).toString('base64'),
    'data:image/jpeg;base64,/9j/AA'
  ]){
    const res=response();
    await c.handler({method:'POST',headers:{authorization:'Bearer dummy'},body:{message:'Describe image',scenario:'service',tone:'professional',mode:'general',requestId:randomUUID(),image}},res);
    assert.equal(res.code,400);
    assert.match(res.body.error,/Invalid image/);
  }
  assert.equal(authCalls,0);
});
test('unconfigured vision model rejects valid image signature before credit debit', async () => {
  const c=load('api/generate-reply.js',{GROQ_API_KEY:'dummy'});
  const res=response();
  await c.handler({method:'POST',headers:{authorization:'Bearer dummy'},body:{message:'Describe image',scenario:'service',tone:'professional',mode:'general',requestId:randomUUID(),image:'data:image/jpeg;base64,/9j/2Q=='}},res);
  assert.equal(res.code,503);
  assert.match(res.body.error,/No Credits used/);
});

test('project memory is isolated by authenticated UID and global scope', async()=>{
  const c=load('api/generate-reply.js',{FIREBASE_PROJECT_ID:'p',FIREBASE_SERVICE_ACCOUNT_JSON:'{"project_id":"p"}'});
  const id='ABCDEFGHIJKLMNOPQRST';
  const db=store({['billing_test_users/u/aiProjects/'+id]: {name:'Mine',memoryEnabled:true,memory:'private'}});
  let uid='u',verified=true;
  c.getApps=()=>[{}]; c.getFirestore=()=>db; c.getAuth=()=>({verifyIdToken:async()=>({uid,email_verified:verified,email:'test@example.invalid'})});
  async function call(body){const res=response();res.code=200;await c.handler({method:'POST',query:{channel:'projects'},headers:{authorization:'Bearer dummy'},body},res);return res;}
  assert.equal((await call({action:'memory_get',projectId:id})).body.memory,'private');
  assert.equal((await call({action:'memory_set',enabled:true,memory:'global'})).code,200);
  assert.equal((await call({action:'memory_get',projectId:id})).body.memory,'private');
  uid='other';assert.equal((await call({action:'memory_get',projectId:id})).code,404);
  assert.equal((await call({action:'memory_set',projectId:id,enabled:true,memory:'overwrite'})).code,404);
  assert.equal((await call({action:'memory_get'})).body.memory,'');
  uid='u';assert.equal((await call({action:'memory_set',enabled:true,memory:'x'.repeat(3001)})).code,400);
  verified=false;assert.equal((await call({action:'memory_get'})).code,403);
});

test('project update and deletion enforce ownership and explicit confirmation', async()=>{
  const c=load('api/generate-reply.js',{FIREBASE_PROJECT_ID:'p',FIREBASE_SERVICE_ACCOUNT_JSON:'{"project_id":"p"}'});
  const id='ABCDEFGHIJKLMNOPQRST', key='billing_test_users/u/aiProjects/'+id;
  const db=store({[key]:{name:'Original',memory:'private',memoryEnabled:true}});
  let uid='other';
  c.getApps=()=>[{}];c.getFirestore=()=>db;c.getAuth=()=>({verifyIdToken:async()=>({uid,email_verified:true})});
  async function call(body){const res=response();res.code=200;await c.handler({method:'POST',query:{channel:'projects'},headers:{authorization:'Bearer dummy'},body},res);return res;}
  assert.equal((await call({action:'update',id,name:'Unauthorized'})).code,404);
  assert.equal((await call({action:'delete',id,confirm:true})).code,404);
  assert.equal(db.read(key).name,'Original');
  uid='u';
  assert.equal((await call({action:'update',id,name:'x'.repeat(81)})).code,400);
  assert.equal((await call({action:'update',id,name:'Updated',instructions:'New instructions'})).code,200);
  assert.equal(db.read(key).name,'Updated');
  assert.equal(db.read(key).memory,'private');
  assert.equal((await call({action:'delete',id})).code,400);
  assert.ok(db.read(key));
  assert.equal((await call({action:'delete',id,confirm:true})).code,200);
  assert.equal(db.read(key),undefined);
});

test('project creation validates fields and enforces the 50-project limit', async()=>{
  const c=load('api/generate-reply.js',{FIREBASE_PROJECT_ID:'p',FIREBASE_SERVICE_ACCOUNT_JSON:'{"project_id":"p"}'});
  let count=49,created=0;
  const projectRef={id:'ABCDEFGHIJKLMNOPQRST'};
  const projects={doc:()=>projectRef,limit:n=>{assert.equal(n,50);return {limit:n};}};
  const db={collection:name=>{assert.equal(name,'billing_test_users');return {doc:uid=>{assert.equal(uid,'u');return {collection:name=>{assert.equal(name,'aiProjects');return projects;}};}};},
    runTransaction:async fn=>fn({get:async()=>({size:count}),create:(ref,fields)=>{assert.equal(ref,projectRef);assert.equal(fields.name,'New project');assert.equal(fields.instructions,'Instructions');created++;count++;}})};
  c.getApps=()=>[{}];c.getFirestore=()=>db;c.getAuth=()=>({verifyIdToken:async()=>({uid:'u',email_verified:true})});
  async function call(body){const res=response();res.code=200;await c.handler({method:'POST',query:{channel:'projects'},headers:{authorization:'Bearer dummy'},body:{action:'create',...body}},res);return res;}
  assert.equal((await call({name:' '})).code,400);
  assert.equal((await call({name:'Valid',instructions:'x'.repeat(2001)})).code,400);
  assert.equal((await call({name:' New project ',instructions:' Instructions '})).code,201);
  assert.equal((await call({name:'New project',instructions:'Instructions'})).code,409);
  assert.equal(created,1);
});

test('project creation validates input and enforces the 50 project cap', async()=>{
  const c=load('api/generate-reply.js',{FIREBASE_PROJECT_ID:'p',FIREBASE_SERVICE_ACCOUNT_JSON:'{"project_id":"p"}'});
  const created=[];
  let count=49;
  const projects={doc:()=>({id:'ABCDEFGHIJKLMNOPQRST'}),limit:n=>({limit:n})};
  const native={collection:()=>({doc:()=>({collection:()=>projects})}),runTransaction:async fn=>fn({get:async()=>({size:count}),create:(ref,data)=>{created.push(data);count++;}})};
  c.getApps=()=>[{}];c.getFirestore=()=>native;c.getAuth=()=>({verifyIdToken:async()=>({uid:'u',email_verified:true})});
  async function call(body){const res=response();res.code=200;await c.handler({method:'POST',query:{channel:'projects'},headers:{authorization:'Bearer dummy'},body:{action:'create',...body}},res);return res;}
  assert.equal((await call({name:' '})).code,400);
  assert.equal((await call({name:'Valid',instructions:'x'.repeat(2001)})).code,400);
  assert.equal((await call({name:' New project ',instructions:' Instructions '})).code,201);
  assert.equal(created[0].name,'New project');
  assert.equal(created[0].instructions,'Instructions');
  assert.equal((await call({name:'Over limit'})).code,409);
  assert.equal(created.length,1);
});

test('vision route sends multimodal payload, debits once and refunds provider failure',async()=>{
 const model='qwen/qwen3.8-27b',image='data:image/jpeg;base64,/9j/2Q==';
 const f=aiReplyRouteFixture({visionModel:model});
 let calls=0;
 f.c.fetch=async(url,options)=>{calls++;const payload=JSON.parse(options.body);assert.equal(payload.model,model);const content=payload.messages.at(-1).content;assert.equal(content[0].type,'text');assert.equal(content[1].image_url.url,image);return {ok:true,json:async()=>({choices:[{message:{content:'Image test reply'}}]})};};
 const req=f.req(randomUUID());Object.assign(req.body,{mode:'general',image});
 const first=response();await f.c.handler(req,first);assert.equal(first.code,200);assert.equal(f.db.read(billing).creditBalance,1);
 const again=response();await f.c.handler(req,again);assert.equal(again.body.cached,true);assert.equal(calls,1);
 f.c.fetch=async()=>({ok:false,status:429,json:async()=>({})});
 const failed=response();await f.c.handler({...req,body:{...req.body,requestId:randomUUID()}},failed);assert.equal(failed.code,503);assert.equal(f.db.read(billing).creditBalance,1);
});

test('personalization is private to verified accounts and can be reset',async()=>{
 const c=load('api/generate-reply.js',{FIREBASE_PROJECT_ID:'p',FIREBASE_SERVICE_ACCOUNT_JSON:'{"project_id":"p"}'});
 const db=store({});let uid='u',verified=true;
 c.getApps=()=>[{}];c.getFirestore=()=>db;c.getAuth=()=>({verifyIdToken:async()=>({uid,email_verified:verified,email:'test@example.invalid'})});
 async function call(body){const res=response();res.code=200;await c.handler({method:'POST',query:{channel:'projects'},headers:{authorization:'Bearer dummy'},body},res);return res;}
 assert.equal((await call({action:'personalization_get'})).body.instructions,'');
 assert.equal((await call({action:'personalization_set',instructions:' Reply in Chinese '})).body.instructions,'Reply in Chinese');
 uid='v';assert.equal((await call({action:'personalization_get'})).body.instructions,'');
 uid='u';assert.equal((await call({action:'personalization_set',instructions:'x'.repeat(2001)})).code,400);
 assert.equal((await call({action:'personalization_get'})).body.instructions,'Reply in Chinese');
 verified=false;assert.equal((await call({action:'personalization_get'})).code,403);
 verified=true;assert.equal((await call({action:'personalization_set',instructions:''})).code,200);
 assert.equal((await call({action:'personalization_get'})).body.instructions,'');
});

test('multiple images arrive in selection order and one request debits one credit',async()=>{
 const firstImage='data:image/jpeg;base64,/9j/2Q==';
 const secondImage='data:image/jpeg;base64,/9j/7g==';
 const f=aiReplyRouteFixture({visionModel:'qwen/qwen3.8-27b'});
 let calls=0;
 f.c.fetch=async(_url,opts)=>{
  calls++;
  const content=JSON.parse(opts.body).messages.at(-1).content;
  assert.match(content[0].text,/compare/i);
  assert.deepEqual(content.slice(1).map(part=>part.image_url.url),[firstImage,secondImage]);
  return {ok:true,json:async()=>({choices:[{message:{content:'Both images received'}}]})};
 };
 const req=f.req(randomUUID());
 Object.assign(req.body,{mode:'general',message:'',images:[firstImage,secondImage]});
 const res=response();
 await f.c.handler(req,res);
 assert.equal(res.code,200);
 assert.equal(f.db.read(billing).creditBalance,1);
 const cached=response();
 await f.c.handler(req,cached);
 assert.equal(cached.body.cached,true);
 const conflict=response();
 await f.c.handler({...req,body:{...req.body,images:[secondImage,firstImage]}},conflict);
 assert.equal(conflict.code,409);
 assert.equal(calls,1);
});

test('rejects extra, invalid, and mixed legacy image attachments before spending credits',async()=>{
 const image='data:image/jpeg;base64,/9j/2Q==';
 const f=aiReplyRouteFixture({visionModel:'qwen/qwen3.8-27b'});
 for(const body of [
  {mode:'general',images:[image,image,image,image]},
  {mode:'general',images:[image,null]},
  {mode:'general',images:[image],image},
  {mode:'customer',images:[image]},
 ]){
  const req=f.req(randomUUID());
  const res=response();
  await f.c.handler({...req,body:{...req.body,...body}},res);
  assert.equal(res.code,400);
 }
 assert.equal(f.db.read(billing).creditBalance,2);
});

test('vision provider rejection reports a confirmed refund and restores the balance',async()=>{
 const f=aiReplyRouteFixture({visionModel:'qwen/qwen3.8-27b'});
 f.c.console={warn(){}};
 f.c.fetch=async()=>({ok:false,status:401,json:async()=>({error:{message:'private provider detail'}})});
 const req=f.req(randomUUID());
 Object.assign(req.body,{mode:'general',images:['data:image/jpeg;base64,/9j/2Q==']});
 const res=response();
 await f.c.handler(req,res);
 assert.equal(res.code,502);
 assert.equal(res.body.creditsReturned,true);
 assert.match(res.body.error,/Image analysis is temporarily unavailable/);
 assert.doesNotMatch(res.body.error,/private provider detail/);
 assert.equal(f.db.read(billing).creditBalance,2);
});

test('the latest English question with a typo sets the reply language independently of earlier Malay text',async()=>{
 const f=aiReplyRouteFixture();
 const req=f.req(randomUUID());
 Object.assign(req.body,{mode:'general',message:'where are yiu',earlierContext:'User: Di mana anda?\nAssistant: Saya pembantu AI.'});
 f.c.fetch=async(_url,opts)=>{
  const messages=JSON.parse(opts.body).messages;
  assert.match(messages[0].content,/language of the latest meaningful user message/);
  assert.match(messages[0].content,/Follow an explicit requested output language first/);
  assert.match(messages[0].content,/Do not default to English merely because a message is short or contains typos/);
  assert.match(messages[0].content,/never guess a hosting provider/);
  assert.match(messages.at(-2).content,/Earlier conversation for reference only/);
  assert.equal(messages.at(-1).content,'where are yiu');
  return {ok:true,json:async()=>({choices:[{message:{content:'I’m KenJi Smart Tools, an AI assistant available here in this chat.'}}]})};
 };
 const first=response();
 await f.c.handler(req,first);
 assert.equal(first.code,200);
 const changed=response();
 await f.c.handler({...req,body:{...req.body,earlierContext:'Different context'}},changed);
 assert.equal(changed.code,409);
 assert.equal(f.db.read(billing).creditBalance,1);
});

test('workspace shortcuts and automatic task settings preserve the latest message and current credit cost',async()=>{
 const f=aiReplyRouteFixture({balance:5});
 for(const [message,task,temperature,maxTokens,hint] of [
  ['Please make this better','code',0.2,4096,'selected Coding'],
  ['写一个 Python 函数',undefined,0.2,4096,null],
  ['Write ad copy',undefined,0.7,2200,null],
  ['Where are you?','customer_reply',0.35,900,'selected Customer reply'],
  ['Read this sentence','copywriting',0.7,2200,'selected Copywriting'],
 ]){
  f.c.fetch=async(_url,opts)=>{
   const payload=JSON.parse(opts.body);
   assert.equal(payload.temperature,temperature);
   assert.equal(payload.max_completion_tokens,maxTokens);
   assert.equal(payload.messages.at(-1).content,message);
   assert.match(payload.messages[0].content,/You are the Smart Tools AI assistant/);
   if(hint)assert.ok(payload.messages[0].content.includes(hint));
   return {ok:true,json:async()=>({choices:[{message:{content:'Sample reply'}}]})};
  };
  const req=f.req(randomUUID());
  Object.assign(req.body,{mode:'general',message,...(task?{task}:{})});
  const out=response();
  await f.c.handler(req,out);
  assert.equal(out.code,200);
  assert.equal(out.body.creditCost,1);
 }
 assert.equal(f.db.read(billing).creditBalance,0);
 const invalid=f.req(randomUUID());
 Object.assign(invalid.body,{mode:'general',task:'constructor'});
 const res=response();
 await f.c.handler(invalid,res);
 assert.equal(res.code,400);
});
