// Shared by Eleventy's daily build and live lookups in the browser.
const endpoint = 'https://api.dallasurbanists.org/api/dallascitycouncil';

function officeContacts(entries, key) {
  if (!Array.isArray(entries)) return [];
  return entries.flatMap(entry => {
    const value = typeof entry?.[key] === 'string' ? entry[key].trim() : '';
    if (!value) return [];
    const label = (typeof entry.label === 'string' && entry.label.trim()) || 'District office';
    if (key === 'email') {
      if (!/^[^\s@?&#%,;:]+@[a-z0-9.-]+\.[a-z]+$/i.test(value)) return [];
      return [{ label, text: value, href: 'mailto:' + value }];
    }
    const digits = value.replace(/\D/g, '').replace(/^1(\d{10})$/, '$1');
    if (digits.length !== 10) return [];
    const text = digits.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    return [{ label, text, href: 'tel:+1' + digits }];
  });
}

// Never send the API's boundary geometry and research history down with the page.
export function directory(records) {
  if (!Array.isArray(records)) throw new Error('Invalid council response');
  const members = [];
  for (const row of records) {
    const name = typeof row?.name === 'string' && row.name.trim();
    const district = /^District (\d+)$/i.exec(row?.boundary?.districtName);
    if (!name || !district) continue;
    members.push({
      name,
      district: Number(district[1]),
      emails: officeContacts(row.emails, 'email'),
      phones: officeContacts(row.phones, 'phone'),
      website: /^https:\/\/(?:www\.)?dallascityhall\.com\//i.test(row.webpage_url)
        ? row.webpage_url : null,
    });
  }
  if (records.length && !members.length) throw new Error('Missing district data');
  return members.sort((a, b) => a.district - b.district);
}

export async function getCouncil(query = {}, signal = AbortSignal.timeout(30000)) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(query);
  const response = await fetch(url, { signal, credentials: 'omit', cache: 'no-store' });
  if (response.status === 404 && query.address) return [];
  if (!response.ok) throw new Error('Council service returned ' + response.status);
  return directory(await response.json());
}
