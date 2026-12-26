import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Crosshair, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestsApi } from '../api/client';
import { getSocket } from '../utils/socket';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setPendingCount(0);
      setMobileMenuOpen(false);
      return undefined;
    }

    let active = true;
    const refreshSummary = () => {
      requestsApi
        .getSummary()
        .then((res) => {
          if (active) setPendingCount(res.data?.pendingIncoming || 0);
        })
        .catch(() => {
          // Ignore transient summary errors
        });
    };

    refreshSummary();

    const socket = getSocket();
    if (!socket) {
      return () => {
        active = false;
      };
    }

    const handleCreated = () => setPendingCount((prev) => prev + 1);
    const handleConnect = () => refreshSummary();
    const handleSummaryRefresh = () => refreshSummary();

    socket.on('request:created', handleCreated);
    socket.on('connect', handleConnect);
    window.addEventListener('requests:summary-changed', handleSummaryRefresh);

    return () => {
      active = false;
      socket.off('request:created', handleCreated);
      socket.off('connect', handleConnect);
      window.removeEventListener('requests:summary-changed', handleSummaryRefresh);
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? 'bg-[#FF4655]/15 text-white border border-[#FF4655]/40'
        : 'text-[#8FA3B5] border border-transparent hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#263646] bg-[#0F1923]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-2.5 text-[#ECE8E1] transition-colors hover:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#FF4655] text-white shadow-sm">
              <Crosshair className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-bold tracking-wider">
              VAL<span className="text-[#FF4655]">FIND</span>
            </span>
          </Link>

          {isAuthenticated && (
            <nav className="hidden items-center gap-1.5 md:flex">
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/find" className={navLinkClass}>
                Find Teammates
              </NavLink>
              <NavLink to="/requests" className={navLinkClass}>
                Requests
                {pendingCount > 0 && (
                  <span className="rounded-xs bg-[#FF4655] px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </nav>
          )}
        </div>

        <nav className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-sm border border-[#263646] bg-[#16212C] px-3 py-1.5 text-sm transition hover:border-[#FF4655]/60 sm:flex"
              >
                <User className="h-4 w-4 text-[#FF4655]" />
                <span className="font-medium text-[#ECE8E1]">{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden cursor-pointer items-center gap-2 rounded-sm border border-[#263646] bg-[#1A2633] px-3.5 py-1.5 text-sm font-medium text-[#ECE8E1] transition hover:border-[#FF4655] hover:text-white sm:inline-flex"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Log out</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#263646] bg-[#16212C] text-[#ECE8E1] transition hover:border-[#FF4655] md:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-sm px-3.5 py-1.5 text-sm font-medium text-[#ECE8E1] transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-sm bg-[#FF4655] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#FF5D6A]"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>

      {isAuthenticated && mobileMenuOpen && (
        <div className="border-t border-[#263646] bg-[#0F1923] px-4 py-3 md:hidden">
          <nav className="mx-auto grid max-w-6xl gap-2">
            {[
              ['Dashboard', '/dashboard'],
              ['Find Teammates', '/find'],
              ['Requests', '/requests'],
              ['Profile', '/profile'],
            ].map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-sm border px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border-[#FF4655]/40 bg-[#FF4655]/15 text-white'
                      : 'border-[#263646] bg-[#16212C] text-[#A8BAC9] hover:text-white'
                  }`
                }
              >
                {label}
                {label === 'Requests' && pendingCount > 0 && (
                  <span className="rounded-sm bg-[#FF4655] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={async () => {
                setMobileMenuOpen(false);
                await logout();
                navigate('/');
              }}
              className="mt-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#263646] bg-[#1A2633] px-3 py-2.5 text-sm font-medium text-[#ECE8E1]"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
