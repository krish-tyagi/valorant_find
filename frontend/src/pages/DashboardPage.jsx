import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Compass,
  Inbox,
  Mail,
  Pencil,
  Radio,
  Shield,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../api/client';
import { PlayerCardPreview } from '../components/PlayerCardPreview';

export function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    let active = true;
    profileApi
      .getMe()
      .then((res) => {
        if (active) setProfile(res.data?.profile || null);
      })
      .catch(() => {
        if (active) setProfile(null);
      })
      .finally(() => {
        if (active) setIsLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Today';

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#263646] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
            Player Dashboard
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-4xl">
            GOOD TO SEE YOU, {user?.username?.toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            {profile
              ? 'Your profile is ready. Find your next teammates or post an open squad.'
              : 'Create your player profile and start building your next squad.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/find"
            className="inline-flex items-center gap-2 rounded-sm bg-[#FF4655] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase shadow-lg shadow-[#FF4655]/15 transition hover:bg-[#FF5D6A]"
          >
            <Compass className="h-4 w-4" />
            Find Teammates
          </Link>
          <Link
            to="/requests"
            className="inline-flex items-center gap-2 rounded-sm border border-[#263646] bg-[#16212C] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase transition hover:border-[#FF4655]/60 hover:text-white"
          >
            <Inbox className="h-4 w-4 text-[#FF4655]" />
            Requests
          </Link>
        </div>
      </div>

      {!isLoadingProfile && !profile && (
        <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-sm border border-[#FF4655]/40 bg-gradient-to-r from-[#FF4655]/15 to-[#16212C] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[#FF4655] text-white">
              <UserPlus className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold tracking-wide text-white">
                COMPLETE YOUR PLAYER PROFILE
              </h2>
              <p className="mt-0.5 text-sm text-[#C5D2DE]">
                Add your Riot ID, rank, server, roles, and main agents so the right players can find you.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2.5 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A]"
          >
            Build Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          {profile ? (
            <div className="space-y-3">
              <PlayerCardPreview username={user?.username} profile={profile} />
              <Link
                to="/profile"
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#263646] bg-[#16212C] px-4 py-2.5 text-sm font-semibold text-[#ECE8E1] transition hover:border-[#FF4655] hover:text-white"
              >
                <Pencil className="h-4 w-4 text-[#FF4655]" />
                Edit Player Profile
              </Link>
            </div>
          ) : (
            <section className="rounded-sm border border-[#263646] bg-[#16212C] p-6">
              <h2 className="font-display flex items-center gap-2 text-xl font-bold tracking-wide text-white">
                <Shield className="h-5 w-5 text-[#FF4655]" />
                ACCOUNT DETAILS
              </h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center gap-3 rounded-sm border border-[#263646] bg-[#1A2633] p-3">
                  <User className="h-4 w-4 text-[#FF4655]" />
                  <div>
                    <dt className="text-xs text-[#8FA3B5]">Username</dt>
                    <dd className="font-medium text-white">{user?.username}</dd>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-sm border border-[#263646] bg-[#1A2633] p-3">
                  <Mail className="h-4 w-4 text-[#FF4655]" />
                  <div>
                    <dt className="text-xs text-[#8FA3B5]">Email</dt>
                    <dd className="font-medium text-white">{user?.email}</dd>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-sm border border-[#263646] bg-[#1A2633] p-3">
                  <Clock className="h-4 w-4 text-[#FF4655]" />
                  <div>
                    <dt className="text-xs text-[#8FA3B5]">Member since</dt>
                    <dd className="font-medium text-white">{memberSince}</dd>
                  </div>
                </div>
              </dl>
            </section>
          )}
        </div>

        <section className="overflow-hidden rounded-sm border border-[#263646] bg-[#16212C] lg:col-span-2">
          <div className="relative border-b border-[#263646] bg-gradient-to-br from-[#FF4655]/15 via-[#16212C] to-[#16212C] p-6 sm:p-8">
            <div className="pointer-events-none val-grid-bg absolute inset-0 opacity-30" />
            <div className="relative max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-emerald-300 uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Your next match starts here
              </span>
              <h2 className="font-display mt-4 text-2xl font-bold tracking-wide text-white sm:text-3xl">
                FIND YOUR PEOPLE.
                <br />
                <span className="text-[#FF4655]">WIN AS A TEAM.</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#AFC0CE]">
                Browse open squads, connect with players who fit your playstyle, or post your own
                requirements and build the stack you want.
              </p>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
            <Link
              to="/find"
              className="group flex items-start gap-3 rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/10 p-4 transition hover:border-[#FF4655] hover:bg-[#FF4655]/15"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#FF4655] text-white">
                <Radio className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display block text-lg font-bold tracking-wide text-white">
                  Live LFG board
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#AFC0CE]">
                  Browse squads or post who you need.
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#FF8C96] transition group-hover:translate-x-1" />
            </Link>

            <Link
              to="/requests"
              className="group flex items-start gap-3 rounded-sm border border-[#263646] bg-[#0F1923]/70 p-4 transition hover:border-[#FF4655]/50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#263646] bg-[#16212C] text-[#FF4655]">
                <Inbox className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display block text-lg font-bold tracking-wide text-white">
                  Squad requests
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#8FA3B5]">
                  Review invites and accepted party codes.
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#6B8094] transition group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
