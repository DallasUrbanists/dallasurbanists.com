import { getCouncil } from './CityCouncil.js';

const $ = selector => document.querySelector(selector);
const form = $('#street-address-form');
const address = $('#address');
const locate = $('#location');
const feedback = $('#feedback');
const result = $('#result');
const members = $('#members');
const filter = $('#filter');
const selection = $('#selection');
const all = $('#all');
const copy = $('#copy');
const dialog = $('dialog');

function contactLink(link, contact) {
  link.hidden = !contact;
  if (!contact) return;
  link.href = contact.href;
  link.title = contact.label;
  link.setAttribute('aria-label', contact.label + ', ' + contact.text);
  link.querySelector('span').textContent = contact.text;
}

function showOffice(member) {
  $('#office').textContent = member.name + ' · District ' + member.district;
  const contacts = $('#office-contacts');
  contacts.replaceChildren();
  for (const [type, entries] of [['email', member.emails], ['phone', member.phones]]) {
    for (const entry of entries) {
      const label = document.createElement('p');
      label.textContent = entry.label;
      const link = $('#member').content.querySelector('.' + type).cloneNode(true);
      contactLink(link, entry);
      contacts.append(label, link);
    }
  }
  if (!contacts.childElementCount) contacts.textContent = 'No office contacts listed.';
  const website = dialog.querySelector('.website');
  website.hidden = !member.website;
  if (member.website) website.href = member.website;
  dialog.showModal();
}

dialog.querySelector('button').onclick = () => dialog.close();

function card(member, selectable = false) {
  const item = $('#member').content.firstElementChild.cloneNode(true);
  // Eleventy adds an empty ID to the template's as-yet unnamed heading.
  item.querySelector('h3').removeAttribute('id');
  const { name, district, emails, phones } = member;
  item.querySelector('.district').textContent = 'District ' + district;
  const details = item.querySelector('.details');
  details.textContent = name;
  details.setAttribute('aria-label', name + ', District ' + district + ' office contacts');
  details.onclick = () => showOffice(member);

  // Portraits are keyed by person so a successor never inherits the old photo.
  const words = name.split(/\s+/);
  item.querySelector('.portrait span').textContent = words[0][0] + (words.length > 1 ? words.at(-1)[0] : '');
  const image = item.querySelector('img');
  image.onerror = () => image.remove();
  image.src = '/assets/citycouncil/people/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp';
  contactLink(item.querySelector('.email'), emails[0]);
  contactLink(item.querySelector('.phone'), phones[0]);

  if (selectable) {
    item.dataset.name = name.toLowerCase();
    item.dataset.district = district;
    const box = item.querySelector('input');
    box.setAttribute('aria-label', 'Select ' + name + ' for email');
    box.value = emails[0]?.text || '';
    box.disabled = !box.value;
    box.onchange = updateSelection;
    item.onclick = event => {
      if (!selection.hidden && !event.target.closest('input, a')) box.click();
    };
  }
  return item;
}

// An edit, a second search or a new location request invalidates older work,
// including a pending browser permission prompt.
let active;
function resetLookup() {
  active?.abort();
  active = null;
  feedback.textContent = '';
  result.hidden = true;
  result.querySelector('ul').replaceChildren();
}

function position() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      resolve({ lat: coords.latitude, lon: coords.longitude });
    }, reject, { timeout: 10000, maximumAge: 60000 });
  });
}

async function lookup(street) {
  resetLookup();
  const request = active = new AbortController();
  let locating = !street;
  feedback.textContent = locating ? 'Getting your location…' : 'Looking up your district…';
  try {
    const query = street ? { address: street } : await position();
    if (active !== request) return;
    locating = false;
    feedback.textContent = 'Looking up your district…';
    if (street && !/\bdallas\b/i.test(street)) query.address += ', Dallas, TX';
    const timer = setTimeout(() => request.abort(), 15000);
    const matches = await getCouncil(query, request.signal).finally(() => clearTimeout(timer));
    if (active !== request) return;
    if (!matches.length) {
      feedback.textContent = 'No Dallas district found. Try a full street address with ZIP code.';
      return;
    }
    feedback.textContent = '';
    const heading = $('#result-heading');
    heading.textContent = matches.length === 1 ? 'Your council member' : 'Matching council members';
    result.querySelector('ul').replaceChildren(...matches.map(member => card(member)));
    result.hidden = false;
    heading.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest' });
  } catch {
    if (active === request) {
      feedback.textContent = locating
        ? 'Location unavailable. Enter your street address instead.'
        : 'We couldn’t reach the council service. Try again or use the directory below.';
    }
  }
}

form.hidden = false;
form.onsubmit = event => {
  event.preventDefault();
  if (!address.value.trim()) {
    address.value = '';
    address.reportValidity();
    return;
  }
  lookup(address.value.trim());
};
address.oninput = resetLookup;
locate.hidden = !navigator.geolocation;
locate.onclick = () => {
  address.value = '';
  lookup();
};
result.querySelector('button').onclick = () => {
  resetLookup();
  address.focus();
  address.select();
};

function boxes(selector = '') {
  return [...members.querySelectorAll(selector + ' input[type=checkbox]:enabled')];
}

function updateSelection() {
  const visible = boxes('li:not([hidden])');
  const checked = visible.filter(box => box.checked).length;
  all.disabled = !visible.length;
  all.checked = checked > 0 && checked === visible.length;
  all.indeterminate = checked > 0 && !all.checked;
  const count = boxes().filter(box => box.checked).length;
  $('#count').textContent = count + ' selected';
  copy.disabled = !count;
  $('#copy-feedback').textContent = '';
}

function setSelecting(enabled) {
  selection.hidden = !enabled;
  $('#choose').setAttribute('aria-pressed', enabled);
  for (const item of members.children) {
    const box = item.querySelector('input');
    box.hidden = !enabled;
    box.checked = false;
    item.querySelector('.chevron').toggleAttribute('hidden', enabled);
    item.querySelector('.details').disabled = enabled;
  }
  updateSelection();
}

$('#choose').onclick = () => setSelecting(selection.hidden);
$('#done').onclick = () => {
  setSelecting(false);
  $('#choose').focus();
};
all.onchange = () => {
  for (const box of boxes('li:not([hidden])')) box.checked = all.checked;
  updateSelection();
};
copy.onclick = async () => {
  const emails = new Set(boxes().filter(box => box.checked).map(box => box.value));
  const summary = $('#copy-feedback');
  try {
    await navigator.clipboard.writeText([...emails].join(', '));
    summary.textContent = emails.size === 1 ? 'Email copied.' : 'Emails copied.';
  } catch {
    summary.textContent = 'Copy these addresses manually. ' + [...emails].join(', ');
  }
};

filter.oninput = () => {
  const term = filter.value.trim().toLowerCase();
  const number = term.match(/^(?:district\s*|d)?0*(\d+)$/);
  let shown = 0;
  for (const item of members.children) {
    const { name, district } = item.dataset;
    item.hidden = number ? district !== number[1] : !(name + ' district ' + district).includes(term);
    if (!item.hidden) shown++;
  }
  $('#filter-count').textContent = shown ? shown + (shown === 1 ? ' member' : ' members') : '';
  $('#directory-status').textContent = shown ? '' : 'No matches. Try another name or district number.';
  updateSelection();
};

async function loadDirectory() {
  const status = $('#directory-status');
  $('#retry').hidden = true;
  try {
    let roster = JSON.parse(members.dataset.members || '[]');
    if (!roster.length) {
      status.textContent = 'Loading the council directory…';
      roster = await getCouncil();
    }
    if (!roster.length) throw new Error('Empty directory');
    members.replaceChildren(...roster.map(member => card(member, true)));
    $('#filters').hidden = false;
    filter.oninput();
  } catch {
    status.textContent = 'The directory is unavailable. Try again or visit the City Hall directory below.';
    $('#retry').hidden = false;
  }
}

$('#retry').onclick = loadDirectory;
loadDirectory();
