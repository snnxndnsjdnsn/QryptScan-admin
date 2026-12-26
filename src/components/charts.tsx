/** Dependency-free SVG/CSS charts styled with QIROVA brand tokens. */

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

export interface BarDatum { label: string; value: number; alt?: boolean; sub?: string }

const PALETTE = ['#615fff', '#00b8db', '#863bff', '#22c55e', '#f59e0b', '#ec4899', '#38bdf8', '#a855f7'];

export function Bars({ data, height = 130, valueFormatter }: { data: BarDatum[]; height?: number; valueFormatter?: (v: number) => string }) {
  if (!data.length) return <div className="empty">No data</div>;
  const max = Math.max(...data.map((d) => Math.abs(d.value)), 1);
  return (
    <div>
      <div className="bars" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={i}
            className={`bar${d.alt ? ' alt' : ''}`}
            style={{ height: `${Math.max(4, (Math.abs(d.value) / max) * 100)}%` }}
            title={`${d.label}: ${valueFormatter ? valueFormatter(d.value) : d.value}`}
          />
        ))}
      </div>
      <div className="row wrap" style={{ justifyContent: 'space-between', marginTop: 6, gap: 4 }}>
        {data.map((d, i) => (
          <span key={i} className="small muted mono" style={{ flex: '1 1 0', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={`${d.label}: ${d.value}`}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBars({
  data,
  valueFormatter,
  maxItems = 10,
}: {
  data: BarDatum[];
  valueFormatter?: (v: number) => string;
  maxItems?: number;
}) {
  const items = data.slice(0, maxItems);
  if (!items.length) return <div className="empty">No data</div>;
  const max = Math.max(...items.map((d) => Math.abs(d.value)), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((d, i) => {
        const pct = Math.max(2, (Math.abs(d.value) / max) * 100);
        const color = PALETTE[i % PALETTE.length];
        return (
          <div key={`${d.label}-${i}`}>
            <div className="row spread small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600 }}>{d.label}</span>
              <span className="mono muted">
                {valueFormatter ? valueFormatter(d.value) : d.value.toLocaleString()}
                {d.sub ? ` · ${d.sub}` : ''}
              </span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--surface-3)', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${color}, #00d3f2)` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface DonutSlice { label: string; value: number; color?: string }

export function DonutChart({
  slices,
  size = 132,
  centerLabel,
  centerSub,
}: {
  slices: DonutSlice[];
  size?: number;
  centerLabel?: string;
  centerSub?: string;
}) {
  const clean = slices.filter((s) => s.value > 0);
  const total = clean.reduce((acc, s) => acc + s.value, 0);
  if (!total) return <div className="empty">No data</div>;

  const r = 44;
  const cx = 60;
  const cy = 60;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="row wrap" style={{ gap: 20, alignItems: 'center' }}>
      <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="distribution chart" style={{ flex: '0 0 auto' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface-3)" strokeWidth="14" />
        {clean.map((s, i) => {
          const frac = s.value / total;
          const dash = frac * circ;
          const segOffset = -offset * circ;
          offset += frac;
          return (
            <circle
              key={s.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={s.color || PALETTE[i % PALETTE.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={segOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
            >
              <title>{`${s.label}: ${s.value} (${(frac * 100).toFixed(1)}%)`}</title>
            </circle>
          );
        })}
        <text x={cx} y={cy - 2} textAnchor="middle" fill="var(--text-main)" fontSize="16" fontWeight="700">
          {centerLabel ?? total.toLocaleString()}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="var(--text-muted)" fontSize="9.5">
          {centerSub ?? 'total'}
        </text>
      </svg>
      <div style={{ flex: 1, minWidth: 160, display: 'grid', gap: 6 }}>
        {clean.map((s, i) => {
          const pct = ((s.value / total) * 100).toFixed(1);
          const color = s.color || PALETTE[i % PALETTE.length];
          return (
            <div key={s.label} className="row spread small">
              <div className="row" style={{ gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: color, display: 'inline-block' }} />
                <span>{s.label}</span>
              </div>
              <span className="mono muted">{s.value.toLocaleString()} ({pct}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Sparkline({
  values,
  labels,
  width = 640,
  height = 130,
}: {
  values: number[];
  labels?: string[];
  width?: number;
  height?: number;
}) {
  if (!values.length) return <div className="empty">No data</div>;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const stepX = width / Math.max(values.length - 1, 1);
  const coords = values.map((v, i) => ({
    x: i * stepX,
    y: height - 8 - ((v - min) / range) * (height - 18),
    v,
  }));
  const pts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `0,${height} ${pts} ${width},${height}`;
  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="row wrap small muted mb" style={{ gap: 14 }}>
        <span>Points: <strong style={{ color: 'var(--text-main)' }}>{values.length}</strong></span>
        <span>Peak: <strong style={{ color: '#00d3f2' }}>{max.toLocaleString()}</strong></span>
        <span>Total: <strong style={{ color: '#dab2ff' }}>{total.toLocaleString()}</strong></span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label="trend">
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#615fff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#00b8db" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <line x1="0" y1={height * 0.25} x2={width} y2={height * 0.25} stroke="var(--border)" strokeDasharray="3 4" />
        <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="var(--border)" strokeDasharray="3 4" />
        <line x1="0" y1={height * 0.75} x2={width} y2={height * 0.75} stroke="var(--border)" strokeDasharray="3 4" />
        <polygon points={area} fill="url(#spark-fill)" />
        <polyline points={pts} fill="none" stroke="#615fff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {coords.length <= 45 && coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="3" fill="#00d3f2">
            <title>{`${labels?.[i] ?? `#${i + 1}`}: ${c.v.toLocaleString()}`}</title>
          </circle>
        ))}
      </svg>
      {labels && labels.length > 1 && (
        <div className="row spread small muted mono" style={{ marginTop: 4 }}>
          <span>{labels[0]}</span>
          {labels.length > 2 && <span>{labels[Math.floor(labels.length / 2)]}</span>}
          <span>{labels[labels.length - 1]}</span>
        </div>
      )}
    </div>
  );
}

function unwrapArray(data: unknown): any[] | null {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    for (const k of ['trends', 'daily', 'history', 'items', 'data', 'series', 'points', 'features', 'developers', 'metrics', 'usage', 'scans', 'results']) {
      if (Array.isArray(obj[k])) return obj[k] as any[];
    }
    for (const v of Object.values(obj)) {
      if (Array.isArray(v)) return v as any[];
    }
  }
  return null;
}

/** Best-effort numeric series extraction from an analytics payload. */
export function toSeries(data: unknown): number[] {
  const arr = unwrapArray(data);
  if (arr) {
    return arr.map((d: any) => {
      if (typeof d === 'number') return d;
      if (d && typeof d === 'object') {
        for (const k of ['value', 'count', 'total', 'requests', 'total_requests', 'usage', 'used', 'tokens', 'scans']) {
          if (typeof d[k] === 'number') return d[k];
        }
        const firstNum = Object.values(d).find((v) => typeof v === 'number');
        return typeof firstNum === 'number' ? firstNum : 0;
      }
      return 0;
    });
  }
  if (data && typeof data === 'object') {
    const vals = Object.values(data as Record<string, unknown>);
    if (vals.every((v) => typeof v === 'number')) return vals as number[];
  }
  return [];
}

export function toLabels(data: unknown): string[] {
  const arr = unwrapArray(data);
  if (!arr) return [];
  return arr.map((d: any, i) => {
    if (d && typeof d === 'object') {
      const raw = d.date ?? d.day ?? d.label ?? d.period ?? d.name ?? d.timestamp;
      if (raw) return String(raw).slice(0, 10);
    }
    return `#${i + 1}`;
  });
}

export function toBars(data: unknown, maxItems = 18): BarDatum[] {
  const arr = unwrapArray(data);
  if (arr) {
    return arr.slice(0, maxItems).map((d: any, i) => {
      if (typeof d === 'number') return { label: String(i + 1), value: d };
      if (d && typeof d === 'object') {
        const label = String(d.label ?? d.name ?? d.developer_name ?? d.developer_email ?? d.date ?? d.day ?? d.company_name ?? d.feature ?? d.metric ?? d.period ?? `#${i + 1}`);
        let value = 0;
        for (const k of ['value', 'count', 'total', 'requests', 'total_requests', 'requests_today', 'usage', 'used', 'tokens', 'total_cost_usd', 'total_findings']) {
          if (typeof d[k] === 'number') { value = d[k]; break; }
        }
        if (!value) {
          const n = Object.values(d).find((v) => typeof v === 'number');
          value = typeof n === 'number' ? n : 0;
        }
        return { label: label.replace(/_/g, ' '), value };
      }
      return { label: String(i + 1), value: 0 };
    });
  }
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    // Check nested map like { features: { scan: 12, chat: 4 } } or { usage: { api_calls: { used: 10 } } }
    for (const k of ['usage', 'by_feature', 'features', 'counts', 'breakdown', 'metrics']) {
      if (obj[k] && typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
        return toBars(obj[k], maxItems);
      }
    }
    return Object.entries(obj)
      .filter(([, v]) => typeof v === 'number' || (v && typeof v === 'object'))
      .slice(0, maxItems)
      .map(([k, v], i) => {
        let val = 0;
        if (typeof v === 'number') val = v;
        else if (v && typeof v === 'object') {
          const o = v as Record<string, unknown>;
          for (const key of ['used', 'count', 'total', 'requests', 'value', 'cost_usd']) {
            if (typeof o[key] === 'number') { val = o[key] as number; break; }
          }
          if (!val) {
            const first = Object.values(o).find((x) => typeof x === 'number');
            val = typeof first === 'number' ? first : 0;
          }
        }
        return { label: k.replace(/_/g, ' '), value: val, alt: i % 2 === 1 };
      });
  }
  return [];
}

export function Donut({ data, size = 180, centerLabel, centerValue }: {
  data: DonutSlice[]; size?: number; thickness?: number;
  centerLabel?: string; centerValue?: string | number;
}) {
  return (
    <DonutChart
      slices={data}
      size={size}
      centerLabel={centerValue !== undefined ? String(centerValue) : undefined}
      centerSub={centerLabel}
    />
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
