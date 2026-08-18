import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const close = () => setOpen(false);

  const navLinks = (
    <>
      <Link to="/facilities" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
        Facilities
      </Link>
      {isAuthenticated && (
        <>
          <Link to="/bookmarks" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
            Bookmarks
          </Link>
          {user?.role === 'staff' && (
            <>
              <Link to="/staff/dashboard" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
                Dashboard
              </Link>
              <Link to="/claim" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
                Claim Facility
              </Link>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <Link to="/admin/claims" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
                Claims
              </Link>
              <Link to="/admin/reports" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
                Reports
              </Link>
            </>
          )}
        </>
      )}
    </>
  );

  const authSection = isAuthenticated ? (
    <>
      <span className="hidden md:inline text-slate-300">|</span>
      <Link to="/profile" onClick={close} className="text-slate-500 hover:text-teal-600 transition-colors truncate max-w-[180px] min-w-0">
        {user?.email}
      </Link>
      <button
        onClick={handleLogout}
        className="text-red-500 hover:text-red-700 font-medium transition-colors"
      >
        Logout
      </button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={close} className="text-slate-600 hover:text-teal-600 transition-colors">
        Login
      </Link>
      <Link to="/register" onClick={close} className="px-3 py-1.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-colors text-center">
        Register
      </Link>
    </>
  );

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link to="/" className="text-lg font-bold text-teal-600 shrink-0">
          ElderCare
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-5 text-sm">
          {navLinks}
          {authSection}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-slate-600 hover:text-slate-800"
          aria-label="Toggle menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-3 text-sm shadow-lg">
          {navLinks}
          <hr className="border-slate-200" />
          {authSection}
        </div>
      )}
    </nav>
  );
}
