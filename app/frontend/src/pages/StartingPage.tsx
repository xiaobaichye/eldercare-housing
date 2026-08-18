import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function StartingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-slate-100 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl font-bold text-slate-800 mb-4 tracking-tight">
            ElderCare Housing
          </h1>
          <p className="text-xl text-slate-600 mb-10 leading-relaxed">
            Find the perfect housing facility for your loved ones. Search, compare, and connect
            with trusted elder care facilities in your area.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Link
                  to="/facilities"
                  className="px-8 py-4 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-700 shadow-lg hover:shadow-xl transition-all"
                >
                  Browse Facilities
                </Link>
                {user?.role === 'staff' && (
                  <>
                    <Link
                      to="/staff/dashboard"
                      className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-xl border-2 border-teal-600 hover:bg-teal-50 shadow-lg hover:shadow-xl transition-all"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/claim"
                      className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-xl border-2 border-teal-600 hover:bg-teal-50 shadow-lg hover:shadow-xl transition-all"
                    >
                      Claim Facility
                    </Link>
                  </>
                )}
                {user?.role === 'admin' && (
                  <Link
                    to="/admin/claims"
                    className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-xl border-2 border-teal-600 hover:bg-teal-50 shadow-lg hover:shadow-xl transition-all"
                  >
                    Review Claims
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-8 py-4 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-700 shadow-lg hover:shadow-xl transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-xl border-2 border-teal-600 hover:bg-teal-50 shadow-lg hover:shadow-xl transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
