import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Link2,
  Mic,
  MicOff,
  Save,
  Shield,
  Swords,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../api/client';
import { PlayerCardPreview } from '../components/PlayerCardPreview';
import {
  AGENTS_BY_ROLE,
  AVAILABILITY,
  GAME_MODES,
  LANGUAGES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  ROLE_STYLES,
  SERVER_GROUPS,
  buildTrackerUrl,
  isSafeTrackerUrl,
} from '../constants/valorant';

const DEFAULT_FORM = {
  riotId: '',
  trackerUrl: '',
  server: 'Mumbai',
  rank: 'Gold 1',
  peakRank: '',
  primaryRole: 'Duelist',
  secondaryRoles: [],
  mainAgents: [],
  playstyle: 'Competitive',
  preferredModes: ['Competitive'],
  hasMic: true,
  languages: ['English'],
  availability: ['Evening'],
  lookingForParty: true,
  bio: '',
};

const RIOT_ID_REGEX = /^.{3,16}#[a-zA-Z0-9]{3,5}$/;

export function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [agentRoleFilter, setAgentRoleFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    profileApi
      .getMe()
      .then((res) => {
        if (!active) return;
        const p = res.data?.profile;
        if (p) {
          setHasExistingProfile(true);
          setForm({
            riotId: p.riotId || '',
            trackerUrl: p.trackerUrl || '',
            server: p.server || 'Mumbai',
            rank: p.rank || 'Gold 1',
            peakRank: p.peakRank || '',
            primaryRole: p.primaryRole || 'Duelist',
            secondaryRoles: p.secondaryRoles || [],
            mainAgents: p.mainAgents || [],
            playstyle: p.playstyle || 'Competitive',
            preferredModes: p.preferredModes?.length ? p.preferredModes : ['Competitive'],
            hasMic: typeof p.hasMic === 'boolean' ? p.hasMic : true,
            languages: p.languages?.length ? p.languages : ['English'],
            availability: p.availability || [],
            lookingForParty: typeof p.lookingForParty === 'boolean' ? p.lookingForParty : true,
            bio: p.bio || '',
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load profile.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const clearFeedback = () => {
    if (error) setError('');
    if (success) setSuccess('');
  };

  const setField = (key, value) => {
    clearFeedback();
    setForm((prev) => {
      if (key === 'primaryRole') {
        return {
          ...prev,
          primaryRole: value,
          secondaryRoles: prev.secondaryRoles.filter((r) => r !== value),
        };
      }
      return { ...prev, [key]: value };
    });
  };

  const toggleArrayItem = (key, item, { max, min = 0 } = {}) => {
    clearFeedback();
    setForm((prev) => {
      const current = prev[key];
      const exists = current.includes(item);

      if (exists) {
        if (current.length <= min) return prev;
        return { ...prev, [key]: current.filter((v) => v !== item) };
      }

      if (max && current.length >= max) {
        return prev;
      }

      return { ...prev, [key]: [...current, item] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearFeedback();

    const trimmedRiotId = form.riotId.trim();
    if (!RIOT_ID_REGEX.test(trimmedRiotId)) {
      setError('Enter a valid Riot ID like TenZ#0505 (3–16 chars, #, then 3–5 letters/numbers).');
      return;
    }

    const trimmedTrackerUrl = form.trackerUrl.trim();
    if (trimmedTrackerUrl && !isSafeTrackerUrl(trimmedTrackerUrl)) {
      setError(
        'Enter a valid Tracker.gg profile link (e.g. https://tracker.gg/valorant/profile/riot/Name%23TAG/overview).'
      );
      return;
    }

    if (form.mainAgents.length < 1 || form.mainAgents.length > 3) {
      setError('Please select between 1 and 3 main agents.');
      return;
    }

    if (form.preferredModes.length < 1) {
      setError('Please select at least 1 preferred game mode.');
      return;
    }

    if (form.languages.length < 1) {
      setError('Please select at least 1 language.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await profileApi.saveMe({
        ...form,
        riotId: trimmedRiotId,
        trackerUrl: trimmedTrackerUrl,
        bio: form.bio.trim(),
      });
      if (res.data?.profile) {
        setHasExistingProfile(true);
        setSuccess(
          hasExistingProfile
            ? 'Player profile updated.'
            : 'Player profile created! You are ready to find teammates.'
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to save player profile.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm text-[#8FA3B5]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FF4655] border-t-transparent" />
          Loading your player profile...
        </div>
      </main>
    );
  }

  const visibleAgentGroups =
    agentRoleFilter === 'All'
      ? Object.entries(AGENTS_BY_ROLE)
      : [[agentRoleFilter, AGENTS_BY_ROLE[agentRoleFilter]]];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#263646] pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#8FA3B5] transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
            {hasExistingProfile ? 'Edit Dossier' : 'New Dossier'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-4xl">
            {hasExistingProfile ? 'PLAYER PROFILE' : 'CREATE YOUR PLAYER PROFILE'}
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Your rank, server, roles, and agents power teammate discovery and matchmaking scores.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setField('lookingForParty', !form.lookingForParty)}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
            form.lookingForParty
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-[#263646] bg-[#16212C] text-[#8FA3B5] hover:border-[#FF4655]/50'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              form.lookingForParty ? 'bg-emerald-400' : 'bg-[#5B7083]'
            }`}
          />
          {form.lookingForParty ? 'Looking for Party' : 'Not Looking'}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          {error && (
            <div className="flex items-start gap-2.5 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3.5 text-sm text-[#FFB3B9]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 rounded-sm border border-emerald-500/50 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {/* Section 1: Identity & Rank */}
          <section className="rounded-sm border border-[#263646] bg-[#16212C] p-6">
            <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold tracking-wide text-white">
              <Shield className="h-5 w-5 text-[#FF4655]" />
              IDENTITY &amp; RANK
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="riotId"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                >
                  Riot ID
                </label>
                <input
                  id="riotId"
                  type="text"
                  required
                  value={form.riotId}
                  onChange={(e) => setField('riotId', e.target.value)}
                  placeholder="TenZ#0505"
                  className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
                />
                <p className="mt-1 text-xs text-[#6B8094]">Format: Name#TAG (e.g. Jett#IND1)</p>
              </div>

              <div>
                <label
                  htmlFor="server"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                >
                  Server Region
                </label>
                <select
                  id="server"
                  value={form.server}
                  onChange={(e) => setField('server', e.target.value)}
                  className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white transition outline-none focus:border-[#FF4655]"
                >
                  {SERVER_GROUPS.map((group) => (
                    <optgroup key={group.region} label={group.region} className="bg-[#0F1923]">
                      {group.servers.map((srv) => (
                        <option key={srv} value={srv}>
                          {srv}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="rank"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                >
                  Current Rank
                </label>
                <select
                  id="rank"
                  value={form.rank}
                  onChange={(e) => setField('rank', e.target.value)}
                  className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white transition outline-none focus:border-[#FF4655]"
                >
                  {RANKS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="peakRank"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                >
                  Peak Rank <span className="font-normal text-[#6B8094]">(optional)</span>
                </label>
                <select
                  id="peakRank"
                  value={form.peakRank}
                  onChange={(e) => setField('peakRank', e.target.value)}
                  className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white transition outline-none focus:border-[#FF4655]"
                >
                  <option value="">None / Same as current</option>
                  {RANKS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="trackerUrl"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                  >
                    <Link2 className="h-3.5 w-3.5 text-[#FF4655]" />
                    Tracker.gg Profile Link{' '}
                    <span className="font-normal text-[#6B8094]">(optional)</span>
                  </label>

                  {RIOT_ID_REGEX.test(form.riotId.trim()) && (
                    <button
                      type="button"
                      onClick={() => setField('trackerUrl', buildTrackerUrl(form.riotId))}
                      className="cursor-pointer text-[11px] font-semibold text-[#FF4655] transition hover:text-[#FF5D6A]"
                    >
                      Auto-fill from Riot ID
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    id="trackerUrl"
                    type="url"
                    value={form.trackerUrl}
                    onChange={(e) => setField('trackerUrl', e.target.value)}
                    placeholder="https://tracker.gg/valorant/profile/riot/TenZ%230505/overview"
                    className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
                  />
                  {isSafeTrackerUrl(form.trackerUrl.trim()) && (
                    <a
                      href={form.trackerUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open Tracker.gg profile"
                      className="inline-flex shrink-0 items-center justify-center rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/15 px-3.5 text-xs font-semibold text-[#FF8C96] transition hover:bg-[#FF4655] hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#6B8094]">
                  Must start with <span className="text-[#8FA3B5]">https://tracker.gg/valorant/profile/</span>
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Roles & Agents */}
          <section className="rounded-sm border border-[#263646] bg-[#16212C] p-6">
            <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold tracking-wide text-white">
              <Swords className="h-5 w-5 text-[#FF4655]" />
              ROLES &amp; MAIN AGENTS
            </h2>

            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                Primary Role
              </p>
              <div className="flex flex-wrap gap-2">
                {ROLES.map((role) => {
                  const active = form.primaryRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setField('primaryRole', role)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-semibold tracking-wide transition ${
                        active
                          ? ROLE_STYLES[role]
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                  Secondary Roles <span className="font-normal text-[#6B8094]">(up to 2)</span>
                </p>
                <span className="text-xs text-[#8FA3B5]">{form.secondaryRoles.length}/2</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ROLES.filter((role) => role !== form.primaryRole).map((role) => {
                  const selected = form.secondaryRoles.includes(role);
                  const disabled = !selected && form.secondaryRoles.length >= 2;
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleArrayItem('secondaryRoles', role, { max: 2 })}
                      className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                  Main Agents <span className="font-normal text-[#6B8094]">(pick 1–3)</span>
                </p>
                <span
                  className={`text-xs font-semibold ${
                    form.mainAgents.length > 0 ? 'text-emerald-400' : 'text-[#FF4655]'
                  }`}
                >
                  {form.mainAgents.length}/3 selected
                </span>
              </div>

              <div className="mb-3 flex flex-wrap gap-1.5">
                {['All', 'Duelist', 'Initiator', 'Controller', 'Sentinel'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAgentRoleFilter(tab)}
                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase transition ${
                      agentRoleFilter === tab
                        ? 'bg-[#FF4655] text-white'
                        : 'bg-[#0F1923] text-[#8FA3B5] hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="space-y-3 rounded-sm border border-[#263646] bg-[#0F1923] p-4">
                {visibleAgentGroups.map(([role, agents]) => (
                  <div key={role}>
                    <p className="mb-1.5 text-[10px] font-semibold tracking-widest text-[#6B8094] uppercase">
                      {role}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {agents.map((agent) => {
                        const selected = form.mainAgents.includes(agent);
                        const disabled = !selected && form.mainAgents.length >= 3;
                        return (
                          <button
                            key={agent}
                            type="button"
                            disabled={disabled}
                            onClick={() => toggleArrayItem('mainAgents', agent, { max: 3 })}
                            className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
                              selected
                                ? ROLE_STYLES[role]
                                : 'border-[#263646] bg-[#16212C] text-[#C5D2DE] hover:border-[#49617A] hover:text-white'
                            }`}
                          >
                            {agent}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 3: Playstyle & Comms */}
          <section className="rounded-sm border border-[#263646] bg-[#16212C] p-6">
            <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold tracking-wide text-white">
              <UserCheck className="h-5 w-5 text-[#FF4655]" />
              PLAYSTYLE &amp; COMMS
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                  Playstyle
                </p>
                <div className="flex flex-wrap gap-2">
                  {PLAYSTYLES.map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setField('playstyle', style)}
                      className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
                        form.playstyle === style
                          ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                  Voice Comms
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setField('hasMic', true)}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-semibold transition ${
                      form.hasMic
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                    Has Mic
                  </button>
                  <button
                    type="button"
                    onClick={() => setField('hasMic', false)}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-semibold transition ${
                      !form.hasMic
                        ? 'border-[#FF4655]/60 bg-[#FF4655]/15 text-white'
                        : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
                    }`}
                  >
                    <MicOff className="h-4 w-4" />
                    No Mic
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                Preferred Modes
              </p>
              <div className="flex flex-wrap gap-2">
                {GAME_MODES.map((mode) => {
                  const selected = form.preferredModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => toggleArrayItem('preferredModes', mode, { min: 1 })}
                      className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                  Languages <span className="font-normal text-[#6B8094]">(up to 5)</span>
                </p>
                <span className="text-xs text-[#8FA3B5]">{form.languages.length}/5</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => {
                  const selected = form.languages.includes(lang);
                  const disabled = !selected && form.languages.length >= 5;
                  return (
                    <button
                      key={lang}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleArrayItem('languages', lang, { min: 1, max: 5 })}
                      className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                Availability
              </p>
              <div className="flex flex-wrap gap-2">
                {AVAILABILITY.map((slot) => {
                  const selected = form.availability.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleArrayItem('availability', slot)}
                      className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                          : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="bio"
                  className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
                >
                  Bio <span className="font-normal text-[#6B8094]">(optional)</span>
                </label>
                <span className="text-xs text-[#6B8094]">{form.bio.length}/280</span>
              </div>
              <textarea
                id="bio"
                rows={3}
                maxLength={280}
                value={form.bio}
                onChange={(e) => setField('bio', e.target.value)}
                placeholder="Chill comms, IGLing on Ascent/Haven, looking for a consistent duo/trio..."
                className="w-full resize-none rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
              />
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/dashboard"
              className="rounded-sm border border-[#263646] bg-[#16212C] px-5 py-2.5 text-sm font-medium text-[#ECE8E1] transition hover:border-[#3D5268] hover:text-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#FF4655] px-6 py-2.5 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {hasExistingProfile ? 'Save Changes' : 'Create Profile'}
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-24">
            <PlayerCardPreview username={user?.username} profile={form} isPreview />
          </div>
        </aside>
      </div>
    </main>
  );
}
