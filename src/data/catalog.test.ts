import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEPLOYMENT_EDITIONS,
  PLATFORM_FAQS,
  SHOWCASE_PANELS,
  SOFTWARE_PRODUCTS,
  TERMINAL_FILES,
  filterByMonoTab,
  filterSoftwareProducts,
  getCategoryCounts,
  parsePortalRoute,
  validateInquiryForm,
} from './catalog';
import { buildCommandItems, filterCommandItems } from '../components/ds/CommandPalette';
import { nextFocusTrapIndex } from '../components/ds/focusTrap';

test('catalog contains all 8 software solutions with unique ids', () => {
  assert.equal(SOFTWARE_PRODUCTS.length, 8);
  const uniqueIds = new Set(SOFTWARE_PRODUCTS.map((item) => item.id));
  assert.equal(uniqueIds.size, 8);
});

test('category counts match expected distribution', () => {
  const counts = getCategoryCounts(SOFTWARE_PRODUCTS);
  assert.equal(counts.All, 8);
  assert.equal(counts['AI & Automation'], 4);
  assert.equal(counts['Media & Subtitles'], 3);
  assert.equal(counts['Digital Media'], 1);
});

test('filterSoftwareProducts narrows by category and search query', () => {
  const aiProducts = filterSoftwareProducts(SOFTWARE_PRODUCTS, 'AI & Automation', '');
  assert.equal(aiProducts.length, 4);

  const eboxSearch = filterSoftwareProducts(SOFTWARE_PRODUCTS, 'All', 'EBox');
  assert.equal(eboxSearch.length, 2);
  assert.ok(eboxSearch.some((item) => item.id === 'localised-revenue'));
  assert.ok(eboxSearch.some((item) => item.id === 'watermark-lfr'));

  const srtSearch = filterSoftwareProducts(SOFTWARE_PRODUCTS, 'Media & Subtitles', '99.999');
  assert.equal(srtSearch.length, 0);

  const srtNameSearch = filterSoftwareProducts(SOFTWARE_PRODUCTS, 'Media & Subtitles', 'SRT');
  assert.equal(srtNameSearch.length, 3);
});

test('parsePortalRoute maps /e-note, /design-system and defaults to /', () => {
  assert.equal(parsePortalRoute('/e-note'), '/e-note');
  assert.equal(parsePortalRoute('/e-note/'), '/e-note');
  assert.equal(parsePortalRoute('/design-system'), '/design-system');
  assert.equal(parsePortalRoute('/design-system/'), '/design-system');
  assert.equal(parsePortalRoute('/'), '/');
  assert.equal(parsePortalRoute('/unknown'), '/');
});

test('validateInquiryForm catches missing or malformed fields and passes valid payloads', () => {
  const invalid = validateInquiryForm({
    fullName: 'A',
    workEmail: 'not-an-email',
    organization: '',
    productInterest: 'DRPulse 360 Suite',
    notes: '',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.workEmail);
  assert.ok(invalid.organization);

  const valid = validateInquiryForm({
    fullName: 'Arjun Mehta',
    workEmail: 'arjun@broadcastnetwork.tv',
    organization: 'Apex Media Group',
    productInterest: 'Inprinting',
    notes: 'Regional ad insertion inquiry',
  });
  assert.deepEqual(valid, {});
});

test('CommandPalette builder & fuzzy filter find products, hardware, and theme toggle', () => {
  const items = buildCommandItems('dark');
  assert.ok(items.length >= 12);

  const kagazMatches = filterCommandItems(items, 'wacom');
  assert.ok(kagazMatches.some((i) => i.id === 'route:/e-note'));

  const srtMatches = filterCommandItems(items, 'Inprinting');
  assert.ok(srtMatches.some((i) => i.id === 'product:inprinting'));

  const themeMatches = filterCommandItems(items, 'paper');
  assert.ok(themeMatches.some((i) => i.id === 'system:toggle-theme'));
});

test('focusTrap helper wraps Tab forward and backward across focusable bounds', () => {
  assert.equal(nextFocusTrapIndex(0, 4, false), 1);
  assert.equal(nextFocusTrapIndex(3, 4, false), 0);
  assert.equal(nextFocusTrapIndex(0, 4, true), 3);
  assert.equal(nextFocusTrapIndex(-1, 4, true), 3);
  assert.equal(nextFocusTrapIndex(0, 0, false), -1);
});

test('filterByMonoTab and editorial datasets align strictly with DRPulse 360 catalog', () => {
  assert.equal(filterByMonoTab(SOFTWARE_PRODUCTS, 'ALL', '').length, 8);
  assert.equal(filterByMonoTab(SOFTWARE_PRODUCTS, 'AI', '').length, 4);
  assert.equal(filterByMonoTab(SOFTWARE_PRODUCTS, 'MEDIA', '').length, 3);
  assert.equal(filterByMonoTab(SOFTWARE_PRODUCTS, 'DIGITAL', '').length, 1);

  assert.equal(SHOWCASE_PANELS.length, 4);
  assert.equal(TERMINAL_FILES.length, 5);
  assert.equal(DEPLOYMENT_EDITIONS.length, 2);
  assert.equal(PLATFORM_FAQS.length, 5);
  assert.ok(PLATFORM_FAQS.every((faq, idx) => faq.index === `00${idx + 1}`));
});
