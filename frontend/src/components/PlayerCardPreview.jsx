import { Clock, ExternalLink, Globe, MapPin, Mic, MicOff, Shield, Sparkles } from 'lucide-react';
import {
  AGENT_ROLE_MAP,
  ROLE_STYLES,
  getRankBadgeStyle,
  isSafeTrackerUrl,
} from '../constants/valorant';

export function PlayerCardPreview({ username, profile, isPreview = false }) {
  const rank = profile.rank || 'Unranked';
  const primaryRole = profile.primaryRole || 'Flex';
  const initials = (username || 'VF').slice(0, 2).toUpperCase();

  return (
    <div className="overflow-hidden rounded-sm border border-[#263646] bg-[#16212C]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF4655] via-[#FF4655]/60 to-transparent" />

      <div className="p-5">
        {isPreview && (
          <div className="mb-3 flex items-center justify-between text-[11px] font-semibold tracking-widest text-[#8FA3B5] uppercase">
            <span>Live Card Preview</span>
            <span className="text-[#FF4655]">How teammates see you</span>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 text-xl font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <h3 className="font-display truncate text-xl font-bold tracking-wide text-white">
                {username || 'Agent'}
              </h3>
              <p className="truncate text-xs text-[#8FA3B5]">
                {profile.riotId || 'YourName#TAG'}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
              profile.lookingForParty
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-[#263646] bg-[#1A2633] text-[#8FA3B5]'
            }`}
          >
            {profile.lookingForParty ? 'LFG' : 'Away'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold ${getRankBadgeStyle(
              rank
            )}`}
          >
            <Shield className="h-3.5 w-3.5" />
            {rank}
          </span>

          {profile.peakRank && (
            <span className="rounded-sm border border-[#263646] bg-[#1A2633] px-2 py-1 text-[11px] text-[#8FA3B5]">
              Peak: <span className="font-medium text-[#ECE8E1]">{profile.peakRank}</span>
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#8FA3B5]">
          <div className="flex items-center gap-1.5 rounded-sm border border-[#263646] bg-[#0F1923] px-2.5 py-2">
            <MapPin className="h-3.5 w-3.5 text-[#FF4655]" />
            <span className="truncate text-[#ECE8E1]">{profile.server || 'Server'}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-sm border border-[#263646] bg-[#0F1923] px-2.5 py-2">
            {profile.hasMic ? (
              <>
                <Mic className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Mic Ready</span>
              </>
            ) : (
              <>
                <MicOff className="h-3.5 w-3.5 text-[#8FA3B5]" />
                <span>No Mic</span>
              </>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#8FA3B5] uppercase">
            Roles
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`rounded-sm border px-2.5 py-0.5 text-xs font-semibold ${
                ROLE_STYLES[primaryRole] || ROLE_STYLES.Flex
              }`}
            >
              {primaryRole}
            </span>
            {(profile.secondaryRoles || [])
              .filter((role) => role !== primaryRole)
              .map((role) => (
                <span
                  key={role}
                  className="rounded-sm border border-[#263646] bg-[#1A2633] px-2.5 py-0.5 text-xs text-[#C5D2DE]"
                >
                  {role}
                </span>
              ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#8FA3B5] uppercase">
            Main Agents
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.mainAgents?.length > 0 ? (
              profile.mainAgents.map((agent) => {
                const role = AGENT_ROLE_MAP[agent] || 'Flex';
                return (
                  <span
                    key={agent}
                    className={`rounded-sm border px-2.5 py-0.5 text-xs font-medium ${
                      ROLE_STYLES[role] || ROLE_STYLES.Flex
                    }`}
                  >
                    {agent}
                  </span>
                );
              })
            ) : (
              <span className="text-xs text-[#5B7083]">Select 1–3 main agents</span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#263646] pt-3 text-xs text-[#8FA3B5]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-[#FF4655]" />
            {profile.playstyle || 'Competitive'}
          </span>
          {profile.languages?.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-[#8FA3B5]" />
              {profile.languages.join(', ')}
            </span>
          )}
          {profile.availability?.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#8FA3B5]" />
              {profile.availability.slice(0, 2).join(', ')}
              {profile.availability.length > 2 ? ` +${profile.availability.length - 2}` : ''}
            </span>
          )}
        </div>

        {profile.bio && (
          <p className="mt-3 rounded-sm border border-[#263646] bg-[#0F1923] p-3 text-xs leading-relaxed text-[#C5D2DE]">
            {profile.bio}
          </p>
        )}

        {isSafeTrackerUrl(profile.trackerUrl) && (
          <a
            href={profile.trackerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 px-3.5 py-2 text-xs font-semibold tracking-wider text-[#FF8C96] uppercase transition hover:bg-[#FF4655] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View on Tracker.gg
          </a>
        )}
      </div>
    </div>
  );
}
