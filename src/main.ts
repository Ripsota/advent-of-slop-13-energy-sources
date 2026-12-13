import './style.css';
import {
  DAILY_CURVE,
  DAY_PRESETS,
  INITIAL_TOKENS,
  TUG_OF_WAR_ITEMS,
  type CurvePoint,
  type EnergyKind,
  type EnergyToken,
} from './data';
import { renderBrainChart } from './brainChart';
import { renderCurveChart } from './curveChart';

const appEl = document.querySelector<HTMLElement>('#app');
if (!appEl) throw new Error('Missing #app in index.html');
const app: HTMLElement = appEl;

interface AppState {
  tokens: EnergyToken[];
  activeIds: Set<string>;
  selectedTokenId: string;
  activePresetId: string | null;
  activeCurveIdx: number;
}

const defaultPreset = DAY_PRESETS[1]!; // Classic AuDHD Day

const state: AppState = {
  tokens: [...INITIAL_TOKENS],
  activeIds: new Set(defaultPreset.activeIds),
  selectedTokenId: 'special-interest',
  activePresetId: defaultPreset.id,
  activeCurveIdx: 4, // 8 PM Cozy Hyperfocus Hour
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getBatteryStats(): {
  activeFuels: EnergyToken[];
  activeDrains: EnergyToken[];
  fuelTotal: number;
  drainTotal: number;
  batteryPct: number;
} {
  const activeFuels = state.tokens.filter(
    (t) => t.kind === 'fuel' && state.activeIds.has(t.id)
  );
  const activeDrains = state.tokens.filter(
    (t) => t.kind === 'drain' && state.activeIds.has(t.id)
  );
  const fuelTotal = activeFuels.reduce((sum, t) => sum + t.power, 0);
  const drainTotal = activeDrains.reduce((sum, t) => sum + Math.abs(t.power), 0);
  // Baseline brain starts around 42% before fuels/drains
  const batteryPct = Math.max(4, Math.min(100, Math.round(42 + fuelTotal - drainTotal)));
  return { activeFuels, activeDrains, fuelTotal, drainTotal, batteryPct };
}

// Persistent containers
const shell = el('div', 'page-shell');
const presetStrip = el('div', 'preset-strip');
const moodBlurb = el('p', 'mood-blurb');
const brainWrap = el('div', 'brain-wrap');
const inspectorCard = el('aside', 'inspector-card');
const fuelStickers = el('div', 'sticker-wrap');
const drainStickers = el('div', 'sticker-wrap');
const curveHolder = el('div');
const curveNoteCard = el('div', 'curve-note-card');

function mountShell(): void {
  // 1. Hero + Mood Presets
  const hero = el('header', 'hero');
  const heroCopy = el('div', 'hero-copy');
  heroCopy.append(
    el('p', 'eyebrow', 'Day 13 · Inside the Neurospice Brain'),
    el('h1', '', 'Where an AuDHD Brain Gets Its Energy 🧠⚡'),
    el(
      'p',
      'subtitle',
      'Part ADHD spark engine, part autistic cozy core. Toggle fuels and sneaky drains below to see what charges the battery—and what secretly melts it!'
    )
  );
  hero.append(heroCopy, presetStrip);
  shell.append(hero);

  // 2. Main Interactive Brain Reactor Panel
  const reactorPanel = el('section', 'panel');
  const rHead = el('div', 'panel-head');
  const rTitle = el('div');
  rTitle.append(
    el('h2', '', 'The Neurospice Power Plant'),
    el(
      'p',
      'panel-sub',
      'Click any glowing fuel or spiky drain on the diagram to inspect the ADHD vs. Autism reaction.'
    )
  );
  rHead.append(rTitle);

  const reactorLayout = el('div', 'reactor-layout');
  reactorLayout.append(brainWrap, inspectorCard);
  reactorPanel.append(rHead, moodBlurb, reactorLayout);
  shell.append(reactorPanel);

  // 3. Fuel & Drain Sticker Mixer + Custom Adder
  const mixerPanel = el('section', 'panel');
  const mHead = el('div', 'panel-head');
  const mTitle = el('div');
  mTitle.append(
    el('h2', '', 'Mix Today’s Brain Inputs (Tap to Toggle!) 🎛️'),
    el(
      'p',
      'panel-sub',
      'Add fuels to power up the battery, turn on drains to test your resilience, or add your own personal triggers.'
    )
  );
  mHead.append(mTitle);

  const mixerGrid = el('div', 'mixer-grid');
  const fuelCol = el('div', 'mixer-col is-fuel');
  fuelCol.append(el('h3', '', '⚡ Energy Fuels (Charge Up)'), fuelStickers);
  const drainCol = el('div', 'mixer-col is-drain');
  drainCol.append(el('h3', '', '🪫 Energy Drains (Watch Out!)'), drainStickers);
  mixerGrid.append(fuelCol, drainCol);

  // Add-your-own custom fuel/drain form
  const customForm = el('form', 'custom-form');
  const lbl = el('label', '', '✨ Add yours:');
  lbl.setAttribute('for', 'custom-token-name');
  const nameInput = el('input');
  nameInput.type = 'text';
  nameInput.id = 'custom-token-name';
  nameInput.placeholder = 'e.g. "Cat sitting on keyboard" or "Grocery store music"';
  nameInput.maxLength = 38;

  const kindSelect = el('select');
  kindSelect.setAttribute('aria-label', 'Fuel or drain');
  const optFuel = el('option', '', '⚡ Fuel (+20%)');
  optFuel.value = 'fuel';
  const optDrain = el('option', '', '🪫 Drain (-20%)');
  optDrain.value = 'drain';
  kindSelect.append(optFuel, optDrain);

  const addBtn = el('button', 'custom-add-btn', '+ Toss into Brain');
  addBtn.type = 'submit';

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = nameInput.value.trim();
    if (!raw) return;
    const kind = kindSelect.value as EnergyKind;
    const newToken: EnergyToken = {
      id: `custom-${Date.now()}`,
      kind,
      emoji: kind === 'fuel' ? '🌟' : '💥',
      name: raw,
      power: kind === 'fuel' ? 20 : -20,
      adhdNote: kind === 'fuel' ? '+Personal dopamine hit!' : '-Steals focus fast',
      autismNote: kind === 'fuel' ? '+Personal comfort boost' : '-Sensory/routine tax',
      quips:
        kind === 'fuel'
          ? 'Custom personal recharge! Only your brain knows why this works so well.'
          : 'Custom sneaky drain! Instant spoon tax.',
      color: kind === 'fuel' ? '#10b981' : '#ef4444',
    };
    state.tokens.push(newToken);
    state.activeIds.add(newToken.id);
    state.selectedTokenId = newToken.id;
    state.activePresetId = null;
    nameInput.value = '';
    syncAll();
  });

  customForm.append(lbl, nameInput, kindSelect, addBtn);
  mixerPanel.append(mHead, mixerGrid, customForm);
  shell.append(mixerPanel);

  // 4. 24-Hour AuDHD Energy Rollercoaster
  const curvePanel = el('section', 'panel');
  const cHead = el('div', 'panel-head');
  const cTitle = el('div');
  cTitle.append(
    el('h2', '', 'The 24-Hour AuDHD Battery Rollercoaster 🎢'),
    el(
      'p',
      'panel-sub',
      'Hover or click any hour to compare how people think energy works vs. what the neurospice battery actually does.'
    )
  );
  cHead.append(cTitle);

  const curveLayout = el('div', 'curve-layout');
  const curveWrap = el('div', 'curve-wrap');
  const legend = el('div', 'curve-legend');
  for (const item of [
    { color: '#94a3b8', label: 'Expected "Normal" Energy' },
    { color: '#8b5cf6', label: 'Actual AuDHD Battery' },
  ]) {
    const sp = el('span');
    const dot = el('span', 'dot');
    dot.style.backgroundColor = item.color;
    sp.append(dot, document.createTextNode(item.label));
    legend.append(sp);
  }
  curveWrap.append(curveHolder, legend);
  curveLayout.append(curveWrap, curveNoteCard);
  curvePanel.append(cHead, curveLayout);
  shell.append(curvePanel);

  // 5. The AuDHD Tug-of-War
  const tugPanel = el('section', 'panel');
  const tHead = el('div', 'panel-head');
  const tTitle = el('div');
  tTitle.append(
    el('h2', '', 'Inside the Twin-Engine Brain: ADHD vs. Autism Tug-of-War 🎭'),
    el(
      'p',
      'panel-sub',
      'Why one brain can crave wild novelty and strict predictability at the exact same moment.'
    )
  );
  tHead.append(tTitle);

  const tugGrid = el('div', 'tug-grid');
  for (const item of TUG_OF_WAR_ITEMS) {
    const card = el('div', 'tug-card');
    const voices = el('div', 'tug-voices');
    const v1 = el('div', 'tug-voice adhd');
    v1.append(el('strong', '', '⚡ ADHD Spark'), document.createTextNode(item.adhdVoice));
    const v2 = el('div', 'tug-voice autism');
    v2.append(el('strong', '', '🧸 Autism Cozy'), document.createTextNode(item.autismVoice));
    voices.append(v1, v2);

    const treaty = el('p', 'tug-treaty');
    treaty.append(el('strong', '', '🤝 Peace Treaty: '), document.createTextNode(item.peaceTreaty));

    card.append(el('h3', '', item.topic), voices, treaty);
    tugGrid.append(card);
  }
  tugPanel.append(tHead, tugGrid);
  shell.append(tugPanel);

  app.replaceChildren(shell);
}

function updateCurve(idx: number, pt: CurvePoint): void {
  state.activeCurveIdx = idx;
  renderCurveChart(curveHolder, idx, updateCurve);

  curveNoteCard.replaceChildren(
    el('span', 'hour-pill', pt.hour),
    el('h3', '', pt.label),
    el('p', '', pt.note)
  );
  const cmp = el('div', 'curve-compare');
  const b1 = el('div', 'mini-box');
  b1.append(el('span', '', 'Expected'), el('strong', '', `${pt.typical}%`));
  const b2 = el('div', 'mini-box');
  b2.append(el('span', '', 'AuDHD Brain'), el('strong', '', `${pt.audhd}%`));
  cmp.append(b1, b2);
  curveNoteCard.append(cmp);
}

function syncAll(): void {
  // Presets Strip
  presetStrip.replaceChildren();
  for (const p of DAY_PRESETS) {
    const btn = el(
      'button',
      `preset-btn ${state.activePresetId === p.id ? 'is-active' : ''}`,
      p.label
    );
    btn.type = 'button';
    btn.addEventListener('click', () => {
      state.activePresetId = p.id;
      state.activeIds = new Set(p.activeIds);
      syncAll();
    });
    presetStrip.append(btn);
  }
  const randBtn = el('button', 'preset-btn is-random', '🎲 Random Day');
  randBtn.type = 'button';
  randBtn.addEventListener('click', () => {
    const next = new Set<string>();
    for (const tok of state.tokens) {
      if (Math.random() < 0.45) next.add(tok.id);
    }
    if (next.size === 0) next.add('special-interest');
    state.activeIds = next;
    state.activePresetId = null;
    syncAll();
  });
  presetStrip.append(randBtn);

  const stats = getBatteryStats();
  const activePreset = DAY_PRESETS.find((p) => p.id === state.activePresetId);
  if (activePreset) {
    moodBlurb.textContent = `${activePreset.emoji} ${activePreset.description}`;
  } else {
    moodBlurb.textContent =
      stats.batteryPct >= 75
        ? '✨ Custom Mix: Your brain is glowing! Keep protecting those sensory boundaries.'
        : stats.batteryPct <= 30
          ? '🫠 Custom Mix: Battery critically low—permission granted to ditch the Big Light and grab a cozy blanket.'
          : '⚖️ Custom Mix: Classic neurospice balancing act—add a fuel or unplug a sneaky drain!';
  }

  // Brain Reactor Chart
  renderBrainChart(brainWrap, {
    activeFuels: stats.activeFuels,
    activeDrains: stats.activeDrains,
    batteryPct: stats.batteryPct,
    fuelTotal: stats.fuelTotal,
    drainTotal: stats.drainTotal,
    selectedId: state.selectedTokenId,
    onSelectToken: (tok) => {
      state.selectedTokenId = tok.id;
      syncAll();
    },
  });

  // Token Inspector
  const selTok =
    state.tokens.find((t) => t.id === state.selectedTokenId) ?? state.tokens[0]!;
  const isOn = state.activeIds.has(selTok.id);

  const top = el('div', 'inspector-top');
  top.append(
    el('h3', 'inspector-title', `${selTok.emoji} ${selTok.name}`),
    el(
      'span',
      `inspector-badge ${selTok.kind === 'fuel' ? 'is-fuel' : 'is-drain'}`,
      selTok.kind === 'fuel' ? `+${selTok.power}%` : `${selTok.power}%`
    )
  );

  const twins = el('div', 'twin-notes');
  const adhdBox = el('div', 'twin-box is-adhd');
  adhdBox.append(el('span', '', '⚡ ADHD Side'), document.createTextNode(selTok.adhdNote));
  const autBox = el('div', 'twin-box is-autism');
  autBox.append(el('span', '', '🧸 Autism Side'), document.createTextNode(selTok.autismNote));
  twins.append(adhdBox, autBox);

  const toggleBtn = el(
    'button',
    'toggle-action-btn',
    isOn
      ? selTok.kind === 'fuel'
        ? 'Remove This Fuel'
        : 'Unplug This Drain ✨'
      : selTok.kind === 'fuel'
        ? 'Add This Fuel ⚡'
        : 'Trigger This Drain 🪫'
  );
  toggleBtn.type = 'button';
  toggleBtn.addEventListener('click', () => {
    if (state.activeIds.has(selTok.id)) state.activeIds.delete(selTok.id);
    else state.activeIds.add(selTok.id);
    state.activePresetId = null;
    syncAll();
  });

  inspectorCard.replaceChildren(
    top,
    el('p', 'inspector-quip', selTok.quips),
    twins,
    toggleBtn
  );

  // Mixer Stickers
  fuelStickers.replaceChildren();
  drainStickers.replaceChildren();
  for (const tok of state.tokens) {
    const active = state.activeIds.has(tok.id);
    const btn = el(
      'button',
      `sticker-btn ${active ? 'is-on' : ''} ${tok.kind === 'fuel' ? 'is-fuel' : 'is-drain'}`,
      `${tok.emoji} ${tok.name} (${tok.kind === 'fuel' ? `+${tok.power}` : tok.power})`
    );
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (state.activeIds.has(tok.id)) state.activeIds.delete(tok.id);
      else state.activeIds.add(tok.id);
      state.selectedTokenId = tok.id;
      state.activePresetId = null;
      syncAll();
    });
    if (tok.kind === 'fuel') fuelStickers.append(btn);
    else drainStickers.append(btn);
  }
}

mountShell();
syncAll();
updateCurve(state.activeCurveIdx, DAILY_CURVE[state.activeCurveIdx]!);
