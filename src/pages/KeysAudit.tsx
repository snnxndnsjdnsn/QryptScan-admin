import { useState } from 'react';
import { api } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Modal,
  TextField, SelectField, Tabs, Pagination, usePagedList, useAsync, useToast, EndpointRunner,
} from '../components/ui';
import { endpointById } from '../api/endpoints';

const byId = (id: string) => endpointById(id)!;

export default function KeysAuditPage() {
  const [tab, setTab] = useState('keys');
  return (
    <div>
      <PageHeader title="Keys & audit (platform)" sub="Every PQC key on the platform and the immutable audit trail. Use filters to hunt compromised keys or trace an incident." />
      <Tabs tabs={[
        { id: 'keys', label: 'All keys' },
        { id: 'audit', label: 'Audit log' },
        { id: 'chain', label: 'Audit chain verify' },
      ]} active={tab} onChange={setTab} />
      {tab === 'keys' && <KeysTab />}
      {tab === 'audit' && <AuditTab />}
      {tab === 'chain' && <ChainTab />}
    </div>
  );
}

function KeysTab() {
  const [tier, setTier] = useState('');
  const [status, setStatus] = useState('');
  const [ownerType, setOwnerType] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const { toast } = useToast();

  const list = usePagedList<any>(async (limit, offset) => {
    const data: any = await api.get('/api/v1/admin/keys', {
      query: { tier: tier || undefined, status: status || undefined, owner_type: ownerType || undefined, company_id: companyId || undefined, limit },
    });
    void offset;
    return Array.isArray(data) ? data : (data.keys ?? []);
  }, [tier, status, ownerType, companyId]);

  const openKey = async (row: any) => {
    try {
      const fresh: any = await api.get(`/api/v1/admin/keys/${row.key_id || row.id}`);
      setSelected(fresh);
    } catch (e) { toast(e instanceof Error ? e.message : 'Failed to load key', 'error'); }
  };

  return (
    <Card>
      <SectionTitle title="All keys" sub="GET /api/v1/admin/keys (filtered) · GET /api/v1/admin/keys/{key_id}" action={<button className="btn sm" onClick={list.reload}>Refresh</button>} />
      <div className="form-grid mb">
        <SelectField label="Tier" value={tier} onChange={setTier} options={['super_admin', 'company_admin', 'developer']} placeholder="All tiers" />
        <SelectField label="Status" value={status} onChange={setStatus} options={['active', 'revoked', 'suspended', 'expired']} placeholder="All statuses" />
        <SelectField label="Owner type" value={ownerType} onChange={setOwnerType} options={['platform', 'company', 'developer']} placeholder="All owners" />
        <TextField label="Company ID" mono value={companyId} onChange={setCompanyId} placeholder="filter…" />
      </div>
      {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
        <>
          <DataTable rows={list.items} columns={['key_id', 'tier', 'owner_type', 'owner_id', 'status', 'created_at', 'expires_at']} onRow={openKey} />
          <p className="small muted mt">The gateway caps this list (limit ≤ 100); narrow with filters. Key material is never returned here.</p>
        </>
      )}
      <Modal open={!!selected} title={`Key ${selected?.key_id || ''}`} sub="GET /api/v1/admin/keys/{key_id}" onClose={() => setSelected(null)} wide>
        {selected && <JsonView data={selected} />}
      </Modal>
    </Card>
  );
}

function AuditTab() {
  const [eventType, setEventType] = useState('');
  const [actorKeyId, setActorKeyId] = useState('');
  const [targetType, setTargetType] = useState('');
  const [targetId, setTargetId] = useState('');
  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/admin/audit-log', {
      query: { limit, offset, event_type: eventType || undefined, actor_key_id: actorKeyId || undefined, target_type: targetType || undefined, target_id: targetId || undefined },
    }),
    [eventType, actorKeyId, targetType, targetId],
  );
  const rows: any[] = list.items;
  return (
    <Card>
      <SectionTitle title="Global audit log" sub="GET /api/v1/admin/audit-log — events: COMPANY_CREATED/UPDATED/SUSPENDED/DELETED, KEY_ISSUED/REVOKED/ROTATED, CONFIG_CHANGED…" />
      <div className="form-grid mb">
        <TextField label="Event type" value={eventType} onChange={setEventType} placeholder="KEY_ISSUED…" />
        <TextField label="Actor key ID" mono value={actorKeyId} onChange={setActorKeyId} />
        <TextField label="Target type" value={targetType} onChange={setTargetType} placeholder="company, key, model…" />
        <TextField label="Target ID" mono value={targetId} onChange={setTargetId} />
      </div>
      {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : rows.length ? (
        <>
          <DataTable rows={rows} columns={['timestamp', 'event_type', 'actor_key_id', 'target_type', 'target_id']} />
          <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
        </>
      ) : <JsonView data={rows} />}
    </Card>
  );
}

function ChainTab() {
  const { toast } = useToast();
  const entries = useAsync(() => api.get('/api/v1/audit/entries', { query: { limit: 50 } }), []);
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);

  const verify = async () => {
    setVerifying(true);
    try {
      const res: any = await api.post('/api/v1/audit/verify');
      setVerifyResult(res);
      toast('Audit chain verification finished', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Verify failed', 'error'); } finally { setVerifying(false); }
  };

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Verify audit chain" sub="POST /api/v1/audit/verify — recomputes the hash chain over stored entries" />
        <button className="btn primary" disabled={verifying} onClick={verify}>{verifying ? <span className="spinner" /> : 'Verify chain now'}</button>
        {verifyResult && <div className="mt"><JsonView data={verifyResult} title="Verification result" /></div>}
      </Card>
      <Card>
        <SectionTitle title="Recent audit entries" sub="GET /api/v1/audit/entries?limit=50" />
        {entries.loading ? <Loading /> : entries.error ? <ErrorBox error={entries.error} onRetry={entries.reload} /> : entries.data ? <JsonView data={entries.data} /> : null}
        <div className="mt"><EndpointRunner endpoint={byId('GET /api/v1/audit/entries')} /></div>
      </Card>
    </div>
  );
}
