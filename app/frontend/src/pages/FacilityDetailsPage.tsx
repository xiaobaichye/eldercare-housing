import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getFacilityDetail, type FacilityDetail } from '@/services/facilities';
import { toggleBookmark, getBookmarks } from '@/services/bookmarks';
import { getReviews, type Review } from '@/services/reviews';
import { useAuth } from '@/contexts/AuthContext';

// Fix Leaflet's default marker icon not loading in bundlers like Vite
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
});

export function FacilityDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [facility, setFacility] = useState<FacilityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getFacilityDetail(Number(id)).then(setFacility),
      getReviews(Number(id)).then(setReviews),
    ])
      .catch(() => setError('Failed to load facility.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    getBookmarks()
      .then((list) => {
        const b = list.find((x) => x.facility === Number(id));
        if (b) {
          setBookmarked(true);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, id]);

  const handleBookmark = async () => {
    if (!id) return;
    setBookmarkLoading(true);
    try {
      const result = await toggleBookmark(Number(id));
      if ('status' in result && result.status === 'removed') {
        setBookmarked(false);
      } else {
        setBookmarked(true);
      }
    } catch {
      setError('Failed to toggle bookmark.');
    } finally {
      setBookmarkLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error || !facility)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600">{error || 'Facility not found.'}</p>
      </div>
    );

  const profile = facility.profile;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{facility.name}</h1>
              <p className="text-slate-600 mt-1">{facility.address}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {facility.facilityType && (
                <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-teal-50 text-teal-700">
                  {facility.facilityType}
                </span>)}
                {facility.levelOfCare && (
                <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
                  {facility.levelOfCare}
                </span>)}
              </div>
            </div>
            {isAuthenticated && (
              <button
                onClick={handleBookmark}
                disabled={bookmarkLoading}
                className="px-4 py-2 rounded-lg border border-teal-600 text-teal-600 hover:bg-teal-50 disabled:opacity-50"
              >
                {bookmarked ? 'Remove Bookmark' : 'Bookmark'}
              </button>
            )}
          </div>

          {facility.latitude != null && facility.longitude != null && (
            <section className="mt-6">
              <h2 className="text-lg font-semibold text-slate-800">Location</h2>
              <div className="mt-2 rounded-xl overflow-hidden border border-slate-200" style={{ height: 300 }}>
                <MapContainer
                  center={[facility.latitude, facility.longitude]}
                  zoom={16}
                  scrollWheelZoom={false}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[facility.latitude, facility.longitude]}>
                    <Popup>{facility.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </section>
          )}

          {profile && (
            <>
              {profile.description && (
                <section className="mt-6">
                  <h2 className="text-lg font-semibold text-slate-800">Description</h2>
                  <p className="mt-2 text-slate-600 whitespace-pre-wrap">{profile.description}</p>
                </section>
              )}

              {(profile.contactEmail || profile.contactNo) && (
                <section className="mt-6">
                  <h2 className="text-lg font-semibold text-slate-800">Contact</h2>
                  <div className="mt-2 space-y-1 text-slate-600">
                    {profile.contactEmail && <p>Email: {profile.contactEmail}</p>}
                    {profile.contactNo && <p>Phone: {profile.contactNo}</p>}
                  </div>
                </section>
              )}

              {profile.capacity_info && (
                <section className="mt-6">
                  <h2 className="text-lg font-semibold text-slate-800">Capacity</h2>
                  <div className="mt-2 text-slate-600">
                    <p>Beds: {profile.capacity_info.availableBeds} / {profile.capacity_info.totalBeds} available</p>
                    <p className="capitalize">Status: {profile.capacity_info.vacancyStatus}</p>
                  </div>
                </section>
              )}

              {profile.room_pricing && profile.room_pricing.length > 0 && (
                <section className="mt-6">
                  <h2 className="text-lg font-semibold text-slate-800">Room Pricing</h2>
                  <p className="text-sm text-slate-500 mt-1">Monthly rates</p>
                  <div className="mt-2 overflow-x-auto">
                    <table className="min-w-full border border-slate-200 rounded-lg">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-4 py-2 text-left text-sm font-medium">Room Type</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">Min</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">Max</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profile.room_pricing.map((r) => (
                          <tr key={r.id} className="border-t border-slate-200">
                            <td className="px-4 py-2">{r.roomType}</td>
                            <td className="px-4 py-2">${r.minMonthly}</td>
                            <td className="px-4 py-2">${r.maxMonthly}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}

          <section className="mt-6">
            <h2 className="text-lg font-semibold text-slate-800">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-slate-500">No reviews yet. Be the first to leave a review!</p>
            ) : (
              <div className="mt-2">
                <p className="text-slate-600">
                  {reviews.length} review{reviews.length !== 1 ? 's' : ''} — Average:{' '}
                  <span className="text-amber-500">★</span>{' '}
                  <span className="font-medium text-slate-700">{(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)}</span>
                </p>
              </div>
            )}
          </section>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to={`/facilities/${id}/reviews`}
              className="text-teal-600 hover:underline font-medium"
            >
              {reviews.length === 0 ? 'Write a Review →' : 'View All Reviews →'}
            </Link>
            {profile && (profile.contactEmail || profile.contactNo) && (
              <Link
                to={`/facilities/${id}/contact`}
                className="text-teal-600 hover:underline font-medium"
              >
                Contact Facility →
              </Link>
            )}
            {isAuthenticated && user?.role === 'staff' && (
              <Link
                to="/claim"
                className="text-teal-600 hover:underline font-medium"
              >
                Claim this Facility →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
