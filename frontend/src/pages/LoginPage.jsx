import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-sm border border-[#263646] bg-[#16212C] p-7 sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
            Agent Access
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white">
            LOG IN
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Sign in to find teammates and manage your squad.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3 text-sm text-[#FFB3B9]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="jett@example.com"
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8FA3B5] hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#FF4655] px-4 py-2.5 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#8FA3B5]">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-[#FF4655] hover:text-[#FF5D6A]">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
