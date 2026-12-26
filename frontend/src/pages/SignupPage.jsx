import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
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

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      await signup({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-sm border border-[#263646] bg-[#16212C] p-7 sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
            New Recruit
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white">
            CREATE ACCOUNT
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Register to build your player profile and squad up.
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
            <label htmlFor="username" className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              minLength={3}
              maxLength={24}
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
              placeholder="RadiantAce"
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
            />
            <p className="mt-1 text-xs text-[#6B8094]">
              3–24 characters: letters, numbers, underscores, or hyphens.
            </p>
          </div>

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
              placeholder="agent@example.com"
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
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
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

          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#FF4655] px-4 py-2.5 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Sign Up
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#8FA3B5]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#FF4655] hover:text-[#FF5D6A]">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
