import { useState, useEffect } from 'react';
import { getReviewReports, adminDeleteReview, dismissReport, type ReviewReport } from '@/services/reviews';

export function AdminReviewReportsPage() {
  const [reports, setReports] = useState<ReviewReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getReviewReports()
      .then(setReports)
      .catch(() => setError('Failed to load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteReview = async (report: ReviewReport) => {
    if (!window.confirm(`Delete the review by ${report.review_user_email}? This will also remove all reports for this review.`)) return;
    setProcessing(report.id);
    try {
      await adminDeleteReview(report.review);
      setReports((prev) => prev.filter((r) => r.review !== report.review));
    } catch {
      setError('Failed to delete review.');
    } finally {
      setProcessing(null);
    }
  };

  const handleDismiss = async (reportId: number) => {
    setProcessing(reportId);
    try {
      await dismissReport(reportId);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
    } catch {
      setError('Failed to dismiss report.');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Reported Reviews</h1>
        {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">{error}</div>}
        {reports.length === 0 ? (
          <p className="text-slate-500">No reported reviews.</p>
        ) : (
          <div className="space-y-4">
            {reports.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{r.facility_name}</p>
                    <p className="text-xs text-slate-400">
                      Reported by {r.reporter_email} · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-red-50 text-red-700 capitalize">
                    {r.reason.replace('_', ' ')}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg">
                  <div className="flex gap-2 mb-1">
                    <span className="text-amber-400 text-sm">
                      {'★'.repeat(r.review_rating)}{'☆'.repeat(5 - r.review_rating)}
                    </span>
                    <span className="text-xs text-slate-500">by {r.review_user_email}</span>
                  </div>
                  <p className="text-sm text-slate-700">{r.review_text}</p>
                </div>

                {r.details && (
                  <p className="text-sm text-slate-600">
                    <span className="font-medium">Reporter's note:</span> {r.details}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => handleDeleteReview(r)}
                    disabled={processing === r.id}
                    className="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    Delete Review
                  </button>
                  <button
                    onClick={() => handleDismiss(r.id)}
                    disabled={processing === r.id}
                    className="px-3 py-1.5 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    Dismiss Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
