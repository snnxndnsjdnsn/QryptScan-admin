/** Small dependency-free SVG/div charts, styled with QIROVA brand tokens. */

export function Meter({ label, pct, display }: { label: string; pct: number; display?: string }) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  return (
    <div className="mb">
      <div className="row spread small">
        <span className="muted">{label}</span>
        <span className="mono">{display ?? `${clamped.toFixed(1)}%`}</span>
      </div>
      <div className="meter mt" style={{ marginTop: 4 }}>
        <div style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export interface BarDatum { label: string; value: number; alt?: boolean }

export function Bars({ data, height = 120, valueFormatter }: { data: BarDatum[]; height?: number; valueFormatter?: (v: number) => string }) {
  if (!data.length) return <div className="empty">No data</div>;
  const max = Math.max(...data.map((d) => Math.abs(d.value)), 1);
  return (
    <div>
      <div className="bars" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={i}
            className={`bar${d.alt ? ' alt' : ''}`}
            style={{ height: `${Math.max(3, (Math.abs(d.value) / max) * 100)}%` }}
            title={`${d.label}: ${valueFormatter ? valueFormatter(d.value) : d.value}`}
          />
        ))}
      </div>
      <div className="row wrap" style={{ justifyContent: 'space-between' }}>
        {data.map((d, i) => (
          <span key={i} className="small muted mono" style={{ flex: '1 1 0', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={d.label}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ values, width = 640, height = 120 }: { values: number[]; width?: number; height?: number }) {
  if (!values.length) return <div className="empty">No data</div>;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const stepX = width / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => `${(i * stepX).toFixed(1)},${(height - 6 - ((v - min) / range) * (height - 12)).toFixed(1)}`).join(' ');
  const area = `0,${height} ${pts} ${width},${height}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label="trend">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#615fff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#00b8db" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#spark-fill)" />
      <polyline points={pts} fill="none" stroke="#615fff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Best-effort numeric series extraction from an unknown analytics payload. */
export function toSeries(data: unknown): number[] {
  if (Array.isArray(data)) {
    const nums = data.map((d: any) => {
      if (typeof d === 'number') return d;
      if (d && typeof d === 'object') {
        for (const k of ['value', 'count', 'total', 'requests', 'usage', 'tokens']) {
          if (typeof d[k] === 'number') return d[k];
        }
        const firstNum = Object.values(d).find((v) => typeof v === 'number');
        return typeof firstNum === 'number' ? firstNum : 0;
      }
      return 0;
    });
    return nums;
  }
  if (data && typeof data === 'object') {
    const vals = Object.values(data as Record<string, unknown>);
    if (vals.every((v) => typeof v === 'number')) return vals as number[];
    // one level down, e.g. { days: [...], requests: [...] }
    for (const v of vals) {
      if (Array.isArray(v) && v.length && typeof v[0] === 'number') return v as number[];
    }
  }
  return [];
}

export interface DonutSlice { label: string; value: number; color: string }

/** Dependency-free SVG donut chart with a center total. */
export function Donut({ data, size = 180, thickness = 26, centerLabel, centerValue }: {
  data: DonutSlice[]; size?: number; thickness?: number;
  centerLabel?: string; centerValue?: string | number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <div className="empty">No data</div>;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="row" style={{ gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="distribution donut chart">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {data.map((d, i) => {
            const frac = d.value / total;
            const dash = `${frac * c} ${c}`;
            const el = (
              <circle
                key={i}
                cx={size / 2} cy={size / 2} r={r}
                fill="none" stroke={d.color} strokeWidth={thickness}
                strokeDasharray={dash} strokeDashoffset={-offset * c}
              >
                <title>{`${d.label}: ${d.value} (${Math.round(frac * 100)}%)`}</title>
              </circle>
            );
            offset += frac;
            return el;
          })}
        </g>
        <text x="50%" y="47%" textAnchor="middle" className="donut-center-value" style={{ fontSize: size / 7, fontWeight: 750, fill: 'var(--text-main)' }}>
          {centerValue ?? total}
        </text>
        <text x="50%" y="62%" textAnchor="middle" style={{ fontSize: size / 16, fill: 'var(--text-muted)' }}>
          {centerLabel ?? 'total'}
        </text>
      </svg>
      <div className="donut-legend">
        {data.map((d, i) => (
          <div key={i} className="row small" style={{ gap: 8, marginBottom: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, flex: '0 0 10px' }} />
            <span className="muted" style={{ flex: 1 }}>{d.label}</span>
            <strong>{d.value}</strong>
            <span className="muted small">{Math.round((d.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface TreemapNode { label: string; value: number; color?: string }

/** Simple squarified-ish treemap: slices one axis recursively (no deps). */
export function Treemap({ data, height = 260 }: { data: TreemapNode[]; height?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <div className="empty">No data</div>;
  const sorted = [...data].sort((a, b) => b.value - a.value);

  const layout = (items: TreemapNode[], x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number; node: TreemapNode }[] => {
    if (items.length === 0) return [];
    if (items.length === 1) return [{ x, y, w, h, node: items[0] }];
    const sum = items.reduce((s, d) => s + d.value, 0);
    // Split along the longer axis for a more square aspect.
    const vertical = w >= h;
    let acc = 0;
    let split = 1;
    for (let i = 0; i < items.length; i++) {
      acc += items[i].value;
      if (acc >= sum / 2) { split = i + 1; break; }
    }
    if (split === 0) split = 1;
    if (split === items.length) split = items.length - 1;
    const first = items.slice(0, split);
    const second = items.slice(split);
    const firstFrac = first.reduce((s, d) => s + d.value, 0) / sum;
    if (vertical) {
      const w1 = w * firstFrac;
      return [...layout(first, x, y, w1, h), ...layout(second, x + w1, y, w - w1, h)];
    }
    const h1 = h * firstFrac;
    return [...layout(first, x, y, w, h1), ...layout(second, x, y + h1, w, h - h1)];
  };

  const rects = layout(sorted, 0, 0, 100, 100);
  const palette = ['#615fff', '#863bff', '#00b8db', '#16a34a', '#f59e0b', '#dc2626', '#2563eb', '#0d9488', '#c026d3', '#65a30d'];
  return (
    <div>
      <svg viewBox="0 0 100 100" width="100%" height={height} preserveAspectRatio="none" role="img" aria-label="crypto asset treemap">
        {rects.map((r, i) => (
          <g key={i}>
            <rect
              x={r.x + 0.4} y={r.y + 0.4} width={Math.max(r.w - 0.8, 0)} height={Math.max(r.h - 0.8, 0)}
              rx={1} fill={r.node.color || palette[i % palette.length]} opacity={0.88}
            >
              <title>{`${r.node.label}: ${r.node.value} (${Math.round((r.node.value / total) * 100)}%)`}</title>
            </rect>
            {r.w > 12 && r.h > 9 && (
              <text x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle" dominantBaseline="middle"
                style={{ fontSize: Math.min(r.w, r.h) / 4.5, fill: '#fff', fontWeight: 650, pointerEvents: 'none' }}>
                {r.node.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="row wrap mt small muted" style={{ gap: 12 }}>
        {sorted.slice(0, 10).map((d, i) => (
          <span key={i} className="row" style={{ gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: d.color || palette[i % palette.length] }} />
            {d.label} · {d.value}
          </span>
        ))}
      </div>
    </div>
  );
}

export function toBars(data: unknown, maxItems = 18): BarDatum[] {
  if (Array.isArray(data)) {
    return data.slice(0, maxItems).map((d: any, i) => {
      if (typeof d === 'number') return { label: String(i + 1), value: d };
      if (d && typeof d === 'object') {
        const label = String(d.label ?? d.name ?? d.date ?? d.day ?? d.company_name ?? d.feature ?? d.metric ?? d.period ?? `#${i + 1}`);
        let value = 0;
        for (const k of ['value', 'count', 'total', 'requests', 'usage', 'tokens', 'total_requests']) {
          if (typeof d[k] === 'number') { value = d[k]; break; }
        }
        if (!value) {
          const n = Object.values(d).find((v) => typeof v === 'number');
          value = typeof n === 'number' ? n : 0;
        }
        return { label, value };
      }
      return { label: String(i + 1), value: 0 };
    });
  }
  if (data && typeof data === 'object') {
    return Object.entries(data as Record<string, unknown>)
      .filter(([, v]) => typeof v === 'number' || (v && typeof v === 'object'))
      .slice(0, maxItems)
      .map(([k, v], i) => ({
        label: k,
        value: typeof v === 'number' ? v : (Object.values(v as object).find((x) => typeof x === 'number') as number) || 0,
        alt: i % 2 === 1,
      }));
  }
  return [];
}
