import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Modal,
  ConfirmDialog, EndpointRunner, useAsync, useToast, StatusBadge,
} from '../components/ui';
import { endpointById } from '../api/endpoints';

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
      <SectionTitle title="Model inventory (29-model stack)" sub="GET /api/v1/models/status" action={
        status.data ? (
          <div className="row">
            <span className="badge primary">{(status.data as any).count} models</span>
            <span className="badge cyan">{(status.data as any).wired} wired</span>
          </div>
        ) : undefined
      } />
      {status.loading ? <Loading /> : status.error ? <ErrorBox error={status.error} onRetry={status.reload} /> : (
        <>
          <DataTable rows={models} columns={['id', 'name', 'status', 'loaded', 'docker_service']} />
          <details className="mt"><summary className="small muted" style={{ cursor: 'pointer' }}>Raw inventory payload</summary><div className="mt"><JsonView data={status.data} /></div></details>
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

function CompanyModels() {
  const { toast } = useToast();
  const models = useAsync(() => api.get('/api/v1/companies/models'), []);
  const [deleteFor, setDeleteFor] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);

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
        <SectionTitle title="Available models" sub="GET /api/v1/companies/models" />
        {models.loading ? <Loading /> : models.error ? <ErrorBox error={models.error} onRetry={models.reload} /> : (
          <DataTable rows={rows} actions={(r) => r.id ? <button className="btn sm danger" onClick={() => setDeleteFor(r)}>Remove provider</button> : undefined} />
        )}
      </Card>
      <Card className="mb">
        <SectionTitle title="Add model provider" sub="POST /api/v1/companies/models/providers — OpenAI-compatible BYO endpoint" />
        <EndpointRunner endpoint={byId('POST /api/v1/companies/models/providers')} />
      </Card>
      <Card>
        <SectionTitle title="Update / remove provider" sub="PATCH/DELETE /api/v1/companies/models/providers/{provider_id}" />
        <EndpointRunner endpoint={byId('PATCH /api/v1/companies/models/providers/{provider_id}')} />
        <EndpointRunner endpoint={byId('DELETE /api/v1/companies/models/providers/{provider_id}')} />
      </Card>
      <ConfirmDialog open={!!deleteFor} title="Remove provider?" body={<p>Deletes provider <span className="mono">{deleteFor?.id}</span>.</p>} confirmLabel="Remove" danger busy={busy} onConfirm={doDelete} onCancel={() => setDeleteFor(null)} />
    </div>
  );
}
