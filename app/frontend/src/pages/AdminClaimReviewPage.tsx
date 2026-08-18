import { useState, useEffect } from 'react';
import { getClaims, verifyClaim } from '@/services/claims';
import type { FacilityClaim } from '@/types';

export function AdminClaimReviewPage() {
  const [claims, setClaims] = useState<FacilityClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getClaims()
      .then((list) => setClaims(list.filter((c) => c.claimStatus === 'pending')))
      .catch(() => setError('Failed to load claims.'))
      .finally(() => setLoading(false));
  }, []);

  const handleVerify = async (claimId: number, newStatus: 'approved' | 'rejected') => {
    setError('');
    setProcessing(claimId);
    try {
      await verifyClaim(claimId, newStatus);
      setClaims((prev) => prev.filter((c) => c.id !== claimId));
    } catch (err: unknown) {
      const res =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: Record<string, unknown> } }).response?.data
          : null;
      if (res && typeof res === 'object') {
        const detail = res.detail;
        if (typeof detail === 'string') {
          setError(detail);
          return;
        }
        const msgs = Object.values(res).flat();
        if (msgs.length) {
          setError(msgs.join(' '));
          return;
        }
      }
      setError('Failed to update claim.');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Review Claims</h1>
        {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">{error}</div>}
        {claims.length === 0 ? (
          <p className="text-slate-500">No pending claims.</p>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
            <table className="min-w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Facility</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Staff Email</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Position</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-slate-800">{c.facility_name ?? `Facility #${c.facility}`}</td>
                    <td className="px-5 py-3 text-slate-600">{c.staff_email ?? 'N/A'}</td>
                    <td className="px-5 py-3 text-slate-600">{c.position}</td>
                    <td className="px-5 py-3 text-slate-500 text-sm">{new Date(c.dateTime).toLocaleDateString()}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleVerify(c.id, 'approved')}
                          disabled={processing === c.id}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleVerify(c.id, 'rejected')}
                          disabled={processing === c.id}
                          className="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
