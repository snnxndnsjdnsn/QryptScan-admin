import { useState } from 'react';
import { api } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, JsonView, TextField, BoolField,
  useAsync, useToast, EndpointRunner,
} from '../components/ui';
import { endpointById } from '../api/endpoints';

const byId = (id: string) => endpointById(id)!;

/** Super Admin quantum-hardware control plane: IBM credentials (write-only), QPU pricing caps. */
export default function QuantumHardwarePage() {
  const { toast } = useToast();
  const ibm = useAsync(() => api.get('/api/v1/admin/quantum/ibm-settings'), []);
  const pricing = useAsync(() => api.get('/api/v1/admin/quantum/hardware-pricing'), []);

  const [token, setToken] = useState('');
  const [instance, setInstance] = useState('');
  const [clearToken, setClearToken] = useState(false);
  const [clearInstance, setClearInstance] = useState(false);
  const [busy, setBusy] = useState(false);

  const [qpuPerMin, setQpuPerMin] = useState<any>('');
  const [maxPerJob, setMaxPerJob] = useState<any>('');
  const [maxPerSession, setMaxPerSession] = useState<any>('');
  const [dailyCap, setDailyCap] = useState<any>('');
  const [resetAll, setResetAll] = useState(false);
  const [pricingInit, setPricingInit] = useState(false);
  if (pricing.data && !pricingInit) {
    const p = pricing.data as any;
    setQpuPerMin(p.qpu_cost_per_minute ?? '');
    setMaxPerJob(p.max_cost_per_job ?? '');
    setMaxPerSession(p.max_cost_per_session ?? '');
    setDailyCap(p.redteam_daily_cap_usd ?? '');
    setPricingInit(true);
  }

  const saveIbm = async () => {
    setBusy(true);
    try {
      const body: any = {};
      if (token) body.token = token;
      if (instance) body.instance = instance;
      body.clear_token = clearToken;
      body.clear_instance = clearInstance;
      await api.put('/api/v1/admin/quantum/ibm-settings', body);
      toast('IBM Quantum settings saved (write-only — never echoed back)', 'ok');
      setToken('');
      setInstance('');
      ibm.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Save failed', 'error'); } finally { setBusy(false); }
  };

  const savePricing = async () => {
    setBusy(true);
    try {
      const body: any = { reset_all: resetAll };
      if (qpuPerMin !== '') body.qpu_cost_per_minute = Number(qpuPerMin);
      if (maxPerJob !== '') body.max_cost_per_job = Number(maxPerJob);
      if (maxPerSession !== '') body.max_cost_per_session = Number(maxPerSession);
      if (dailyCap !== '') body.redteam_daily_cap_usd = Number(dailyCap);
      await api.put('/api/v1/admin/quantum/hardware-pricing', body);
      toast('Hardware pricing updated', 'ok');
      pricing.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Save failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Quantum hardware" sub="Real-QPU (IBM Quantum) control plane. Credentials are write-only — the gateway never returns them. Pricing caps bound every hardware run (estimate before you run: Red Team & Security → Hardware estimate)." />
      <div className="grid cols-2 mb">
        <Card>
          <SectionTitle title="IBM Quantum credentials" sub="GET (status only) / PUT / POST /api/v1/admin/quantum/ibm-settings" />
          {ibm.loading ? <Loading /> : ibm.error ? <ErrorBox error={ibm.error} onRetry={ibm.reload} /> : ibm.data ? <div className="mb"><JsonView data={ibm.data} title="Credential status (no secrets)" /></div> : null}
          <TextField label="API token" type="password" mono value={token} onChange={setToken} placeholder="paste to set/replace" />
          <TextField label="Instance (CRN)" mono value={instance} onChange={setInstance} placeholder="paste to set/replace" />
          <BoolField label="Clear stored token" value={clearToken} onChange={setClearToken} />
          <BoolField label="Clear stored instance" value={clearInstance} onChange={setClearInstance} />
          <button className="btn primary" disabled={busy} onClick={saveIbm}>{busy ? <span className="spinner" /> : 'Save IBM settings (PUT)'}</button>
          <p className="small muted mt">POST to the same path is an alias, available in the API Explorer.</p>
        </Card>

        <Card>
          <SectionTitle title="Hardware pricing & caps" sub="GET/PUT /api/v1/admin/quantum/hardware-pricing" />
          {pricing.loading ? <Loading /> : pricing.error ? <ErrorBox error={pricing.error} onRetry={pricing.reload} /> : pricing.data ? <div className="mb"><JsonView data={pricing.data} title="Current pricing" /></div> : null}
          <div className="form-grid">
            <TextField label="QPU cost per minute (USD)" type="number" value={qpuPerMin} onChange={setQpuPerMin} />
            <TextField label="Max cost per job (USD)" type="number" value={maxPerJob} onChange={setMaxPerJob} />
            <TextField label="Max cost per session (USD)" type="number" value={maxPerSession} onChange={setMaxPerSession} />
            <TextField label="Red-team daily cap (USD)" type="number" value={dailyCap} onChange={setDailyCap} />
          </div>
          <BoolField label="Reset all to defaults" value={resetAll} onChange={setResetAll} />
          <button className="btn primary" disabled={busy} onClick={savePricing}>{busy ? <span className="spinner" /> : 'Save pricing (PUT)'}</button>
        </Card>
      </div>

      <Card>
        <SectionTitle title="Company hardware grants" sub="Per-company QPU access & USD caps live under Companies → detail → Quantum hardware access (POST /api/v1/admin/companies/{company_id}/hardware-access). Developers additionally need the quantum_hardware feature grant." />
        <EndpointRunner endpoint={byId('POST /api/v1/admin/quantum/ibm-settings')} />
        <EndpointRunner endpoint={byId('PUT /api/v1/admin/quantum/hardware-pricing')} />
      </Card>
    </div>
  );
}
