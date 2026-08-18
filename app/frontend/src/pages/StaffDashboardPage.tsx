import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getFilterOptions,
  getMyFacilityProfile,
  updateFacilityProfile,
  updateCapacityInfo,
  updateRoomPricing,
  type StaffFacilityProfile,
  type RoomPricingInput,
} from '@/services/facilities';

type Tab = 'profile' | 'capacity' | 'pricing';

export function StaffDashboardPage() {
  const [tab, setTab] = useState<Tab>('profile');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<StaffFacilityProfile | null>(null);
  const [hasClaimed, setHasClaimed] = useState(false);

  const [description, setDescription] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [facilityType, setFacilityType] = useState('');
  const [levelOfCare, setLevelOfCare] = useState('');
  const [facilityTypeOptions, setFacilityTypeOptions] = useState<string[]>([]);
  const [levelOfCareOptions, setLevelOfCareOptions] = useState<string[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [totalBeds, setTotalBeds] = useState(0);
  const [availableBeds, setAvailableBeds] = useState(0);
  const [vacancyStatus, setVacancyStatus] = useState<'available' | 'full' | 'limited'>('available');
  useEffect(() => {
    setAvailableBeds((prev) => Math.min(prev, totalBeds));
  }, [totalBeds]);

  const [savingCapacity, setSavingCapacity] = useState(false);
  const [capacityMsg, setCapacityMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [rooms, setRooms] = useState<RoomPricingInput[]>([]);
  const [savingRooms, setSavingRooms] = useState(false);
  const [roomsMsg, setRoomsMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    getFilterOptions()
      .then((opts) => {
        setFacilityTypeOptions(opts.facilityTypes);
        setLevelOfCareOptions(opts.levelsOfCare);
      })
      .catch(() => { /* non-fatal: dropdowns will be empty */ });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyFacilityProfile();
        if (cancelled) return;
        setProfile(data);
        setHasClaimed(true);
        setDescription(data.description ?? '');
        setContactNo(data.contactNo ?? '');
        setContactEmail(data.contactEmail ?? '');
        setFacilityType(data.facilityType ?? '');
        setLevelOfCare(data.levelOfCare ?? '');
        if (data.capacity_info) {
          setTotalBeds(data.capacity_info.totalBeds);
          setAvailableBeds(data.capacity_info.availableBeds);
          setVacancyStatus(data.capacity_info.vacancyStatus);
        }
        if (data.room_pricing?.length) {
          setRooms(data.room_pricing.map((r) => ({ id: r.id, roomType: r.roomType, minMonthly: r.minMonthly, maxMonthly: r.maxMonthly })));
        }
      } catch {
        if (!cancelled) setHasClaimed(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await updateFacilityProfile({ description, contactNo, contactEmail, facilityType, levelOfCare });
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err: unknown) {
      const data =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: Record<string, string[] | string> } }).response?.data
          : null;
      let text = 'Failed to update profile.';
      if (data && typeof data === 'object') {
        const first = Object.values(data)[0];
        if (Array.isArray(first) && first.length) text = String(first[0]);
        else if (typeof first === 'string') text = first;
      }
      setProfileMsg({ type: 'error', text });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCapacity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCapacity(true);
    setCapacityMsg(null);
    try {
      await updateCapacityInfo({ totalBeds, availableBeds, vacancyStatus });
      setCapacityMsg({ type: 'success', text: 'Capacity updated successfully.' });
    } catch {
      setCapacityMsg({ type: 'error', text: 'Failed to update capacity.' });
    } finally {
      setSavingCapacity(false);
    }
  };

  const handleSaveRooms = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRooms(true);
    setRoomsMsg(null);
    try {
      const saved = await updateRoomPricing(rooms);
      setRooms(saved.map((r) => ({ id: r.id, roomType: r.roomType, minMonthly: r.minMonthly, maxMonthly: r.maxMonthly })));
      setRoomsMsg({ type: 'success', text: 'Room pricing updated successfully.' });
    } catch {
      setRoomsMsg({ type: 'error', text: 'Failed to update room pricing.' });
    } finally {
      setSavingRooms(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-teal-500 border-t-transparent" />
      </div>
    );
  }

  if (!hasClaimed || !profile) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl shadow-xl p-10">
            <div className="text-5xl mb-4">🏥</div>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">No Facility Claimed</h1>
            <p className="text-slate-600 mb-8">
              You haven't claimed a facility yet. Claim a facility first to manage its profile and capacity information.
            </p>
            <Link
              to="/claim"
              className="inline-block px-8 py-3 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition"
            >
              Claim a Facility
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Staff Dashboard</h1>
        <p className="text-slate-600 mb-2">
          Managing <span className="font-semibold text-slate-800">{profile.facility_name}</span>
          <span className="text-slate-400"> — {profile.facility_address}</span>
        </p>
        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          <Link to={`/facilities/${profile.facility}`} className="text-teal-600 hover:underline font-medium">
            View Public Page →
          </Link>
          <Link to="/claim" className="text-teal-600 hover:underline font-medium">
            Manage Claims →
          </Link>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('profile')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              tab === 'profile' ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Facility Profile
          </button>
          <button
            onClick={() => setTab('capacity')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              tab === 'capacity' ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Capacity Management
          </button>
          <button
            onClick={() => setTab('pricing')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              tab === 'pricing' ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Room Pricing
          </button>
        </div>

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-slate-800">Edit Facility Profile</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                value={contactNo}
                onChange={(e) => setContactNo(e.target.value)}
                placeholder="e.g. +65 6123 4567 or 91234567"
                pattern="^(?:\+?65)?[\s\-()]*[3689][\s\-()0-9]{7,}$"
                title="Enter a Singapore phone number (8 digits starting with 3, 6, 8, or 9)"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Facility Type</label>
              <select
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value)}
                className="select-styled w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">— Select a type —</option>
                {facilityTypeOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Level of Care</label>
              <select
                value={levelOfCare}
                onChange={(e) => setLevelOfCare(e.target.value)}
                className="select-styled w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">— Select a level —</option>
                {levelOfCareOptions.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            {profileMsg && (
              <p className={`text-sm ${profileMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {profileMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}

        {tab === 'capacity' && (
          <form onSubmit={handleSaveCapacity} className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-slate-800">Capacity Management</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Total Beds</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={String(totalBeds)}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setTotalBeds(isNaN(v) ? 0 : Math.max(0, v));
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Available Beds</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={String(availableBeds)}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setAvailableBeds(isNaN(v) ? 0 : Math.max(0, Math.min(totalBeds, v)));
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Vacancy Status</label>
              <select
                value={vacancyStatus}
                onChange={(e) => setVacancyStatus(e.target.value as 'available' | 'full' | 'limited')}
                className="select-styled w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="available">Available</option>
                <option value="limited">Limited</option>
                <option value="full">Full</option>
              </select>
            </div>
            {capacityMsg && (
              <p className={`text-sm ${capacityMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {capacityMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={savingCapacity}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
            >
              {savingCapacity ? 'Saving...' : 'Save Capacity'}
            </button>
          </form>
        )}

        {tab === 'pricing' && (
          <form onSubmit={handleSaveRooms} className="bg-white rounded-xl shadow p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">Room Pricing</h2>
              <button
                type="button"
                onClick={() => setRooms([...rooms, { roomType: '', minMonthly: '', maxMonthly: '' }])}
                className="text-sm px-3 py-1 bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 font-medium transition"
              >
                + Add Room Type
              </button>
            </div>

            {rooms.length === 0 && (
              <p className="text-slate-500 text-sm">No room types added yet. Click "Add Room Type" to get started.</p>
            )}

            {rooms.map((room, i) => (
              <div key={i} className="flex flex-wrap gap-3 items-end border border-slate-200 rounded-lg p-4">
                <div className="flex-1 min-w-[140px]">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Room Type</label>
                  <input
                    type="text"
                    required
                    value={room.roomType}
                    onChange={(e) => { const copy = [...rooms]; copy[i] = { ...copy[i], roomType: e.target.value }; setRooms(copy); }}
                    placeholder="e.g. Single Room"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div className="w-[130px]">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Min $/month</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={room.minMonthly}
                    onChange={(e) => { const copy = [...rooms]; copy[i] = { ...copy[i], minMonthly: e.target.value }; setRooms(copy); }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div className="w-[130px]">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Max $/month</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={room.maxMonthly}
                    onChange={(e) => { const copy = [...rooms]; copy[i] = { ...copy[i], maxMonthly: e.target.value }; setRooms(copy); }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setRooms(rooms.filter((_, j) => j !== i))}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition"
                >
                  Remove
                </button>
              </div>
            ))}

            {roomsMsg && (
              <p className={`text-sm ${roomsMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {roomsMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={savingRooms}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
            >
              {savingRooms ? 'Saving...' : 'Save Room Pricing'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
