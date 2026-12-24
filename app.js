'use strict';
const mapBase = 'https://gta6.fbritoferreira.com/';
const missionFeed = 'https://gtatown.com/creators/data/missions.json';
const $ = id => document.getElementById(id);
const fields = ['chapter','disclosure','character','reward','district','sort','completed','missable','tracked','gallery'];
const storageKey = 'leonida-explorer-v3';
const pageSize = 30;
let catalog = [], missions = [], mode = 'optional', category = '', limit = pageSize, origin;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const completed = new Set(Array.isArray(saved.completed) ? saved.completed : []);
const tracked = new Set(Array.isArray(saved.tracked) ? saved.tracked : []);
const categories = ['Clothing','Tattoos','Hair & beauty','Accessories','Vehicles','Collectibles','Mysteries','Encounters','Locations','Cash & loot','Activities','Missions'];

function el(tag, text, className) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function link(text, href) {
  const item = el('a',text);
  item.href = href;
  item.target = '_blank';
  item.rel = 'noopener';
  return item;
}
function button(text, action) {
  const item = el('button',text);
  item.type = 'button';
  item.onclick = action;
  return item;
}
function persist() {
  const preferences = Object.fromEntries(fields.map(id => {
    const input = $(id);
    return [id,input.type === 'checkbox' ? input.checked : input.value];
  }));
  try { localStorage.setItem(storageKey,JSON.stringify({mode,preferences,completed:[...completed],tracked:[...tracked]})); } catch {}
}
function update() {
  limit = pageSize;
  if ($('details').open) $('details').close();
  persist();
  render();
}
function allowedByProgress(row, chapter, disclosure) {
  if (disclosure === 'all') return true;
  if (row.last && chapter > row.last && disclosure === 'strict') return false;
  if (row.anyChapter) return chapter > 0;
  if (!row.chapter) return disclosure === 'unknown';
  if (row.chapter > chapter) return false;
  if (row.source === 'mission' && row.chapter === chapter) return disclosure !== 'strict';
  return true;
}
function compare(a,b,sort) {
  const name = () => a.name.localeCompare(b.name);
  if (sort === 'name') return name();
  if (sort === 'price') return (a.price ?? Infinity) - (b.price ?? Infinity) || name();
  if (sort === 'chapter') return (a.chapter ?? Infinity) - (b.chapter ?? Infinity) || (a.order ?? Infinity) - (b.order ?? Infinity) || name();
  if (sort === 'near' && origin) {
    const distance = row => Math.hypot(row.x-origin.x,row.y-origin.y);
    return distance(a)-distance(b) || name();
  }
  return 0;
}
function render() {
  const chapter = Number($('chapter').value);
  const disclosure = $('disclosure').value;
  const district = $('district').value;
  const character = $('character').value;
  const reward = $('reward').value;
  const sort = $('sort').value;
  const terms = $('query').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rows = [...catalog,...missions].filter(row => {
    if (mode === 'story' && !row.story || mode === 'optional' && row.story) return false;
    if (!allowedByProgress(row,chapter,disclosure)) return false;
    if (category && row.cat !== category || district && row.district !== district) return false;
    if (character && row.character !== character && row.character !== 'Both' || reward && row.reward !== reward) return false;
    if ($('completed').checked && completed.has(row.id) || $('missable').checked && !row.missable) return false;
    if ($('tracked').checked && !tracked.has(row.id) || $('gallery').checked && !row.photo && !row.preview) return false;
    if (sort === 'near' && origin && !row.pin) return false;
    const search = [row.name,row.label,row.cat,row.district,row.shops].join(' ').toLowerCase();
    return terms.every(term => search.includes(term));
  }).sort((a,b) => compare(a,b,sort));
  const status = rows.length ? rows.length.toLocaleString()+' results' :
    disclosure === 'strict' ? 'No verified results for this progress and filter selection. Choose “Include unverified unlocks” to browse community discoveries.' : 'No matches. Adjust your filters or search.';
  $('status').textContent = status;
  $('results').replaceChildren(...rows.slice(0,limit).map(makeCard));
  $('more').hidden = rows.length <= limit;
  $('near-note').hidden = sort !== 'near';
  $('near-note').textContent = origin ? 'Sorted by distance from your selected in-game location.' : 'Open a location and choose “Use as my in-game location” to sort by distance.';
}
function numberPrice(value) { return '$'+Number(value).toLocaleString('en-US'); }
function makeCard(row) {
  const card = el('article');
  const tag = [row.label,row.district].filter(Boolean).join(' · ');
  card.append(el('div',tag,'tag'),el('h2',row.name));
  const metadata = [
    row.character,
    row.chapter ? 'Chapter '+row.chapter : row.anyChapter ? 'Any chapter' : '',
    row.price != null ? numberPrice(row.price) : '',
    row.edition === 'ultimate' ? 'Ultimate Edition' : ''
  ].filter(Boolean);
  if (metadata.length) card.append(el('p',metadata.join(' · '),'muted'));
  if (row.missable) card.append(el('p','Reported missable','warn'));
  if ($('gallery').checked && row.pin) card.append(pinMap(row));
  if (row.preview) card.append(link('Item preview source ↗',row.preview));
  else if (row.photo) card.append(el('p','Location screenshot available via map','muted'));
  if (row.source === 'mission') card.append(link('Data: GTA Town',row.url));
  const controls = el('div',undefined,'row');
  controls.append(button(row.pin ? 'Reveal location' : 'Details',() => openDetail(row)));
  const found = button(completed.has(row.id) ? '✓ Found' : 'Mark found',() => toggleSaved(completed,row.id));
  found.setAttribute('aria-pressed',String(completed.has(row.id)));
  controls.append(found);
  card.append(controls);
  return card;
}
function toggleSaved(collection,id) {
  if (collection.has(id)) collection.delete(id);
  else collection.add(id);
  persist();
  render();
}
function openDetail(row) {
  const body = $('detail-body');
  body.replaceChildren(el('h2',row.name),el('p',row.label,'tag'));
  if (row.missable) body.append(el('p',row.last ? 'Missable after Chapter '+row.last : 'Reported missable. Check the source for its cutoff.','warn'));
  if (row.shops) body.append(el('p','Game shop menus — '+row.shops.split(', ').join(' · ')));
  if (row.price != null) body.append(el('p','Catalog price — '+numberPrice(row.price)));
  if (row.source === 'mission') body.append(link('Data: GTA Town',row.url));
  if (row.source === 'wardrobe') body.append(link('Kerosene wardrobe data','https://kerosene.gg/research/database/wardrobe/'));
  if (row.preview) body.append(el('p'));
  if (row.preview) body.lastElementChild.append(link('Open the style and its available previews ↗',row.preview));
  if (row.cat === 'Mysteries') {
    const track = button(tracked.has(row.id) ? 'Untrack mystery' : 'Track mystery',() => {
      toggleSaved(tracked,row.id);
      track.textContent = tracked.has(row.id) ? 'Untrack mystery' : 'Track mystery';
    });
    body.append(track);
  }
  if (row.pin) appendMap(body,row);
  if (row.detail) {
    const details = el('details');
    details.append(el('summary','Reveal source notes (may contain spoilers)'),el('p',row.detail));
    body.append(details);
  }
  $('details').showModal();
}
function pinMap(row) {
  const width = 124, height = 76;
  const fragment = document.createElementNS('http://www.w3.org/2000/svg','svg');
  fragment.classList.add('map');
  fragment.setAttribute('viewBox',`${row.x-width/2} ${row.y-height/2} ${width} ${height}`);
  fragment.setAttribute('role','img');
  fragment.setAttribute('aria-label','In-game map pin for '+row.name);
  const coast = document.createElementNS(fragment.namespaceURI,'image');
  coast.setAttribute('href','coast.svg');
  coast.setAttribute('width','1024');
  coast.setAttribute('height','1024');
  const pin = document.createElementNS(fragment.namespaceURI,'circle');
  for (const [key,value] of Object.entries({cx:row.x,cy:row.y,r:2.3,fill:'#ff97c8',stroke:'#171933','stroke-width':.7})) pin.setAttribute(key,value);
  fragment.append(coast,pin);
  return fragment;
}
function appendMap(body,row) {
  body.append(pinMap(row),el('p',`${row.district || 'Unlisted district'} · Map coordinates ${row.x}, ${row.y} · Community placement`,'muted'));
  const attrs = new URLSearchParams({embed:'1',id:row.pin,kinds:row.kind,labels:'0'});
  const show = button(row.photo ? 'Open interactive map and location photo' : 'Open interactive map',() => {
    const frame = el('iframe');
    frame.title = 'Open GTA 6 Map — '+row.name;
    frame.src = mapBase+'?'+attrs;
    frame.referrerPolicy = 'no-referrer';
    show.replaceWith(frame);
  });
  const near = button('Use as my in-game location',() => {
    origin = row;
    $('sort').value = 'near';
    $('district').value = '';
    update();
  });
  const attribution = el('p',undefined,'muted');
  attribution.append(link('Map and location media — Open GTA 6 Map',mapBase+'?id='+encodeURIComponent(row.pin)));
  body.append(el('p','The external map can show additional locations and spoilers.','muted'),show,near,attribution);
  if (row.photoSource) {
    const source = el('p');
    source.append(link('Open the original location screenshot ↗',row.photoSource));
    body.append(source);
  }
}
function setup() {
  if (['all','story','optional'].includes(saved.mode)) mode = saved.mode;
  for (const id of fields) {
    const input = $(id);
    if (id !== 'district' && id !== 'sort') restore(id);
    input.addEventListener('change',update);
  }
  $('query').addEventListener('input',update);
  for (const tab of $('modes').querySelectorAll('button')) {
    tab.setAttribute('aria-pressed',String(tab.value === mode));
    tab.onclick = () => {
      mode = tab.value;
      if (mode === 'story') setCategory('');
      for (const other of $('modes').querySelectorAll('button')) other.setAttribute('aria-pressed',String(other === tab));
      update();
    };
  }
  for (const name of ['',...categories]) {
    const tab = button(name || 'All categories',() => { setCategory(name); update(); });
    tab.value = name;
    $('categories').append(tab);
  }
  setCategory('');
  $('more').onclick = () => { limit += pageSize; render(); };
  $('details').addEventListener('close',() => $('detail-body').replaceChildren());
}
function setCategory(name) {
  category = name;
  for (const tab of $('categories').querySelectorAll('button')) tab.setAttribute('aria-pressed',String(tab.value === name));
}
function restore(id) {
  const value = saved.preferences?.[id];
  const field = $(id);
  if (field.type === 'checkbox') field.checked = value === true;
  else if ([...field.options].some(option => option.value === value)) field.value = value;
}
async function getJSON(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw new Error('HTTP '+response.status);
  return response.json();
}
async function load() {
  setup();
  const local = getJSON('catalog.json').then(rows => {
    catalog = rows;
    const districts = [...new Set(rows.map(row => row.district).filter(Boolean))].sort();
    for (const district of districts) $('district').add(new Option(district,district));
    restore('district');
    if (saved.preferences?.sort !== 'near') restore('sort');
    render();
  }).catch(() => { $('status').textContent = 'Local catalog failed to load. Open the site through GitHub Pages or a local web server.'; });
  const live = getJSON(missionFeed).then(data => {
    const stamp = Date.parse(data.updated);
    if (!Number.isFinite(stamp) || Date.now()-stamp > 30*86400000) throw new Error('Mission feed is stale');
    missions = data.entries.flatMap(entry => {
      const match = /^(Side: )?Chapter ([1-5])\b/.exec(entry.chapter || '');
      const anyChapter = /^Side: any chapter\b/i.test(entry.chapter || '');
      if (!match && !anyChapter) return [];
      const url = new URL(entry.url);
      if (url.origin !== 'https://gtatown.com') return [];
      const story = Boolean(match && !match[1]);
      const label = story ? entry.chapter.endsWith('(story task)') ? 'Main story objective' : 'Main story mission' : 'Side mission';
      const character = {jason:'Jason',lucia:'Lucia',both:'Both',either:'Both'}[entry.protagonist];
      return [{id:'mission:'+entry.slug,name:entry.name,detail:entry.summary,cat:'Missions',label,story,character,chapter:match ? Number(match[2]) : null,anyChapter,order:entry.order,url:url.href,source:'mission'}];
    });
  }).catch(() => {
    $('mission-status').textContent = 'Live mission guide unavailable. Location and wardrobe records are still available.';
    $('mission-status').append(' ',link('GTA Town mission guide ↗','https://gtatown.com/track/missions'));
  });
  await Promise.allSettled([local,live]);
  if (catalog.length) render();
}
load();
