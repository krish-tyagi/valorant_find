import { useEffect, useState } from 'react';
import { AlertCircle, Lock, Mic, MicOff, Radio, Save, X } from 'lucide-react';
import {
  GAME_MODES,
  LANGUAGES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  ROLE_STYLES,
  SERVER_GROUPS,
} from '../constants/valorant';

const DURATIONS = [
  { value: 1, label: '1 hour' },
  { value: 2, label: '2 hours' },
  { value: 4, label: '4 hours' },
  { value: 8, label: '8 hours' },
];

function buildInitialForm(editingPost, myProfile) {
  if (editingPost) {
    return {
      title: editingPost.title || '',
      note: editingPost.note || '',
      server: editingPost.server || 'Mumbai',
      mode: editingPost.mode || 'Competitive',
      minRank: editingPost.minRank || 'Gold 1',
      maxRank: editingPost.maxRank || 'Platinum 1',
      rolesNeeded: editingPost.rolesNeeded?.length ? editingPost.rolesNeeded : ['Flex'],
      slotsNeeded: editingPost.slotsNeeded || 1,
      playstyle: editingPost.playstyle || 'Competitive',
      hasMicRequired: typeof editingPost.hasMicRequired === 'boolean' ? editingPost.hasMicRequired : true,
      languages: editingPost.languages?.length ? editingPost.languages : ['English'],
      durationHours: 2,
      partyCode: editingPost.partyCode || '',
    };
  }

  const userRankIdx = myProfile?.rank ? RANKS.indexOf(myProfile.rank) : RANKS.indexOf('Gold 1');
  const safeIdx = userRankIdx >= 0 ? userRankIdx : 9;
  const minIdx = Math.max(0, safeIdx - 2);
  const maxIdx = Math.min(RANKS.length - 1, safeIdx + 2);

  return {
    title: '',
    note: '',
    server: myProfile?.server || 'Mumbai',
    mode: myProfile?.preferredModes?.[0] || 'Competitive',
    minRank: RANKS[minIdx],
    maxRank: RANKS[maxIdx],
    rolesNeeded: ['Controller'],
    slotsNeeded: 1,
    playstyle: myProfile?.playstyle || 'Competitive',
    hasMicRequired: myProfile?.hasMic ?? true,
    languages: myProfile?.languages?.length ? myProfile.languages : ['English'],
    durationHours: 2,
    partyCode: '',
  };
}

export function CreateLfgModal({ isOpen, onClose, onSubmit, editingPost = null, myProfile = null }) {
  const [form, setForm] = useState(() => buildInitialForm(editingPost, myProfile));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(editingPost, myProfile));
      setError('');
    }
  }, [isOpen, editingPost, myProfile]);

  if (!isOpen) return null;

  const setField = (key, value) => {
    if (error) setError('');
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'minRank' && RANKS.indexOf(value) > RANKS.indexOf(prev.maxRank)) {
        next.maxRank = value;
      }
      if (key === 'maxRank' && RANKS.indexOf(value) < RANKS.indexOf(prev.minRank)) {
        next.minRank = value;
      }
      return next;
    });
  };

  const toggleItem = (key, value, { min = 0, max } = {}) => {
    if (error) setError('');
    setForm((prev) => {
      const current = prev[key];
      const exists = current.includes(value);
      if (exists) {
        if (current.length <= min) return prev;
        return { ...prev, [key]: current.filter((v) => v !== value) };
      }
      if (max && current.length >= max) return prev;
      return { ...prev, [key]: [...current, value] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const title = form.title.trim();
    if (title.length < 5) {
      setError('Title must be at least 5 characters.');
      return;
    }

    if (form.rolesNeeded.length < 1) {
      setError('Select at least 1 role you need.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...form,
        title,
        note: form.note.trim(),
        slotsNeeded: Number(form.slotsNeeded),
        durationHours: Number(form.durationHours),
        partyCode: form.partyCode.trim().toUpperCase(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save teammate requirement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#263646] bg-[#16212C] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#263646] bg-[#16212C] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#FF4655]/15 text-[#FF4655]">
              <Radio className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold tracking-wide text-white">
                {editingPost ? 'EDIT REQUIREMENT' : 'POST LIVE REQUIREMENT'}
              </h2>
              <p className="text-xs text-[#8FA3B5]">
                Broadcasts live to players on the Find Teammates board.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-sm p-1.5 text-[#8FA3B5] transition hover:bg-[#1A2633] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3 text-sm text-[#FFB3B9]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="lfg-title"
                className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Headline
              </label>
              <span className="text-xs text-[#6B8094]">{form.title.length}/80</span>
            </div>
            <input
              id="lfg-title"
              type="text"
              required
              maxLength={80}
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="LF1 Controller & 1 Initiator for Mumbai Ascendant Comp"
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="lfg-server"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Server
              </label>
              <select
                id="lfg-server"
                value={form.server}
                onChange={(e) => setField('server', e.target.value)}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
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
                htmlFor="lfg-mode"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Game Mode
              </label>
              <select
                id="lfg-mode"
                value={form.mode}
                onChange={(e) => setField('mode', e.target.value)}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
              >
                {GAME_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lfg-slots"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Teammates Needed
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setField('slotsNeeded', count)}
                    className={`cursor-pointer rounded-sm border py-2 text-xs font-bold transition ${
                      form.slotsNeeded === count
                        ? 'border-[#FF4655] bg-[#FF4655] text-white'
                        : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:border-[#3D5268] hover:text-white'
                    }`}
                  >
                    +{count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lfg-min-rank"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Minimum Rank
              </label>
              <select
                id="lfg-min-rank"
                value={form.minRank}
                onChange={(e) => setField('minRank', e.target.value)}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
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
                htmlFor="lfg-max-rank"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Maximum Rank
              </label>
              <select
                id="lfg-max-rank"
                value={form.maxRank}
                onChange={(e) => setField('maxRank', e.target.value)}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
              >
                {RANKS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Roles Needed
            </p>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((role) => {
                const selected = form.rolesNeeded.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleItem('rolesNeeded', role, { min: 1 })}
                    className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition ${
                      selected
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="lfg-playstyle"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Vibe / Playstyle
              </label>
              <select
                id="lfg-playstyle"
                value={form.playstyle}
                onChange={(e) => setField('playstyle', e.target.value)}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
              >
                {PLAYSTYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lfg-duration"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                {editingPost ? 'Reset Expiry' : 'Keep Live For'}
              </label>
              <select
                id="lfg-duration"
                value={form.durationHours}
                onChange={(e) => setField('durationHours', Number(e.target.value))}
                className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF4655]"
              >
                {DURATIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                Microphone
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setField('hasMicRequired', true)}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-sm border py-2.5 text-xs font-semibold transition ${
                    form.hasMicRequired
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5]'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  Req
                </button>
                <button
                  type="button"
                  onClick={() => setField('hasMicRequired', false)}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-sm border py-2.5 text-xs font-semibold transition ${
                    !form.hasMicRequired
                      ? 'border-[#FF4655]/60 bg-[#FF4655]/15 text-white'
                      : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5]'
                  }`}
                >
                  <MicOff className="h-3.5 w-3.5" />
                  Opt
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
                Languages <span className="font-normal text-[#6B8094]">(up to 5)</span>
              </p>
              <span className="text-xs text-[#8FA3B5]">{form.languages.length}/5</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((lang) => {
                const selected = form.languages.includes(lang);
                const disabled = !selected && form.languages.length >= 5;
                return (
                  <button
                    key={lang}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleItem('languages', lang, { min: 1, max: 5 })}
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

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="lfg-party-code"
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                VALORANT Party Code <span className="font-normal text-[#6B8094]">(optional)</span>
              </label>
              <span className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                Private
              </span>
            </div>
            <input
              id="lfg-party-code"
              type="text"
              maxLength={20}
              value={form.partyCode}
              onChange={(e) => setField('partyCode', e.target.value.toUpperCase())}
              placeholder="e.g. ABC123"
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 font-mono text-sm tracking-widest text-white uppercase placeholder-[#5B7083] transition outline-none focus:border-emerald-400"
            />
            <p className="mt-1 text-xs text-[#6B8094]">
              Hidden from the public board. Only revealed to teammates after you accept their request.
              You can also enter it when accepting.
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="lfg-note"
                className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Details <span className="font-normal text-[#6B8094]">(optional)</span>
              </label>
              <span className="text-xs text-[#6B8094]">{form.note.length}/300</span>
            </div>
            <textarea
              id="lfg-note"
              rows={3}
              maxLength={300}
              value={form.note}
              onChange={(e) => setField('note', e.target.value)}
              placeholder="No toxicity, looking to play 3-4 comp games. Discord ready."
              className="w-full resize-none rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] transition outline-none focus:border-[#FF4655]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#263646] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] px-4 py-2 text-sm font-medium text-[#ECE8E1] transition hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Posting...
                </>
              ) : (
                <>
                  {editingPost ? <Save className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
                  {editingPost ? 'Save Update' : 'Go Live'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
