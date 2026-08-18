import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFacilities, getFilterOptions, type Facility } from '@/services/facilities';
import type { FilterOptions } from '@/types';

export function FacilitySearchPage() {
  const [search, setSearch] = useState('');
  const [facilityType, setFacilityType] = useState('');
  const [levelOfCare, setLevelOfCare] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [ordering, setOrdering] = useState<string>('name');
  const [page, setPage] = useState(1);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    facilityTypes: [],
    levelsOfCare: [],
  });

  useEffect(() => {
    getFilterOptions()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      getFacilities({
        search: search || undefined,
        facilityType: facilityType || undefined,
        levelOfCare: levelOfCare || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        ordering: ordering === 'newest' ? '-created_at' : 'name',
        page,
      })
        .then((res) => {
          if (!controller.signal.aborted) {
            setFacilities(res.results);
            setTotalCount(res.count);
          }
        })
        .catch(() => { if (!controller.signal.aborted) setError('Failed to load facilities.'); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, facilityType, levelOfCare, minPrice, maxPrice, ordering, page]);

  const totalPages = Math.ceil(totalCount / 20) || 1;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Search Facilities</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-56 flex-shrink-0 space-y-4">
            <div>
              <label htmlFor="filter-type" className="block text-sm font-medium text-slate-700 mb-1">
                Facility Type
              </label>
              <select
                id="filter-type"
                value={facilityType}
                onChange={(e) => { setFacilityType(e.target.value); setPage(1); }}
                className="select-styled w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">All Types</option>
                {filterOptions.facilityTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-care" className="block text-sm font-medium text-slate-700 mb-1">
                Level of Care
              </label>
              <select
                id="filter-care"
                value={levelOfCare}
                onChange={(e) => { setLevelOfCare(e.target.value); setPage(1); }}
                className="select-styled w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">All Levels</option>
                {filterOptions.levelsOfCare.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Min Price ($/month)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                placeholder="e.g. 500"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max Price ($/month)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                placeholder="e.g. 5000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            {(facilityType || levelOfCare || minPrice || maxPrice) && (
              <button
                onClick={() => { setFacilityType(''); setLevelOfCare(''); setMinPrice(''); setMaxPrice(''); setPage(1); }}
                className="text-sm text-teal-600 hover:text-teal-700 hover:underline"
              >
                Clear filters
              </button>
            )}
          </aside>

          <main className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by name or address..."
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
              <select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                className="select-styled px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="name">Sort by Name</option>
                <option value="newest">Sort by Newest</option>
              </select>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">{error}</div>
            )}

            {loading ? (
              <div className="text-center py-12 text-slate-500">Loading...</div>
            ) : facilities.length === 0 ? (
              <div className="text-center py-12 text-slate-500">No facilities found.</div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {facilities.map((f) => (
                  <Link
                    key={f.id}
                    to={`/facilities/${f.id}`}
                    className="group block p-5 bg-white rounded-xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition-all"
                  >
                    <h3 className="font-semibold text-slate-800 group-hover:text-teal-700 transition-colors">
                      {f.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">{f.address}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {f.facilityType && (
                      <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-teal-50 text-teal-700">
                        {f.facilityType}
                      </span>)}
                      {f.levelOfCare && (
                      <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
                        {f.levelOfCare}
                      </span>)}
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-sm">
                      {f.average_rating != null ? (
                        <>
                          <span className="text-amber-500">★</span>
                          <span className="font-medium text-slate-700">{f.average_rating.toFixed(1)}</span>
                        </>
                      ) : (
                        <span className="text-slate-400 text-xs">No reviews yet</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition"
                >
                  Next
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
