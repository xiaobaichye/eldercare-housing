import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { StartingPage } from '@/pages/StartingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegistrationPage } from '@/pages/RegistrationPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { FacilitySearchPage } from '@/pages/FacilitySearchPage';
import { FacilityDetailsPage } from '@/pages/FacilityDetailsPage';
import { FacilityReviewPage } from '@/pages/FacilityReviewPage';
import { FacilityContactPage } from '@/pages/FacilityContactPage';
import { FacilityBookmarksPage } from '@/pages/FacilityBookmarksPage';
import { StaffDashboardPage } from '@/pages/StaffDashboardPage';
import { ClaimRequestPage } from '@/pages/ClaimRequestPage';
import { AdminClaimReviewPage } from '@/pages/AdminClaimReviewPage';
import { AdminReviewReportsPage } from '@/pages/AdminReviewReportsPage';
import { ProfilePage } from '@/pages/ProfilePage';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<StartingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPasswordPage />} />
          <Route path="/facilities" element={<FacilitySearchPage />} />
          <Route path="/facilities/:id" element={<FacilityDetailsPage />} />
          <Route path="/facilities/:id/reviews" element={<FacilityReviewPage />} />
          <Route path="/facilities/:id/contact" element={<FacilityContactPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookmarks"
            element={
              <ProtectedRoute>
                <FacilityBookmarksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/claim"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <ClaimRequestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/claims"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminClaimReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminReviewReportsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/facilities" replace />} />
        </Routes>
      </main>
    </div>
  );
}
