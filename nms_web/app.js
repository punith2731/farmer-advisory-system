const $ = (selector) => document.querySelector(selector);
const svgNS = 'http://www.w3.org/2000/svg';

let networkState = null;
let busy = false;
let autoRunning = false;

const sourceSelect = $('#source-select');
const destinationSelect = $('#destination-select');
const payloadInput = $('#payload-input');
const startButton = $('#start-button');
const stepButton = $('#step-button');
const runButton = $('#run-button');
const resetButton = $('#reset-button');
const deviceFilter = $('#device-filter');

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(svgNS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    method: options.method || 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The simulation could not complete that action.');
  return data;
}

function toast(message, type = '') {
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  const dot = document.createElement('i');
  const text = document.createElement('span');
  text.textContent = message;
  item.append(dot, text);
  $('#toast-region').appendChild(item);
  window.setTimeout(() => item.remove(), 3400);
}

function setBusy(value) {
  busy = value;
  renderControls();
}

function setupSelectors() {
  if (!networkState || sourceSelect.options.length) return;
  networkState.subscribers.forEach((node, index) => {
    const sourceOption = new Option(node, node, false, index === 0);
    const destinationOption = new Option(node, node, false, index === Math.min(3, networkState.subscribers.length - 1));
    sourceSelect.add(sourceOption);
    destinationSelect.add(destinationOption);
  });
  networkState.devices.forEach((device) => deviceFilter.add(new Option(device.id, device.id)));
}

function renderStats() {
  const stats = networkState.stats;
  $('#stat-packets').textContent = stats.packets;
  $('#stat-hops').textContent = stats.hops;
  $('#stat-delivery').textContent = `${stats.deliveryRate}%`;
  $('#stat-records').textContent = stats.records;
  $('#active-nodes').textContent = stats.activeNodes;
  $('#packet-trend').textContent = stats.packets ? `${stats.packets - stats.delivered} in progress · ${stats.delivered} complete` : 'Waiting for traffic';
  $('#delivery-detail').textContent = `${stats.delivered} packet${stats.delivered === 1 ? '' : 's'} delivered`;
}

function drawTopology() {
  const points = networkState.cell.vertices.map((point) => `${point.x},${point.y}`).join(' ');
  $('#cell-polygon').setAttribute('points', points);

  const centre = networkState.cell.centre;
  const innerPoints = networkState.cell.vertices.map((point) => {
    const scale = 0.89;
    return `${centre.x + (point.x - centre.x) * scale},${centre.y + (point.y - centre.y) * scale}`;
  }).join(' ');
  $('#cell-inner').setAttribute('points', innerPoints);

  const neighborLayer = $('#neighbor-cells');
  neighborLayer.replaceChildren();
  [[-402, 0], [402, 0], [-201, -348], [201, -348], [-201, 348], [201, 348]].forEach(([dx, dy]) => {
    neighborLayer.appendChild(svgElement('polygon', {
      points,
      transform: `translate(${dx} ${dy})`,
      fill: 'none',
      stroke: '#7282c3',
      'stroke-width': '1.2',
    }));
  });

  const devices = Object.fromEntries(networkState.devices.map((device) => [device.id, device]));
  const connections = $('#connection-layer');
  connections.replaceChildren();
  networkState.connections.forEach(([from, to]) => {
    connections.appendChild(svgElement('line', {
      x1: devices[from].x,
      y1: devices[from].y,
      x2: devices[to].x,
      y2: devices[to].y,
      class: 'network-link',
    }));
  });

  const activeLayer = $('#active-hop-layer');
  activeLayer.replaceChildren();
  if (networkState.lastHop) {
    const [from, to] = networkState.lastHop;
    activeLayer.appendChild(svgElement('line', {
      x1: devices[from].x,
      y1: devices[from].y,
      x2: devices[to].x,
      y2: devices[to].y,
      class: 'active-hop',
    }));
  }

  const deviceLayer = $('#device-layer');
  deviceLayer.replaceChildren();
  networkState.devices.forEach((device) => {
    deviceLayer.appendChild(device.kind === 'antenna' ? drawAntenna(device) : drawNode(device));
  });

  const packetLayer = $('#packet-layer');
  packetLayer.replaceChildren();
  const packet = networkState.packet;
  if (packet) {
    const device = devices[packet.currentDevice];
    const group = svgElement('g', { transform: `translate(${device.x} ${device.y})`, 'aria-label': `${packet.id} at ${device.id}` });
    group.appendChild(svgElement('circle', { r: 17, class: 'packet-ring' }));
    group.appendChild(svgElement('circle', { r: 5.5, class: 'packet-dot' }));
    const label = svgElement('text', { x: 0, y: -23, class: 'packet-label' });
    label.textContent = packet.id;
    group.appendChild(label);
    packetLayer.appendChild(group);
  }
}

function drawNode(device) {
  const isCurrent = networkState.packet?.currentDevice === device.id;
  const group = svgElement('g', {
    class: `node-device${isCurrent ? ' active' : ''}`,
    transform: `translate(${device.x} ${device.y})`,
    'aria-label': `${device.label}, ${device.records} recording entries`,
  });
  group.appendChild(svgElement('circle', { r: 29, class: 'node-halo' }));
  group.appendChild(svgElement('circle', { r: 19, class: 'node-ring' }));
  group.appendChild(svgElement('circle', { cx: 0, cy: -2, r: 3.3, class: 'node-core' }));
  group.appendChild(svgElement('path', { d: 'M-7 8c1.3-5.5 12.7-5.5 14 0', stroke: '#8be8eb', 'stroke-width': '1.25', fill: 'none' }));
  const id = svgElement('text', { x: 0, y: 40, class: 'device-id' });
  id.textContent = device.id;
  const sub = svgElement('text', { x: 0, y: 51, class: 'device-sub' });
  sub.textContent = `${device.records} RECORD${device.records === 1 ? '' : 'S'}`;
  group.append(id, sub);
  return group;
}

function drawAntenna(device) {
  const group = svgElement('g', { transform: `translate(${device.x} ${device.y})`, 'aria-label': 'Central base station BS-01' });
  group.appendChild(svgElement('circle', { r: 56, class: 'base-halo pulse' }));
  group.appendChild(svgElement('circle', { r: 38, class: 'base-halo' }));
  group.appendChild(svgElement('rect', { x: -25, y: -24, width: 50, height: 50, rx: 14, class: 'base-box' }));
  group.appendChild(svgElement('path', { d: 'M0-13v27M-8 14h16M-5 5 0-10 5 5', class: 'base-line' }));
  group.appendChild(svgElement('circle', { cx: 0, cy: -12, r: 3, class: 'base-dot' }));
  group.appendChild(svgElement('path', { d: 'M-7-12c0-4 3-7 7-7m7 7c0-4-3-7-7-7M-12-12c0-7 5-12 12-12m12 12c0-7-5-12-12-12', class: 'radio-wave' }));
  const id = svgElement('text', { x: 0, y: 42, class: 'device-id' });
  id.textContent = 'BS-01';
  const sub = svgElement('text', { x: 0, y: 53, class: 'device-sub' });
  sub.textContent = `${device.records} RECORD${device.records === 1 ? '' : 'S'}`;
  group.append(id, sub);
  return group;
}

function renderControls() {
  if (!networkState) return;
  const packet = networkState.packet;
  const canMove = Boolean(packet && !packet.complete && !busy);
  const transmissionActive = Boolean(packet && !packet.complete);

  startButton.disabled = busy || transmissionActive;
  stepButton.disabled = !canMove || autoRunning;
  runButton.disabled = !canMove || autoRunning;
  sourceSelect.disabled = busy || transmissionActive;
  destinationSelect.disabled = busy || transmissionActive;
  payloadInput.disabled = busy || transmissionActive;

  const source = packet?.source || sourceSelect.value;
  const destination = packet?.destination || destinationSelect.value;
  $('#route-source').textContent = source || 'SRC';
  $('#route-base').textContent = 'BS';
  $('#route-destination').textContent = destination || 'DST';
  $('#route-summary').textContent = source && destination ? `${source} → BS-01 → ${destination}` : 'Select two nodes';

  const position = packet?.position || 0;
  $('#route-source').classList.toggle('active', Boolean(packet));
  $('#route-base').classList.toggle('active', Boolean(packet && position >= 1));
  $('#route-destination').classList.toggle('active', Boolean(packet && position >= 2));
  $('#progress-line').style.width = position === 2 ? 'calc(100% - 20px)' : `${position * 48}%`;

  let phase = 'READY';
  if (autoRunning) phase = 'AUTO RUN';
  else if (packet?.complete) phase = 'DELIVERED';
  else if (packet) phase = position === 0 ? 'QUEUED' : `HOP ${position} / 2`;
  $('#phase-badge').textContent = phase;

  const packetCard = $('#packet-card');
  packetCard.replaceChildren();
  if (!packet) {
    const empty = document.createElement('div');
    empty.className = 'packet-empty';
    empty.innerHTML = '<svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg><div><strong>No active packet</strong><span>Create a packet to begin the demonstration.</span></div>';
    packetCard.appendChild(empty);
  } else {
    const active = document.createElement('div');
    active.className = 'packet-active';
    const symbol = document.createElement('span');
    symbol.className = 'packet-symbol';
    symbol.textContent = packet.id.replace('PKT-', 'P');
    const copy = document.createElement('div');
    const id = document.createElement('strong');
    id.textContent = `${packet.id} · ${packet.currentDevice}`;
    const payload = document.createElement('span');
    payload.textContent = packet.payload;
    payload.title = packet.payload;
    copy.append(id, payload);
    const status = document.createElement('b');
    status.className = packet.complete ? 'delivered' : '';
    status.textContent = packet.status.toUpperCase();
    active.append(symbol, copy, status);
    packetCard.appendChild(active);
  }
}

function renderTable() {
  const filter = deviceFilter.value || 'ALL';
  const entries = filter === 'ALL' ? networkState.entries : networkState.tables[filter] || [];
  const body = $('#recording-body');
  body.replaceChildren();
  $('#row-count').textContent = `· ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`;
  $('#export-button').disabled = entries.length === 0;

  if (!entries.length) {
    const row = document.createElement('tr');
    row.className = 'empty-row';
    row.innerHTML = '<td colspan="8"><div><svg viewBox="0 0 24 24"><path d="M7 3h10l3 3v15H4V3h3Zm2 5h6m-6 4h6m-6 4h4"/></svg><strong>No recording entries yet</strong><span>Packet movements will appear here in real time.</span></div></td>';
    body.appendChild(row);
    return;
  }

  [...entries].reverse().forEach((entry) => {
    const row = document.createElement('tr');
    const values = [
      entry.sequence,
      entry.time,
      entry.packet_id,
      entry.recorded_by,
      entry.event,
      entry.movement,
      entry.status,
      entry.detail,
    ];
    values.forEach((value, index) => {
      const cell = document.createElement('td');
      if (index === 4) {
        const badge = document.createElement('span');
        badge.className = `event-badge ${String(value).toLowerCase()}`;
        badge.textContent = value;
        cell.appendChild(badge);
      } else if (index === 6) {
        const badge = document.createElement('span');
        badge.className = `status-badge ${String(value).toLowerCase()}`;
        badge.textContent = value;
        cell.appendChild(badge);
      } else {
        cell.textContent = value;
      }
      if (index === 7) {
        cell.className = 'detail-cell';
        cell.title = value;
      }
      row.appendChild(cell);
    });
    body.appendChild(row);
  });
}

function render() {
  setupSelectors();
  renderStats();
  drawTopology();
  renderControls();
  renderTable();
  $('#character-count').textContent = `${payloadInput.value.length} / 120`;
}

async function startTransmission() {
  if (sourceSelect.value === destinationSelect.value) {
    toast('Choose two different subscriber nodes.', 'error');
    return;
  }
  if (!payloadInput.value.trim()) {
    toast('Enter an information payload first.', 'error');
    payloadInput.focus();
    return;
  }
  setBusy(true);
  try {
    networkState = await api('/api/start', {
      method: 'POST',
      body: { source: sourceSelect.value, destination: destinationSelect.value, payload: payloadInput.value },
    });
    toast(`${networkState.packet.id} queued at ${networkState.packet.source}.`, 'success');
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    setBusy(false);
    render();
  }
}

async function moveOneHop(silent = false) {
  if (busy || !networkState.packet || networkState.packet.complete) return;
  setBusy(true);
  try {
    const previous = networkState.packet.currentDevice;
    networkState = await api('/api/step', { method: 'POST' });
    const current = networkState.packet.currentDevice;
    if (!silent) toast(`${previous} → ${current}: recording tables updated.`, networkState.packet.complete ? 'success' : '');
  } catch (error) {
    toast(error.message, 'error');
    autoRunning = false;
  } finally {
    setBusy(false);
    render();
  }
}

async function autoRun() {
  if (autoRunning || !networkState.packet || networkState.packet.complete) return;
  autoRunning = true;
  renderControls();
  while (networkState.packet && !networkState.packet.complete && autoRunning) {
    await moveOneHop(true);
    if (!networkState.packet.complete) await new Promise((resolve) => window.setTimeout(resolve, 850));
  }
  autoRunning = false;
  renderControls();
  if (networkState.packet?.complete) toast(`${networkState.packet.id} delivered. Audit trail is complete.`, 'success');
}

async function resetExperiment() {
  autoRunning = false;
  setBusy(true);
  try {
    networkState = await api('/api/reset', { method: 'POST' });
    deviceFilter.value = 'ALL';
    toast('Experiment reset. The H-01 topology remains connected.');
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    setBusy(false);
    render();
  }
}

function exportCsv() {
  const filter = deviceFilter.value || 'ALL';
  const entries = filter === 'ALL' ? networkState.entries : networkState.tables[filter] || [];
  if (!entries.length) return;
  const headers = ['Sequence', 'Time UTC', 'Packet', 'Recorded by', 'Event', 'From', 'To', 'Status', 'Detail'];
  const rows = entries.map((entry) => [entry.sequence, entry.time, entry.packet_id, entry.recorded_by, entry.event, entry.from_device, entry.to_device, entry.status, entry.detail]);
  const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const content = [headers, ...rows].map((row) => row.map(quote).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `hexacell-recording-${filter.toLowerCase()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  toast('Recording table exported as CSV.', 'success');
}

startButton.addEventListener('click', startTransmission);
stepButton.addEventListener('click', () => moveOneHop(false));
runButton.addEventListener('click', autoRun);
resetButton.addEventListener('click', resetExperiment);
deviceFilter.addEventListener('change', renderTable);
$('#export-button').addEventListener('click', exportCsv);
$('#swap-button').addEventListener('click', () => {
  const source = sourceSelect.value;
  sourceSelect.value = destinationSelect.value;
  destinationSelect.value = source;
  renderControls();
});
sourceSelect.addEventListener('change', renderControls);
destinationSelect.addEventListener('change', renderControls);
payloadInput.addEventListener('input', () => { $('#character-count').textContent = `${payloadInput.value.length} / 120`; });
$('#fit-button').addEventListener('click', () => {
  $('#network-svg').style.transform = 'scale(.92)';
  window.setTimeout(() => { $('#network-svg').style.transform = ''; }, 500);
});

(async function initialise() {
  try {
    networkState = await api('/api/state');
    render();
  } catch (error) {
    toast(`Cannot reach the Python simulation: ${error.message}`, 'error');
  }
})();
