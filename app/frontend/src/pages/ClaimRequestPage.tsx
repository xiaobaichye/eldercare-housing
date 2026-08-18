import { useState, useEffect } from 'react';
import { getFacilities, type Facility } from '@/services/facilities';
import { getClaims, createClaim } from '@/services/claims';

export function ClaimRequestPage() {
  const [search, setSearch] = useState('');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [position, setPosition] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [myClaims, setMyClaims] = useState<Awaited<ReturnType<typeof getClaims>>>([]);

  const hasApproved = myClaims.some((c) => c.claimStatus === 'approved');
  const hasPending = myClaims.some((c) => c.claimStatus === 'pending');
  const canSubmit = !hasApproved && !hasPending;

  useEffect(() => {
    if (search.length < 2) {
      setFacilities([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      getFacilities({ search, page: 1 })
        .then((res) => { if (!controller.signal.aborted) setFacilities(res.results); })
        .catch(() => { if (!controller.signal.aborted) setFacilities([]); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search]);

  useEffect(() => {
    getClaims().then(setMyClaims).catch(() => setMyClaims([]));
  }, [refreshKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility) {
      setError('Please select a facility.');
      return;
    }
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await createClaim(selectedFacility.id, position, officialEmail);
      setSuccess('Claim submitted successfully. An admin will review it.');
      setRefreshKey((k) => k + 1);
      setSelectedFacility(null);
      setPosition('');
      setOfficialEmail('');
    } catch (err: unknown) {
      const res =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: Record<string, unknown> } }).response?.data
          : null;
      if (res && typeof res === 'object') {
        const msgs = Object.values(res).flat();
        if (msgs.length) {
          setError(msgs.join(' '));
          return;
        }
      }
      setError('Failed to submit claim.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Claim a Facility</h1>

        {hasApproved && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-medium">You already manage a facility.</p>
            <p className="text-green-700 text-sm mt-1">
              A staff member can only manage one facility at a time. Your existing claims are shown below.
            </p>
          </div>
        )}

        {!hasApproved && hasPending && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 font-medium">You have a pending claim.</p>
            <p className="text-amber-700 text-sm mt-1">
              Wait for an admin to review it before submitting another. Your claims are shown below.
            </p>
          </div>
        )}

        {canSubmit && (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Search Facility</label>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or address..."
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
              {loading && <p className="mt-1 text-sm text-slate-500">Searching...</p>}
              {facilities.length > 0 && (
                <ul className="mt-2 border border-slate-200 rounded-lg divide-y max-h-48 overflow-y-auto">
                  {facilities.map((f) => (
                    <li key={f.id} className="p-3">
                      <button
                        type="button"
                        onClick={() => setSelectedFacility(f)}
                        className="w-full text-left hover:bg-slate-50"
                      >
                        <span className="font-medium">{f.name}</span>
                        <span className="text-sm text-slate-500 ml-2">{f.address}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {selectedFacility && (
              <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
                <h2 className="font-semibold text-slate-800">Selected: {selectedFacility.name}</h2>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Position</label>
                  <input
                    type="text"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    required
                    placeholder="e.g. Care Manager"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={officialEmail}
                    onChange={(e) => setOfficialEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                {error && <p className="text-red-600 text-sm">{error}</p>}
                {success && <p className="text-green-600 text-sm">{success}</p>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Claim'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFacility(null)}
                    className="px-6 py-2 border border-slate-300 rounded-lg"
                  >
                    Clear
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {myClaims.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold text-slate-800 mb-4">Your Claims</h2>
            <div className="space-y-2">
              {myClaims.map((c) => (
                <div
                  key={c.id}
                  className="p-4 bg-white rounded-lg shadow flex justify-between items-center"
                >
                  <div>
                    <span className="font-medium">
                      {c.facility_name ?? `Facility #${c.facility}`}
                    </span>
                    <span className={`ml-2 text-sm ${
                      c.claimStatus === 'pending' ? 'text-amber-600' :
                      c.claimStatus === 'approved' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ({c.claimStatus})
                    </span>
                  </div>
                  <span className="text-sm text-slate-500">
                    {new Date(c.dateTime).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
