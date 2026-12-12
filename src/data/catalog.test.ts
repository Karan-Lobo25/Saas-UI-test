import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOFTWARE_PRODUCTS,
  filterSoftwareProducts,
  getCategoryCounts,
  parsePortalRoute,
  validateInquiryForm,
} from './catalog';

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

test('parsePortalRoute maps /e-note and defaults to /', () => {
  assert.equal(parsePortalRoute('/e-note'), '/e-note');
  assert.equal(parsePortalRoute('/e-note/'), '/e-note');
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
