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
