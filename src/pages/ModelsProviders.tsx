import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Modal,
  ConfirmDialog, EndpointRunner, TextField, SelectField, useAsync, useToast, StatusBadge,
} from '../components/ui';
import { endpointById } from '../api/endpoints';
import { DonutChart } from '../components/charts';

const byId = (id: string) => endpointById(id)!;

export default function ModelsProvidersPage() {
  const { session } = useAuth();
  const isSA = session?.tier === 'SUPER_ADMIN';
  return (
    <div>
      <PageHeader
        title="Models & providers"
        sub={isSA
          ? 'Platform model fleet (deploy / patch / retire / metrics) and OpenAI-compatible LLM provider registry.'
          : 'Models available to your company and your own model providers (bring-your-own-endpoint).'}
      />
      <ModelStatusCard />
      {isSA ? <SuperModels /> : <CompanyModels />}
    </div>
  );
}

function ModelStatusCard() {
  const status = useAsync(() => api.get('/api/v1/models/status'), []);
  const models: any[] = (status.data as any)?.models ?? [];
  return (
    <Card className="mb">
      <SectionTitle title="Model inventory (29-model stack)" sub="Live status across all configured models" action={
        status.data ? (
          <div className="row">
            <span className="badge primary">{(status.data as any).count} models</span>
            <span className="badge cyan">{(status.data as any).wired} wired</span>
          </div>
        ) : undefined
      } />
      {status.loading ? <Loading /> : status.error ? <ErrorBox error={status.error} onRetry={status.reload} /> : (
        <>
          {models.length > 0 && (() => {
            const loaded = models.filter((m) => m.loaded || m.status === 'active' || m.status === 'ready').length;
            const standby = Math.max(0, models.length - loaded);
            return (
              <div className="mb">
                <DonutChart
                  slices={[
                    { label: 'Active / Loaded', value: loaded, color: '#22c55e' },
                    { label: 'Standby', value: standby, color: '#615fff' },
                  ]}
                  centerLabel={String(models.length)}
                  centerSub="models"
                />
              </div>
            );
          })()}
          <DataTable rows={models} columns={['id', 'name', 'status', 'loaded', 'docker_service']} />
          <details className="mt"><summary className="small muted" style={{ cursor: 'pointer' }}>Full inventory details</summary><div className="mt"><JsonView data={status.data} /></div></details>
        </>
      )}
    </Card>
  );
}

function SuperModels() {
  const { toast } = useToast();
  const models = useAsync(() => api.get('/api/v1/admin/models'), []);
  const providers = useAsync(() => api.get('/api/v1/admin/providers'), []);
  const [metricsFor, setMetricsFor] = useState<any | null>(null);
  const [retireFor, setRetireFor] = useState<any | null>(null);
  const [patchFor, setPatchFor] = useState<any | null>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const retire = async () => {
    if (!retireFor) return;
    setBusy(true);
    try {
      await api.post(`/api/v1/admin/models/${retireFor.id || retireFor.model_id}/retire`);
      toast('Model retired', 'ok');
      setRetireFor(null);
      models.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Retire failed', 'error'); } finally { setBusy(false); }
  };

  const testProvider = async (name: string) => {
    try {
      const res: any = await api.post(`/api/v1/admin/providers/${name}/test`);
      setTestResult({ provider: name, result: res });
      toast(`Connectivity test for ${name} finished`, 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Test failed', 'error'); }
  };

  const deleteProvider = async (name: string) => {
    try {
      await api.delete(`/api/v1/admin/providers/${name}`);
      toast(`Provider ${name} deleted`, 'ok');
      providers.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Delete failed', 'error'); }
  };

  const modelRows: any[] = Array.isArray(models.data) ? models.data : ((models.data as any)?.models ?? []);
  const providerRows: any[] = Array.isArray(providers.data) ? providers.data : ((providers.data as any)?.providers ?? []);

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Deployed models (Super Admin)" sub="GET /api/v1/admin/models · POST …/deploy · PATCH …/{model_id} · POST …/{model_id}/retire · GET …/{model_id}/metrics" />
        {models.loading ? <Loading /> : models.error ? <ErrorBox error={models.error} onRetry={models.reload} /> : (
          <DataTable rows={modelRows} columns={['id', 'name', 'version', 'status', 'docker_image', 'hardware_profile', 'deployed_at']} actions={(r) => (
            <div className="row">
              <button className="btn sm" onClick={() => setMetricsFor(r)}>Metrics</button>
              <button className="btn sm" onClick={() => setPatchFor(r)}>Patch</button>
              <button className="btn sm danger" onClick={() => setRetireFor(r)}>Retire</button>
            </div>
          )} />
        )}
        <details className="mt">
          <summary className="small muted" style={{ cursor: 'pointer' }}>Deploy a new model — POST /api/v1/admin/models/deploy</summary>
          <div className="mt"><EndpointRunner endpoint={byId('POST /api/v1/admin/models/deploy')} /></div>
        </details>
      </Card>

      <Card>
        <SectionTitle title="LLM providers (Super Admin)" sub="OpenAI-compatible endpoints the gateway can route generation/chat to" />
        {providers.loading ? <Loading /> : providers.error ? <ErrorBox error={providers.error} onRetry={providers.reload} /> : (
          <div className="mb">
            <DataTable rows={providerRows} columns={['name', 'display_name', 'provider_type', 'base_url', 'default_model', 'enabled', 'created_at']} actions={(r) => (
              <div className="row">
                <button className="btn sm" onClick={() => testProvider(r.name)}>Test</button>
                <button className="btn sm danger" onClick={() => deleteProvider(r.name)}>Delete</button>
              </div>
            )} />
          </div>
        )}
        {testResult && <div className="mb"><JsonView data={testResult} title="Connectivity test result" /></div>}
        <details className="mt" open>
          <summary className="small muted" style={{ cursor: 'pointer' }}>Register / update provider — POST &amp; PATCH /api/v1/admin/providers</summary>
          <div className="mt">
            <EndpointRunner endpoint={byId('POST /api/v1/admin/providers')} />
            <EndpointRunner endpoint={byId('GET /api/v1/admin/providers/{provider_name}')} />
            <EndpointRunner endpoint={byId('PATCH /api/v1/admin/providers/{provider_name}')} />
          </div>
        </details>
      </Card>

      <Modal open={!!metricsFor} title={`Metrics — ${metricsFor?.id || metricsFor?.model_id || ''}`} sub={`GET /api/v1/admin/models/${metricsFor?.id || metricsFor?.model_id}/metrics`} onClose={() => setMetricsFor(null)}>
        <MetricsBody modelId={metricsFor?.id || metricsFor?.model_id} />
      </Modal>

      <Modal open={!!patchFor} title={`Patch model — ${patchFor?.id || patchFor?.model_id || ''}`} sub="PATCH /api/v1/admin/models/{model_id} (free-form config JSON)" onClose={() => setPatchFor(null)} wide>
        <EndpointRunner endpoint={byId('PATCH /api/v1/admin/models/{model_id}')} initial={{ model_id: patchFor?.id || patchFor?.model_id }} defaultOpen />
      </Modal>

      <ConfirmDialog
        open={!!retireFor}
        title={`Retire model ${retireFor?.id || retireFor?.model_id || ''}?`}
        body={<p>This calls <span className="mono">POST /api/v1/admin/models/{"{model_id}"}/retire</span>. The model stops serving traffic.</p>}
        confirmLabel="Retire model" danger busy={busy}
        onConfirm={retire} onCancel={() => setRetireFor(null)}
      />
    </div>
  );
}

function MetricsBody({ modelId }: { modelId?: string }) {
  const m = useAsync(() => (modelId ? api.get(`/api/v1/admin/models/${modelId}/metrics`) : Promise.resolve(null)), [modelId]);
  if (m.loading) return <Loading />;
  if (m.error) return <ErrorBox error={m.error} onRetry={m.reload} />;
  return m.data ? <JsonView data={m.data} /> : <div className="muted">No metrics</div>;
}

const LLM_PRESETS = [
  { label: 'Code Engine (DeepSeek)', name: 'code-engine-deepseek', provider_type: 'openai_compatible', base_url: 'https://api.deepseek.com/v1', default_model: 'deepseek-coder', models: 'deepseek-coder, deepseek-chat' },
  { label: 'OpenAI', name: 'openai', provider_type: 'openai', base_url: 'https://api.openai.com/v1', default_model: 'gpt-4o', models: 'gpt-4o, gpt-4o-mini' },
  { label: 'NVIDIA NIM', name: 'nvidia-nim', provider_type: 'openai_compatible', base_url: 'https://integrate.api.nvidia.com/v1', default_model: 'deepseek-ai/deepseek-r1', models: 'deepseek-ai/deepseek-r1, meta/llama-3.3-70b-instruct' },
  { label: 'Anthropic', name: 'anthropic', provider_type: 'anthropic', base_url: 'https://api.anthropic.com/v1', default_model: 'claude-3-7-sonnet-latest', models: 'claude-3-7-sonnet-latest' },
  { label: 'Ollama (Local)', name: 'ollama-local', provider_type: 'openai_compatible', base_url: 'http://localhost:11434/v1', default_model: 'qwen2.5-coder:32b', models: 'qwen2.5-coder:32b, deepseek-coder-v2' },
];

function CompanyModels() {
  const { toast } = useToast();
  const models = useAsync(() => api.get('/api/v1/companies/models'), []);
  const [deleteFor, setDeleteFor] = useState<any | null>(null);
  const [editFor, setEditFor] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('code-engine-deepseek');
  const [providerType, setProviderType] = useState('openai_compatible');
  const [baseUrl, setBaseUrl] = useState('https://api.deepseek.com/v1');
  const [apiKey, setApiKey] = useState('');
  const [defaultModel, setDefaultModel] = useState('deepseek-coder');
  const [modelList, setModelList] = useState('deepseek-coder, deepseek-chat');

  const [editBaseUrl, setEditBaseUrl] = useState('');
  const [editApiKey, setEditApiKey] = useState('');
  const [editDefaultModel, setEditDefaultModel] = useState('');
  const [editModels, setEditModels] = useState('');

  const applyPreset = (p: typeof LLM_PRESETS[number]) => {
    setName(p.name);
    setProviderType(p.provider_type);
    setBaseUrl(p.base_url);
    setDefaultModel(p.default_model);
    setModelList(p.models);
  };

  const addProvider = async () => {
    if (!name.trim() || !baseUrl.trim() || !apiKey.trim()) {
      toast('Provider name, Base URL, and API Key are required', 'error');
      return;
    }
    setBusy(true);
    try {
      const parsedModels = modelList.split(',').map((s) => s.trim()).filter(Boolean);
      await api.post('/api/v1/companies/models/providers', {
        name: name.trim(),
        provider_type: providerType,
        base_url: baseUrl.trim(),
        api_key: apiKey.trim(),
        default_model: defaultModel.trim() || undefined,
        models: parsedModels.length ? parsedModels : undefined,
      });
      toast(`Provider "${name.trim()}" added`, 'ok');
      setApiKey('');
      models.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Failed to add provider', 'error'); } finally { setBusy(false); }
  };

  const openEdit = (r: any) => {
    setEditFor(r);
    setEditBaseUrl(r.base_url || '');
    setEditApiKey('');
    setEditDefaultModel(r.default_model || '');
    setEditModels(Array.isArray(r.models) ? r.models.join(', ') : '');
  };

  const saveEdit = async () => {
    if (!editFor) return;
    setBusy(true);
    try {
      const body: Record<string, unknown> = {};
      if (editBaseUrl.trim()) body.base_url = editBaseUrl.trim();
      if (editApiKey.trim()) body.api_key = editApiKey.trim();
      if (editDefaultModel.trim()) body.default_model = editDefaultModel.trim();
      const parsed = editModels.split(',').map((s) => s.trim()).filter(Boolean);
      if (parsed.length) body.models = parsed;
      await api.patch(`/api/v1/companies/models/providers/${editFor.id}`, body);
      toast('Provider updated', 'ok');
      setEditFor(null);
      models.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); } finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (!deleteFor) return;
    setBusy(true);
    try {
      await api.delete(`/api/v1/companies/models/providers/${deleteFor.id}`);
      toast('Provider removed', 'ok');
      setDeleteFor(null);
      models.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Delete failed', 'error'); } finally { setBusy(false); }
  };

  const rows: any[] = Array.isArray(models.data) ? models.data : ((models.data as any)?.models ?? (models.data as any)?.providers ?? []);
  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Code Engine & LLM provider configuration" sub="Connect your own DeepSeek, OpenAI, Anthropic, NVIDIA NIM, Ollama, or custom OpenAI-compatible endpoint" />
        <div className="row wrap mb" style={{ gap: 6 }}>
          {LLM_PRESETS.map((p) => (
            <button key={p.name} type="button" className={`btn sm ${name === p.name ? 'primary' : ''}`} onClick={() => applyPreset(p)}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="form-grid">
          <TextField label="Provider name *" value={name} onChange={setName} placeholder="e.g. code-engine-deepseek" />
          <SelectField label="Provider type" value={providerType} onChange={setProviderType} options={['openai_compatible', 'openai', 'anthropic', 'azure_openai', 'vllm', 'ollama']} />
          <TextField label="Base URL *" mono value={baseUrl} onChange={setBaseUrl} placeholder="https://api.deepseek.com/v1" />
          <TextField label="API Key *" type="password" mono value={apiKey} onChange={setApiKey} placeholder="sk-…" />
          <TextField label="Default model (Code Engine)" mono value={defaultModel} onChange={setDefaultModel} placeholder="deepseek-coder" />
          <TextField label="Supported models (comma-separated)" mono value={modelList} onChange={setModelList} placeholder="deepseek-coder, deepseek-chat" />
        </div>
        <div className="row mt">
          <button className="btn primary" disabled={busy || !name.trim() || !baseUrl.trim() || !apiKey.trim()} onClick={addProvider}>
            {busy ? <span className="spinner" /> : '+ Add Code Engine / LLM Provider'}
          </button>
        </div>
      </Card>

      <Card className="mb">
        <SectionTitle title="Available models & configured providers" sub="Models and custom providers configured for your company" />
        {models.loading ? <Loading /> : models.error ? <ErrorBox error={models.error} onRetry={models.reload} /> : (
          <DataTable rows={rows} actions={(r) => r.id ? (
            <div className="row" style={{ gap: 6 }}>
              <button className="btn sm" onClick={() => openEdit(r)}>Edit</button>
              <button className="btn sm danger" onClick={() => setDeleteFor(r)}>Remove</button>
            </div>
          ) : undefined} />
        )}
      </Card>

      <Modal open={!!editFor} title={`Update provider · ${editFor?.name || editFor?.id || ''}`} sub="Leave API Key blank to keep the existing encrypted key" onClose={() => setEditFor(null)}>
        <div className="form-grid">
          <TextField label="Base URL" mono value={editBaseUrl} onChange={setEditBaseUrl} />
          <TextField label="New API Key (optional)" type="password" mono value={editApiKey} onChange={setEditApiKey} placeholder="Leave blank to keep current" />
          <TextField label="Default model" mono value={editDefaultModel} onChange={setEditDefaultModel} />
          <TextField label="Models (comma-separated)" mono value={editModels} onChange={setEditModels} />
        </div>
        <div className="row mt" style={{ justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn" onClick={() => setEditFor(null)}>Cancel</button>
          <button className="btn primary" disabled={busy} onClick={saveEdit}>{busy ? <span className="spinner" /> : 'Save changes'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteFor} title="Remove provider?" body={<p>Deletes provider <span className="mono">{deleteFor?.name || deleteFor?.id}</span>.</p>} confirmLabel="Remove" danger busy={busy} onConfirm={doDelete} onCancel={() => setDeleteFor(null)} />
    </div>
  );
}
