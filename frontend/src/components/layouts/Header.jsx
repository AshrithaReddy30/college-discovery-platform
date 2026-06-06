import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useCompareStore } from '../../store/compareStore';
import { GraduationCap, Bookmark, Scale, LogOut, User, Menu, X } from 'lucide-react';

export default function Header() {
  const { isAuthenticated, user, logout, fetchSavedData } = useAuthStore();
  const { colleges } = useCompareStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSavedData();
    }
  }, [isAuthenticated, fetchSavedData]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white shadow-md shadow-primary-200">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
            EdPath
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/colleges"
            className={`text-sm font-medium transition-colors hover:text-primary-600 ${
              isActive('/colleges') ? 'text-primary-600 font-semibold' : 'text-slate-600'
            }`}
          >
            Find Colleges
          </Link>
          
          <Link
            to="/compare"
            className={`relative flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary-600 ${
              isActive('/compare') ? 'text-primary-600 font-semibold' : 'text-slate-600'
            }`}
          >
            <Scale className="h-4 w-4" />
            Compare
            {colleges.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                {colleges.length}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary-600 ${
                  isActive('/dashboard') ? 'text-primary-600 font-semibold' : 'text-slate-600'
                }`}
              >
                <User className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50 flex items-center gap-1"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log In
              </Link>
              <Link to="/login?signup=true" className="btn btn-primary btn-sm rounded-lg px-4 py-2">
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus:outline-none md:hidden"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-inner md:hidden">
          <nav className="flex flex-col gap-4">
            <Link
              to="/colleges"
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium py-1.5 ${
                isActive('/colleges') ? 'text-primary-600 font-bold' : 'text-slate-600'
              }`}
            >
              Find Colleges
            </Link>
            
            <Link
              to="/compare"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between text-sm font-medium py-1.5 ${
                isActive('/compare') ? 'text-primary-600 font-bold' : 'text-slate-600'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Scale className="h-4 w-4" />
                Compare
              </div>
              {colleges.length > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">
                  {colleges.length}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <>
                <div className="h-px bg-slate-100 my-1" />
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-1.5 text-sm font-medium py-1.5 ${
                    isActive('/dashboard') ? 'text-primary-600 font-bold' : 'text-slate-600'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-1.5 text-sm font-medium text-red-600 py-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="h-px bg-slate-100 my-1" />
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="btn btn-outline btn-sm w-full py-2.5 text-center"
                >
                  Log In
                </Link>
                <Link
                  to="/login?signup=true"
                  onClick={() => setIsOpen(false)}
                  className="btn btn-primary btn-sm w-full py-2.5 text-center"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
