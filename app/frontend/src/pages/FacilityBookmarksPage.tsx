import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarks, toggleBookmark, type Bookmark } from '@/services/bookmarks';

export function FacilityBookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getBookmarks()
      .then(setBookmarks)
      .catch(() => setError('Failed to load bookmarks.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (facilityId: number) => {
    setError('');
    try {
      await toggleBookmark(facilityId);
      setBookmarks((prev) => prev.filter((b) => b.facility !== facilityId));
    } catch {
      setError('Failed to remove bookmark.');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">My Bookmarks</h1>
        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">{error}</div>
        )}
        {bookmarks.length === 0 ? (
          <p className="text-slate-500">No bookmarks yet.</p>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors"
              >
                <Link
                  to={`/facilities/${b.facility}`}
                  className="flex-1 group"
                >
                  <h3 className="font-semibold text-slate-800 group-hover:text-teal-700 transition-colors">
                    {b.facility_name ?? `Facility #${b.facility}`}
                  </h3>
                  {b.facility_address && (
                    <p className="text-sm text-slate-500 mt-0.5">{b.facility_address}</p>
                  )}
                  {b.facility_type && (
                    <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium rounded-full bg-teal-50 text-teal-700">
                      {b.facility_type}
                    </span>
                  )}
                </Link>
                <button
                  onClick={() => handleRemove(b.facility)}
                  className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
