import { DAILY_CURVE, type CurvePoint } from './data';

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

export function renderCurveChart(
  container: HTMLElement,
  activeIdx: number,
  onSelectPoint: (idx: number, pt: CurvePoint) => void
): void {
  const width = 660;
  const height = 250;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xFor = (i: number): number =>
    padL + (i / (DAILY_CURVE.length - 1)) * plotW;
  const yFor = (val: number): number => padT + plotH - (val / 100) * plotH;

  const svg = el('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'curve-svg',
    role: 'img',
    'aria-label': '24-hour energy rollercoaster: Expected linear energy vs AuDHD battery',
  });

  // Grid lines
  for (const pct of [0, 25, 50, 75, 100]) {
    const y = yFor(pct);
    svg.append(
      el('line', {
        x1: padL,
        y1: y,
        x2: padL + plotW,
        y2: y,
        stroke: pct === 0 ? '#64748b' : '#e2e8f0',
        'stroke-width': pct === 0 ? 1.5 : 1,
      }),
      el(
        'text',
        { x: padL - 8, y: y + 4, 'text-anchor': 'end', class: 'chart-axis-text' },
        `${pct}%`
      )
    );
  }

  // Active hour line
  const ax = xFor(activeIdx);
  svg.append(
    el('line', {
      x1: ax,
      y1: padT,
      x2: ax,
      y2: padT + plotH,
      stroke: '#8b5cf6',
      'stroke-width': 2,
      'stroke-dasharray': '4 3',
    })
  );

  // Typical linear expectation line
  const typPts = DAILY_CURVE.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.typical).toFixed(1)}`);
  svg.append(
    el('polyline', {
      points: typPts.join(' '),
      fill: 'none',
      stroke: '#94a3b8',
      'stroke-width': 2.5,
      'stroke-dasharray': '6 5',
    })
  );

  // AuDHD area + rollercoaster line
  const areaPts = [
    `${xFor(0).toFixed(1)},${yFor(0).toFixed(1)}`,
    ...DAILY_CURVE.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.audhd).toFixed(1)}`),
    `${xFor(DAILY_CURVE.length - 1).toFixed(1)},${yFor(0).toFixed(1)}`,
  ];
  svg.append(
    el('polygon', {
      points: areaPts.join(' '),
      fill: '#8b5cf6',
      'fill-opacity': '0.14',
    })
  );

  const audhdPts = DAILY_CURVE.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.audhd).toFixed(1)}`);
  svg.append(
    el('polyline', {
      points: audhdPts.join(' '),
      fill: 'none',
      stroke: '#8b5cf6',
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  );

  DAILY_CURVE.forEach((pt, idx) => {
    const px = xFor(idx);
    const py = yFor(pt.audhd);
    const isAct = idx === activeIdx;

    svg.append(
      el('circle', {
        cx: px,
        cy: yFor(pt.typical),
        r: 3,
        fill: '#94a3b8',
      }),
      el('circle', {
        cx: px,
        cy: py,
        r: isAct ? 7 : 4.5,
        fill: isAct ? '#fde047' : '#ffffff',
        stroke: '#8b5cf6',
        'stroke-width': isAct ? 3 : 2.2,
      }),
      el(
        'text',
        {
          x: px,
          y: padT + plotH + 22,
          'text-anchor': 'middle',
          class: `chart-year-label ${isAct ? 'is-active' : ''}`,
        },
        pt.hour
      )
    );

    const hit = el('rect', {
      x: px - 28,
      y: padT,
      width: 56,
      height: plotH + 30,
      fill: 'transparent',
      class: 'chart-hit',
      tabindex: '0',
      role: 'button',
      'aria-label': `Inspect ${pt.hour}: ${pt.label}`,
    });
    hit.addEventListener('click', () => onSelectPoint(idx, pt));
    hit.addEventListener('mouseenter', () => onSelectPoint(idx, pt));
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectPoint(idx, pt);
      }
    });
    svg.append(hit);
  });

  container.replaceChildren(svg);
}
