import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Modal,
  TextField, SelectField, EndpointRunner, useAsync, useToast, StatusBadge,
} from '../components/ui';
import { endpointById } from '../api/endpoints';
import { DonutChart } from '../components/charts';

const byId = (id: string) => endpointById(id)!;

export default function MigrationsPage() {
  const { session } = useAuth();
  if (session?.tier === 'SUPER_ADMIN') return <SuperMigrations />;
  return <CompanyMigrations />;
}

function SuperMigrations() {
  const { toast } = useToast();
  const [status, setStatus] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const list = useAsync(
    () => api.get('/api/v1/admin/migrations', { query: { status: status || undefined, company_id: companyId || undefined } }),
    [status, companyId],
  );
  const rows: any[] = Array.isArray(list.data) ? list.data : ((list.data as any)?.migrations ?? []);

  const decide = async (migrationId: string, kind: 'approve' | 'reject' | 'schedule', extra: any = {}) => {
    try {
      await api.post(`/api/v1/admin/migrations/${migrationId}/${kind}`, { action: kind, ...extra });
      toast(`Migration ${kind}d`, 'ok');
      list.reload();
      setSelected(null);
    } catch (e) { toast(e instanceof Error ? e.message : `${kind} failed`, 'error'); }
  };

  return (
    <div>
      <PageHeader title="Migrations (platform)" sub="Cross-company migration requests with approve / reject / schedule control. Select a row to act." />
      <Card className="mb">
        <SectionTitle title="All migration requests" sub="GET /api/v1/admin/migrations" action={
          <div className="row">
            <SelectField label="Status" value={status} onChange={setStatus} options={['pending', 'approved', 'rejected', 'scheduled', 'running', 'completed', 'failed']} placeholder="All" />
            <TextField label="Company ID" mono value={companyId} onChange={setCompanyId} placeholder="filter…" />
          </div>
        } />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <DataTable rows={rows} columns={['id', 'name', 'company_id', 'status', 'created_at']} onRow={(r) => setSelected(r)} actions={(r) => (
            <span className="small muted">Review →</span>
          )} />
        )}
      </Card>

      <Modal open={!!selected} title={`Migration ${selected?.name || selected?.id || ''}`} sub="POST /api/v1/admin/migrations/{migration_id}/approve|reject|schedule" onClose={() => setSelected(null)} wide>
        {selected && <MigrationReview migration={selected} onDecide={decide} />}
      </Modal>
    </div>
  );
}

function MigrationReview({ migration, onDecide }: { migration: any; onDecide: (id: string, kind: 'approve' | 'reject' | 'schedule', extra?: any) => void }) {
  const [notes, setNotes] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const id = migration.id || migration.migration_id;
  return (
    <div>
      <div className="row mb"><StatusBadge status={migration.status} /><span className="badge mono">{id}</span></div>
      <div className="mb"><JsonView data={migration} /></div>
      <div className="form-grid">
        <TextField label="Notes" value={notes} onChange={setNotes} />
        <TextField label="Scheduled at (for schedule)" type="datetime-local" value={scheduledAt} onChange={setScheduledAt} />
      </div>
      <div className="row wrap">
        <button className="btn primary" onClick={() => onDecide(id, 'approve', { notes: notes || undefined })}>Approve</button>
        <button className="btn" onClick={() => onDecide(id, 'schedule', { notes: notes || undefined, scheduled_at: scheduledAt || undefined })}>Schedule</button>
        <button className="btn danger" onClick={() => onDecide(id, 'reject', { notes: notes || undefined })}>Reject</button>
      </div>
    </div>
  );
}

function CompanyMigrations() {
  const { toast } = useToast();
  const [selected, setSelected] = useState<any | null>(null);
  const list = useAsync(() => api.get('/api/v1/companies/migrations'), []);
  const rows: any[] = Array.isArray(list.data) ? list.data : ((list.data as any)?.migrations ?? []);

  const execute = async (migrationId: string) => {
    try {
      const res: any = await api.post(`/api/v1/companies/migrations/${migrationId}/execute`, {});
      toast(`Migration execution started (${res.status || 'running'})`, 'ok');
      list.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Execute failed', 'error'); }
  };

  return (
    <div>
      <PageHeader title="Migrations" sub="Your company's PQC migration configs: create, edit, delete and execute." />
      <Card className="mb">
        <SectionTitle title="Migration configs" sub="Saved post-quantum migration configurations" />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <>
            {rows.length > 0 && (() => {
              const counts: Record<string, number> = {};
              for (const r of rows) counts[r.status || 'configured'] = (counts[r.status || 'configured'] || 0) + 1;
              return (
                <div className="mb">
                  <DonutChart slices={Object.entries(counts).map(([label, value]) => ({ label, value }))} centerLabel={String(rows.length)} centerSub="migrations" />
                </div>
              );
            })()}
            <DataTable rows={rows} columns={['name', 'status', 'created_at', 'id']} onRow={(r) => setSelected(r)} actions={(r) => (
              <button className="btn sm primary" onClick={() => execute(r.id)}>Execute</button>
            )} />
          </>
        )}
      </Card>

      <Card className="mb">
        <SectionTitle title="Create migration config" sub="Define a new migration rule set" />
        <EndpointRunner endpoint={byId('POST /api/v1/companies/migrations')} />
      </Card>

      {selected && (
        <Modal open title={`Migration ${selected.name || selected.id}`} sub="Inspect, update, execute or delete" onClose={() => setSelected(null)} wide>
          <div className="mb"><JsonView data={selected} /></div>
          <EndpointRunner endpoint={byId('GET /api/v1/companies/migrations/{migration_id}')} initial={{ migration_id: selected.id }} />
          <EndpointRunner endpoint={byId('PATCH /api/v1/companies/migrations/{migration_id}')} initial={{ migration_id: selected.id }} />
          <EndpointRunner endpoint={byId('DELETE /api/v1/companies/migrations/{migration_id}')} initial={{ migration_id: selected.id }} />
          <EndpointRunner endpoint={byId('POST /api/v1/companies/migrations/{migration_id}/execute')} initial={{ migration_id: selected.id }} />
        </Modal>
      )}
    </div>
  );
}
