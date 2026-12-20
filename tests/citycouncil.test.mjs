import test from 'node:test';
import assert from 'node:assert/strict';
import { directory, getCouncil } from '../plugins/citycouncil/CityCouncil.js';
import buildDirectory from '../citycouncil.11tydata.js';

const district = number => ({
  name: 'Example Member ' + number,
  boundary: { districtName: 'District ' + number, shape: { type: 'Polygon' } },
});

test('districts sort numerically and the page omits geometry, biographies and raw photos', () => {
  const rows = directory([{ ...district(11), bio: 'Biography', photo_url: 'large.jpg' }, district(2)]);
  assert.deepEqual(rows.map(member => member.district), [2, 11]);
  assert.deepEqual(rows[1], {
    name: 'Example Member 11', district: 11, phones: [], emails: [], website: null,
  });
  assert.throws(() => directory({ message: 'unavailable' }));
  assert.throws(() => directory([{ name: 'No district' }]));
});

test('preserves staff labels, formats local calls and rejects invalid contact links', () => {
  const [office] = directory([{
    ...district(3),
    emails: [null, { email: 'office@example.org', label: 'District director' },
      { email: 'office@example.org?bcc=invalid@example.org' }],
    phones: [{ phone: '+1 214-555-0101' }, { phone: '' }],
    webpage_url: 'javascript:alert(1)',
  }]);
  assert.deepEqual(office.emails, [{
    text: 'office@example.org', label: 'District director', href: 'mailto:office@example.org',
  }]);
  assert.deepEqual(office.phones, [{
    text: '(214) 555-0101', label: 'District office', href: 'tel:+12145550101',
  }]);
  assert.equal(office.website, null);
});

test('sends a single encoded address or coordinate pair to Urbanists Cloud', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([district(2)]));
  for (const query of [{ address: '1500 Marilla St, Dallas, TX #2 & 3' }, { lat: '32.776', lon: '-96.796' }]) {
    const [member] = await getCouncil(query);
    assert.equal(member.district, 2);
    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url.origin + url.pathname, 'https://api.dallasurbanists.org/api/dallascitycouncil');
    assert.deepEqual(Object.fromEntries(url.searchParams), query);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.cache, 'no-store');
  }
  assert.equal(fetch.mock.calls.length, 2);
});

test('address misses, provider errors and a deferred directory have distinct outcomes', async t => {
  let status = 404;
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status }));
  assert.deepEqual(await getCouncil({ address: 'No match' }), []);
  await assert.rejects(getCouncil(), /404/);
  status = 503;
  await assert.rejects(getCouncil({ address: 'Dallas' }), /503/);
  t.mock.method(console, 'warn', () => {});
  assert.deepEqual(await buildDirectory(), { councilSnapshot: '[]' });
});
