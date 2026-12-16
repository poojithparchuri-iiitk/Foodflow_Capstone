import { api } from '../../api.js';
import { usePoll } from '../../usePoll.js';

const LABELS = { fssai: 'FSSAI', gstin: 'GSTIN', pan: 'PAN', address: 'Address', cuisine: 'Cuisine', driving_licence: 'Driving licence', licence_expiry: 'Valid until', vehicle_type: 'Vehicle', number_plate: 'Number plate' };

export default function Admin() {
  const { data, error, reload } = usePoll('/admin', 4000);
  if (!data) return <p>{error || 'Loading...'}</p>;

  async function send(path, options) {
    try { await api(path, options); } catch (e) { window.alert(e.message); }
    reload();
  }
  const decide = (a, action) => {
    const reason = action === 'reject' ? window.prompt('Reason for rejecting?') : '';
    if (reason !== null) send(`/admin/users/${a.user_id}/${action}`, { method: 'POST', body: { reason } });
  };
  const pending = data.applications.filter(a => a.approval_status === 'PENDING');
  const decided = data.applications.filter(a => a.approval_status !== 'PENDING');

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">Waiting for approval ({pending.length})</h1>
      {!pending.length && <p className="text-stone-500">No new applications.</p>}
      {[...pending, ...decided].map(a => (
        <div key={a.user_id} className="card">
          <div className="flex flex-wrap justify-between gap-2 font-bold">
            <span>{a.role === 'RESTAURANT' ? `🏪 ${a.restaurant_name}` : `🛵 ${a.full_name}`}</span>
            <span>{a.approval_status}</span>
          </div>
          <p className="text-sm text-stone-500">{a.full_name} · {a.email} · {a.phone}</p>
          <div className="my-2 grid gap-1 text-sm sm:grid-cols-2">
            {Object.entries(a.licence).map(([k, v]) => <p key={k}><span className="text-stone-400">{LABELS[k] || k}:</span> {v}</p>)}
          </div>
          {a.approval_status !== 'APPROVED' && <button className="btn mr-2" onClick={() => decide(a, 'approve')}>Approve</button>}
          {a.approval_status !== 'REJECTED' && <button className="btn-light" onClick={() => decide(a, 'reject')}>Reject</button>}
        </div>
      ))}

      <h2 className="pt-4 text-xl font-extrabold">Restaurants ({data.restaurants.length})</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {data.restaurants.map(r => (
          <div key={r.RESTAURANT_ID} className="card flex items-center gap-3">
            <img src={r.IMAGE_URL} alt="" className="h-12 w-16 rounded-lg object-cover" />
            <p className="flex-1 text-sm font-bold">{r.RESTAURANT_NAME}{r.IS_AVAILABLE === 'N' && <span className="text-stone-400"> (hidden)</span>}</p>
            <button className="btn-light !text-red-600" onClick={() => window.confirm(`Delete ${r.RESTAURANT_NAME}, its menu and owner account?`) && send(`/admin/restaurants/${r.RESTAURANT_ID}`, { method: 'DELETE' })}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
