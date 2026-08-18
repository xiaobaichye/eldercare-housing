import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getFacilityDetail } from '@/services/facilities';

export function FacilityContactPage() {
  const { id } = useParams<{ id: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getFacilityDetail(Number(id))
      .then((f) => {
        setName(f.name);
        if (f.profile) {
          setEmail(f.profile.contactEmail || '');
          setPhone(f.profile.contactNo || '');
        }
      })
      .catch(() => setError('Failed to load facility.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <Link to={`/facilities/${id}`} className="text-teal-600 hover:underline mb-4 inline-block">
          ← Back to Facility
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Contact {name}</h1>
        {error ? (
          <p className="mt-4 text-red-600">{error}</p>
        ) : (
          <div className="mt-6 space-y-4">
            {email && (
              <div>
                <p className="text-sm font-medium text-slate-500">Email</p>
                <a href={`mailto:${email}`} className="text-teal-600 hover:underline">{email}</a>
              </div>
            )}
            {phone && (
              <div>
                <p className="text-sm font-medium text-slate-500">Phone</p>
                <a href={`tel:${phone}`} className="text-teal-600 hover:underline">{phone}</a>
              </div>
            )}
            {!email && !phone && (
              <p className="text-slate-500">No contact information available.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
