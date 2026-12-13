import type { EnergyToken } from './data';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  textContent?: string
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    node.setAttribute(key, String(val));
  }
  if (textContent !== undefined) {
    node.textContent = textContent;
  }
  return node;
}

function cubicRibbon(
  x1: number,
  y1Top: number,
  y1Bot: number,
  x2: number,
  y2Top: number,
  y2Bot: number
): string {
  const mx = (x1 + x2) / 2;
  return [
    `M ${x1} ${y1Top}`,
    `C ${mx} ${y1Top}, ${mx} ${y2Top}, ${x2} ${y2Top}`,
    `L ${x2} ${y2Bot}`,
    `C ${mx} ${y2Bot}, ${mx} ${y1Bot}, ${x1} ${y1Bot}`,
    'Z',
  ].join(' ');
}

function cubicCenter(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

function addPulse(
  parent: SVGGElement,
  pathD: string,
  color: string,
  durSec: number,
  delaySec: number
): void {
  const c = el('circle', { r: 3.6, fill: color, opacity: '0.92' });
  c.append(
    el('animateMotion', {
      path: pathD,
      dur: `${durSec.toFixed(2)}s`,
      begin: `${delaySec.toFixed(2)}s`,
      repeatCount: 'indefinite',
    })
  );
  parent.append(c);
}

export interface BrainRenderOptions {
  activeFuels: EnergyToken[];
  activeDrains: EnergyToken[];
  batteryPct: number;
  fuelTotal: number;
  drainTotal: number;
  selectedId: string | null;
  onSelectToken: (token: EnergyToken) => void;
}

export function renderBrainChart(
  container: HTMLElement,
  {
    activeFuels,
    activeDrains,
    batteryPct,
    fuelTotal,
    drainTotal,
    selectedId,
    onSelectToken,
  }: BrainRenderOptions
): void {
  const width = 980;
  const height = 430;
  const svg = el('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'brain-svg',
    role: 'img',
    'aria-label': `AuDHD Neurospice Brain Reactor at ${batteryPct}% battery`,
  });

  // Column Labels
  svg.append(
    el('text', { x: 20, y: 24, class: 'diag-header is-fuel' }, '⚡ WHAT POWERS IT (TAP TO INSPECT)'),
    el('text', { x: 490, y: 24, 'text-anchor': 'middle', class: 'diag-header' }, '🧠 NEUROSPICE REACTOR'),
    el('text', { x: 960, y: 24, 'text-anchor': 'end', class: 'diag-header is-drain' }, '🪫 WHAT DRAINS IT (TAP TO INSPECT)')
  );

  const ribbonLayer = el('g');
  const pulseLayer = el('g');
  const nodeLayer = el('g');
  svg.append(ribbonLayer, pulseLayer, nodeLayer);

  const brainCx = 490;
  const brainCy = 186;
  const brainLeftX = 368;
  const brainRightX = 612;

  // Left side: Active Fuels
  const fuelX = 18;
  const fuelW = 242;
  const topY = 44;
  const maxListH = 366;

  if (activeFuels.length === 0) {
    nodeLayer.append(
      el('rect', {
        x: fuelX,
        y: 168,
        width: fuelW,
        height: 64,
        rx: 14,
        fill: '#f0fdf4',
        stroke: '#16a34a',
        'stroke-width': 2,
        'stroke-dasharray': '5 4',
      }),
      el(
        'text',
        { x: fuelX + fuelW / 2, y: 196, 'text-anchor': 'middle', class: 'empty-hint' },
        'No fuels active!'
      ),
      el(
        'text',
        { x: fuelX + fuelW / 2, y: 215, 'text-anchor': 'middle', class: 'empty-sub' },
        'Toggle fuels below to charge up ⚡'
      )
    );
  } else {
    const gap = 8;
    const h = Math.min(54, (maxListH - gap * (activeFuels.length - 1)) / activeFuels.length);
    const totalStackH = activeFuels.length * h + (activeFuels.length - 1) * gap;
    let curY = topY + (maxListH - totalStackH) / 2;

    const brainInTop = brainCy - 72;
    const brainInSpan = 144;
    const sliceH = brainInSpan / activeFuels.length;

    activeFuels.forEach((tok, idx) => {
      const isSel = tok.id === selectedId;
      const targetTop = brainInTop + idx * sliceH;
      const pathD = cubicRibbon(
        fuelX + fuelW,
        curY + 4,
        curY + h - 4,
        brainLeftX,
        targetTop + 2,
        targetTop + sliceH - 2
      );
      const rib = el('path', {
        d: pathD,
        fill: tok.color,
        'fill-opacity': isSel ? '0.68' : '0.32',
        class: 'flow-ribbon',
      });
      rib.addEventListener('click', () => onSelectToken(tok));
      ribbonLayer.append(rib);

      addPulse(
        pulseLayer,
        cubicCenter(fuelX + fuelW, curY + h / 2, brainLeftX, targetTop + sliceH / 2),
        tok.color,
        2.3 + (idx % 3) * 0.35,
        idx * 0.42
      );

      const g = el('g', {
        class: 'token-node',
        tabindex: '0',
        role: 'button',
        'aria-label': `${tok.name}: +${tok.power}%`,
      });
      g.addEventListener('click', () => onSelectToken(tok));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectToken(tok);
        }
      });

      g.append(
        el('rect', {
          x: fuelX,
          y: curY,
          width: fuelW,
          height: h,
          rx: 12,
          fill: isSel ? '#fef9c3' : '#ffffff',
          stroke: '#1e1b2e',
          'stroke-width': isSel ? 2.6 : 1.8,
        }),
        el('rect', {
          x: fuelX + 1,
          y: curY + 1,
          width: 8,
          height: Math.max(4, h - 2),
          rx: 4,
          fill: tok.color,
        }),
        el(
          'text',
          { x: fuelX + 18, y: curY + h / 2 + 4, class: 'tok-emoji' },
          tok.emoji
        ),
        el(
          'text',
          { x: fuelX + 38, y: curY + h / 2 + 4, class: 'tok-name' },
          tok.name.length > 21 ? `${tok.name.slice(0, 20)}…` : tok.name
        ),
        el(
          'text',
          { x: fuelX + fuelW - 10, y: curY + h / 2 + 4, 'text-anchor': 'end', class: 'tok-plus' },
          `+${tok.power}`
        )
      );
      nodeLayer.append(g);
      curY += h + gap;
    });
  }

  // Right side: Active Drains
  const drainX = 720;
  const drainW = 242;
  if (activeDrains.length === 0) {
    nodeLayer.append(
      el('rect', {
        x: drainX,
        y: 168,
        width: drainW,
        height: 64,
        rx: 14,
        fill: '#ecfeff',
        stroke: '#0891b2',
        'stroke-width': 2,
        'stroke-dasharray': '5 4',
      }),
      el(
        'text',
        { x: drainX + drainW / 2, y: 196, 'text-anchor': 'middle', class: 'empty-hint' },
        'Zero Drains! ✨'
      ),
      el(
        'text',
        { x: drainX + drainW / 2, y: 215, 'text-anchor': 'middle', class: 'empty-sub' },
        'Unbothered. Moisturized. Vibing.'
      )
    );
  } else {
    const gap = 8;
    const h = Math.min(54, (maxListH - gap * (activeDrains.length - 1)) / activeDrains.length);
    const totalStackH = activeDrains.length * h + (activeDrains.length - 1) * gap;
    let curY = topY + (maxListH - totalStackH) / 2;

    const brainOutTop = brainCy - 72;
    const brainOutSpan = 144;
    const sliceH = brainOutSpan / activeDrains.length;

    activeDrains.forEach((tok, idx) => {
      const isSel = tok.id === selectedId;
      const srcTop = brainOutTop + idx * sliceH;
      const pathD = cubicRibbon(
        brainRightX,
        srcTop + 2,
        srcTop + sliceH - 2,
        drainX,
        curY + 4,
        curY + h - 4
      );
      const rib = el('path', {
        d: pathD,
        fill: tok.color,
        'fill-opacity': isSel ? '0.62' : '0.28',
        'stroke-dasharray': '5 3',
        stroke: tok.color,
        'stroke-opacity': '0.45',
        'stroke-width': 1,
        class: 'flow-ribbon',
      });
      rib.addEventListener('click', () => onSelectToken(tok));
      ribbonLayer.append(rib);

      addPulse(
        pulseLayer,
        cubicCenter(brainRightX, srcTop + sliceH / 2, drainX, curY + h / 2),
        tok.color,
        2.1 + (idx % 3) * 0.35,
        idx * 0.38
      );

      const g = el('g', {
        class: 'token-node',
        tabindex: '0',
        role: 'button',
        'aria-label': `${tok.name}: ${tok.power}%`,
      });
      g.addEventListener('click', () => onSelectToken(tok));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectToken(tok);
        }
      });

      g.append(
        el('rect', {
          x: drainX,
          y: curY,
          width: drainW,
          height: h,
          rx: 12,
          fill: isSel ? '#fee2e2' : '#ffffff',
          stroke: '#1e1b2e',
          'stroke-width': isSel ? 2.6 : 1.8,
        }),
        el('rect', {
          x: drainX + drainW - 9,
          y: curY + 1,
          width: 8,
          height: Math.max(4, h - 2),
          rx: 4,
          fill: tok.color,
        }),
        el('text', { x: drainX + 12, y: curY + h / 2 + 4, class: 'tok-emoji' }, tok.emoji),
        el(
          'text',
          { x: drainX + 32, y: curY + h / 2 + 4, class: 'tok-name' },
          tok.name.length > 20 ? `${tok.name.slice(0, 19)}…` : tok.name
        ),
        el(
          'text',
          { x: drainX + drainW - 16, y: curY + h / 2 + 4, 'text-anchor': 'end', class: 'tok-minus' },
          `${tok.power}`
        )
      );
      nodeLayer.append(g);
      curY += h + gap;
    });
  }

  // Center Reactor Card & Brain Mascot
  const cardX = brainLeftX;
  const cardW = brainRightX - brainLeftX;
  const cardY = 44;
  const cardH = 366;

  let moodTitle = 'Buffering Squirrel';
  let moodBg = '#fef9c3';
  let auraColor = '#f59e0b';
  if (batteryPct >= 80) {
    moodTitle = 'Cosmic Hyperfocus!';
    moodBg = '#ede9fe';
    auraColor = '#8b5cf6';
  } else if (batteryPct >= 55) {
    moodTitle = 'Cozy & Charged!';
    moodBg = '#dcfce7';
    auraColor = '#10b981';
  } else if (batteryPct <= 25) {
    moodTitle = 'Potato Cocoon Mode';
    moodBg = '#fee2e2';
    auraColor = '#ef4444';
  }

  nodeLayer.append(
    el('rect', {
      x: cardX,
      y: cardY,
      width: cardW,
      height: cardH,
      rx: 22,
      fill: moodBg,
      stroke: '#1e1b2e',
      'stroke-width': 2.5,
    })
  );

  // Cute Twin-Lobe AuDHD Brain Mascot
  const mascot = el('g', {
    transform: `translate(${brainCx}, ${brainCy - 30})`,
    class: batteryPct >= 80 ? 'brain-bob-fast' : 'brain-bob',
  });

  // Soft glowing aura behind brain
  mascot.append(
    el('circle', {
      cx: 0,
      cy: 0,
      r: 72,
      fill: auraColor,
      opacity: '0.16',
    })
  );

  // Headphones band & cups when headphones fuel is active!
  const hasHeadphones = activeFuels.some((f) => f.id === 'headphones');
  if (hasHeadphones) {
    mascot.append(
      el('path', {
        d: 'M -64 4 C -68 -66, 68 -66, 64 4',
        fill: 'none',
        stroke: '#1e1b2e',
        'stroke-width': 6,
        'stroke-linecap': 'round',
      }),
      el('rect', { x: -72, y: -12, width: 16, height: 32, rx: 8, fill: '#06b6d4', stroke: '#1e1b2e', 'stroke-width': 2.2 }),
      el('rect', { x: 56, y: -12, width: 16, height: 32, rx: 8, fill: '#06b6d4', stroke: '#1e1b2e', 'stroke-width': 2.2 })
    );
  }

  // Left lobe (ADHD Spark - Violet/Pink)
  mascot.append(
    el('path', {
      d: 'M -2 -48 C -28 -52, -58 -36, -58 -8 C -66 10, -56 42, -26 44 C -14 44, -6 40, -2 34 Z',
      fill: '#f472b6',
      stroke: '#1e1b2e',
      'stroke-width': 2.5,
      'stroke-linejoin': 'round',
    }),
    // Right lobe (Autism Cozy - Sky/Teal)
    el('path', {
      d: 'M 2 -48 C 28 -52, 58 -36, 58 -8 C 66 10, 56 42, 26 44 C 14 44, 6 40, 2 34 Z',
      fill: '#38bdf8',
      stroke: '#1e1b2e',
      'stroke-width': 2.5,
      'stroke-linejoin': 'round',
    }),
    // Cute brain squiggles
    el('path', {
      d: 'M -38 -20 Q -26 -28, -16 -16 M -42 12 Q -28 22, -16 14',
      fill: 'none',
      stroke: '#831843',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      opacity: '0.45',
    }),
    el('path', {
      d: 'M 38 -20 Q 26 -28, 16 -16 M 42 12 Q 28 22, 16 14',
      fill: 'none',
      stroke: '#0c4a6e',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      opacity: '0.45',
    })
  );

  // Expressive Eyes & Mouth based on batteryPct
  if (batteryPct >= 80) {
    // Starry-eyed spark mode
    mascot.append(
      el('text', { x: -24, y: 2, 'text-anchor': 'middle', class: 'brain-eye-emoji' }, '✦'),
      el('text', { x: 24, y: 2, 'text-anchor': 'middle', class: 'brain-eye-emoji' }, '✦'),
      el('path', {
        d: 'M -14 14 Q 0 28, 14 14',
        fill: 'none',
        stroke: '#1e1b2e',
        'stroke-width': 3,
        'stroke-linecap': 'round',
      })
    );
  } else if (batteryPct >= 55) {
    // Cozy happy eyes
    mascot.append(
      el('circle', { cx: -22, cy: -4, r: 5, fill: '#1e1b2e' }),
      el('circle', { cx: 22, cy: -4, r: 5, fill: '#1e1b2e' }),
      el('circle', { cx: -20, cy: -6, r: 1.8, fill: '#ffffff' }),
      el('circle', { cx: 24, cy: -6, r: 1.8, fill: '#ffffff' }),
      el('path', {
        d: 'M -12 12 Q 0 22, 12 12',
        fill: 'none',
        stroke: '#1e1b2e',
        'stroke-width': 2.8,
        'stroke-linecap': 'round',
      })
    );
  } else if (batteryPct > 25) {
    // Buffering / wide-eyed wobble
    mascot.append(
      el('circle', { cx: -22, cy: -4, r: 6.5, fill: '#ffffff', stroke: '#1e1b2e', 'stroke-width': 2 }),
      el('circle', { cx: 22, cy: -4, r: 6.5, fill: '#ffffff', stroke: '#1e1b2e', 'stroke-width': 2 }),
      el('circle', { cx: -21, cy: -4, r: 3, fill: '#1e1b2e' }),
      el('circle', { cx: 23, cy: -4, r: 3, fill: '#1e1b2e' }),
      el('path', {
        d: 'M -12 16 Q -6 11, 0 16 T 12 16',
        fill: 'none',
        stroke: '#1e1b2e',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      })
    );
  } else {
    // Exhausted potato X_X eyes
    mascot.append(
      el('path', { d: 'M -27 -9 L -17 1 M -17 -9 L -27 1', stroke: '#1e1b2e', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      el('path', { d: 'M 17 -9 L 27 1 M 27 -9 L 17 1', stroke: '#1e1b2e', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      el('ellipse', { cx: 0, cy: 17, rx: 7, ry: 4.5, fill: '#1e1b2e' })
    );
  }

  // Side tags on Brain lobes
  mascot.append(
    el('text', { x: -8, y: -58, 'text-anchor': 'end', class: 'lobe-tag' }, 'ADHD SPARK'),
    el('text', { x: 8, y: -58, 'text-anchor': 'start', class: 'lobe-tag' }, 'AUTISM COZY')
  );
  nodeLayer.append(mascot);

  // Mood Banner + Battery Bar inside Reactor Card
  nodeLayer.append(
    el(
      'text',
      { x: brainCx, y: 266, 'text-anchor': 'middle', class: 'reactor-mood' },
      moodTitle
    ),
    el(
      'text',
      { x: brainCx, y: 300, 'text-anchor': 'middle', class: 'reactor-pct' },
      `${batteryPct}% Battery`
    )
  );

  const batX = cardX + 24;
  const batW = cardW - 48;
  const batY = 314;
  nodeLayer.append(
    el('rect', {
      x: batX,
      y: batY,
      width: batW,
      height: 22,
      rx: 11,
      fill: '#ffffff',
      stroke: '#1e1b2e',
      'stroke-width': 2.2,
    }),
    el('rect', {
      x: batX + 3,
      y: batY + 3,
      width: Math.max(10, ((batW - 6) * batteryPct) / 100),
      height: 16,
      rx: 8,
      fill: auraColor,
    })
  );

  // Fuel vs Drain Tally Badges
  nodeLayer.append(
    el('rect', {
      x: cardX + 20,
      y: 354,
      width: 94,
      height: 36,
      rx: 10,
      fill: '#dcfce7',
      stroke: '#1e1b2e',
      'stroke-width': 1.6,
    }),
    el(
      'text',
      { x: cardX + 67, y: 377, 'text-anchor': 'middle', class: 'tally-text is-plus' },
      `⚡ +${fuelTotal}`
    ),
    el('rect', {
      x: cardX + cardW - 114,
      y: 354,
      width: 94,
      height: 36,
      rx: 10,
      fill: '#fee2e2',
      stroke: '#1e1b2e',
      'stroke-width': 1.6,
    }),
    el(
      'text',
      { x: cardX + cardW - 67, y: 377, 'text-anchor': 'middle', class: 'tally-text is-minus' },
      `🪫 -${drainTotal}`
    )
  );

  container.replaceChildren(svg);
}
