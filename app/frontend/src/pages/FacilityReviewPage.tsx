import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getFacilityDetail } from '@/services/facilities';
import { getReviews, createReview, updateReview, deleteReview, reportReview, type Review } from '@/services/reviews';
import { useAuth } from '@/contexts/AuthContext';

const REPORT_REASONS = [
  { value: 'offensive', label: 'Offensive or hateful' },
  { value: 'spam', label: 'Spam or misleading' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'other', label: 'Other' },
];

export function FacilityReviewPage() {
  const { id } = useParams<{ id: string }>();
  const [facilityName, setFacilityName] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState('');
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [reportingId, setReportingId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('offensive');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportMsg, setReportMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { isAuthenticated, user } = useAuth();

  const refreshReviews = async () => {
    if (!id) return;
    const list = await getReviews(Number(id));
    setReviews(list);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getFacilityDetail(Number(id)).then((f) => {
        setFacilityName(f.name);
      }),
      getReviews(Number(id)).then(setReviews),
    ]).catch(() => setError('Failed to load data.')).finally(() => setLoading(false));
  }, [id]);

  const userReview = reviews.find((r) => r.user === user?.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      await createReview(Number(id), text, rating);
      setText('');
      setRating(5);
      await refreshReviews();
    } catch (err: unknown) {
      const res = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: Record<string, string[]> } }).response?.data
        : null;
      const msg = res?.facility?.[0] ?? res?.detail ?? 'Failed to submit review.';
      setSubmitError(typeof msg === 'string' ? msg : 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review: Review) => {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditText(review.text);
    setEditError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError('');
  };

  const handleEditSave = async () => {
    if (editingId === null) return;
    setEditError('');
    setEditSaving(true);
    try {
      await updateReview(editingId, { text: editText, rating: editRating });
      setEditingId(null);
      await refreshReviews();
    } catch {
      setEditError('Failed to update review.');
    } finally {
      setEditSaving(false);
    }
  };

  const startReport = (reviewId: number) => {
    setReportingId(reviewId);
    setReportReason('offensive');
    setReportDetails('');
    setReportMsg(null);
  };

  const cancelReport = () => {
    setReportingId(null);
    setReportMsg(null);
  };

  const handleReport = async () => {
    if (reportingId === null) return;
    setReportSubmitting(true);
    setReportMsg(null);
    try {
      const res = await reportReview(reportingId, reportReason, reportDetails);
      setReportMsg({ type: 'success', text: res.detail });
      setTimeout(() => { setReportingId(null); setReportMsg(null); }, 2000);
    } catch (err: unknown) {
      const detail =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : undefined;
      setReportMsg({ type: 'error', text: detail || 'Failed to submit report.' });
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!window.confirm('Are you sure you want to delete this review? This cannot be undone.')) {
      return;
    }
    setDeleting(reviewId);
    try {
      await deleteReview(reviewId);
      await refreshReviews();
    } catch {
      setEditError('Failed to delete review.');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to={`/facilities/${id}`} className="text-teal-600 hover:underline mb-4 inline-block">
          ← Back to Facility
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Reviews for {facilityName}</h1>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
        )}

        {isAuthenticated && !userReview && user?.role !== 'staff' && (
          <form onSubmit={handleSubmit} className="mt-6 p-6 bg-white rounded-xl shadow space-y-4">
            <h2 className="font-semibold text-slate-800">Write a Review</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`text-2xl ${n <= rating ? 'text-amber-400' : 'text-slate-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="review-text" className="block text-sm font-medium text-slate-700 mb-1">
                Your Review
              </label>
              <textarea
                id="review-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            {submitError && <p className="text-sm text-red-600">{submitError}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        <div className="mt-8 space-y-4">
          <h2 className="font-semibold text-slate-800">All Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-slate-500">No reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-4 bg-white rounded-xl shadow">
                {editingId === r.id ? (
                  <div className="space-y-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setEditRating(n)}
                          className={`text-2xl ${n <= editRating ? 'text-amber-400' : 'text-slate-300'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                    {editError && <p className="text-sm text-red-600">{editError}</p>}
                    <div className="flex gap-2">
                      <button
                        onClick={handleEditSave}
                        disabled={editSaving}
                        className="px-4 py-1.5 bg-teal-600 text-white rounded text-sm hover:bg-teal-700 disabled:opacity-50"
                      >
                        {editSaving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-4 py-1.5 border border-slate-300 rounded text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <span className="text-amber-400">
                        {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                      </span>
                      <span className="text-sm text-slate-500">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-slate-700">{r.text}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-xs text-slate-400">
                        {r.user_username || r.user_email || `User #${r.user}`}
                      </p>
                      <div className="flex gap-2">
                        {user && r.user === user.id && (
                          <>
                            <button
                              onClick={() => startEdit(r)}
                              className="text-xs text-teal-600 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(r.id)}
                              disabled={deleting === r.id}
                              className="text-xs text-red-600 hover:underline disabled:opacity-50"
                            >
                              {deleting === r.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </>
                        )}
                        {isAuthenticated && user && r.user !== user.id && (
                          <button
                            onClick={() => startReport(r.id)}
                            className="text-xs text-slate-400 hover:text-red-500 hover:underline"
                          >
                            Report
                          </button>
                        )}
                      </div>
                    </div>
                    {reportingId === r.id && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg space-y-2 border border-red-200">
                        <p className="text-sm font-medium text-red-700">Report this review</p>
                        <select
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          className="select-styled w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-400 focus:border-red-400"
                        >
                          {REPORT_REASONS.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </select>
                        <textarea
                          value={reportDetails}
                          onChange={(e) => setReportDetails(e.target.value)}
                          placeholder="Additional details (optional)"
                          rows={2}
                          maxLength={500}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-400 focus:border-red-400"
                        />
                        {reportMsg && (
                          <p className={`text-sm ${reportMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {reportMsg.text}
                          </p>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={handleReport}
                            disabled={reportSubmitting}
                            className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                          >
                            {reportSubmitting ? 'Submitting...' : 'Submit Report'}
                          </button>
                          <button
                            onClick={cancelReport}
                            className="px-3 py-1 border border-slate-300 rounded text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
