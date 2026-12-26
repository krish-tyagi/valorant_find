import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Inbox,
  Lock,
  MapPin,
  Mic,
  MicOff,
  Pencil,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { ROLE_STYLES, getRankBadgeStyle, isSafeTrackerUrl } from '../constants/valorant';

function formatTimeAgo(dateStr) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatExpiry(dateStr) {
  const diffMs = new Date(dateStr).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m left`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m left` : `${hrs}h left`;
}

export function LfgPostCard({
  post,
  currentUserId,
  onEdit,
  onToggleStatus,
  onDelete,
  onViewProfile,
  onRequestJoin,
}) {
  const [copiedCode, setCopiedCode] = useState(false);
  const isOwner = post.author?.id === currentUserId;
  const isOpen = post.status === 'open' && new Date(post.expiresAt).getTime() > Date.now();
  const riotId = post.authorProfile?.riotId || '';
  const initials = (post.author?.username || 'VF').slice(0, 2).toUpperCase();
  const rankRange =
    post.minRank === post.maxRank ? post.minRank : `${post.minRank} – ${post.maxRank}`;

  const myRequest = post.myRequest;
  const acceptedPartyCode = myRequest?.status === 'accepted' ? myRequest.partyCode : '';
  const slotsFilled = post.acceptedCount || 0;
  const slotsRemaining = Math.max(0, post.slotsNeeded - slotsFilled);
  const pendingCount = post.pendingRequestsCount || 0;

  const handleCopyCode = async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins
    }
  };

  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-sm border bg-[#16212C] transition ${
        isOpen
          ? 'border-[#263646] hover:border-[#FF4655]/60'
          : 'border-[#263646]/70 opacity-80'
      }`}
    >
      <div>
        <div
          className={`h-1 w-full ${
            isOpen
              ? 'bg-gradient-to-r from-[#FF4655] via-[#FF4655]/60 to-transparent'
              : 'bg-[#263646]'
          }`}
        />

        <div className="p-5">
          {/* Top Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isOpen ? (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Live
                </span>
              ) : (
                <span className="inline-flex items-center rounded-sm border border-[#263646] bg-[#1A2633] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#8FA3B5] uppercase">
                  {post.status === 'closed' ? 'Closed' : 'Expired'}
                </span>
              )}

              <span className="rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#C5D2DE] uppercase">
                {post.mode}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 px-2.5 py-0.5 text-xs font-bold text-[#FF8C96]">
              {slotsFilled > 0
                ? `${slotsRemaining}/${post.slotsNeeded} open`
                : `Need ${post.slotsNeeded}`}
            </span>
          </div>

          {/* Title & Note */}
          <h3 className="font-display mt-3 text-xl font-bold leading-snug tracking-wide text-white">
            {post.title}
          </h3>
          {post.note && (
            <p className="mt-1.5 text-sm leading-relaxed text-[#B5C4D2]">{post.note}</p>
          )}

          {/* Accepted Party Code Banner (for accepted requester) */}
          {!isOwner && acceptedPartyCode && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-sm border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Accepted · Party Code
                </p>
                <p className="font-mono text-base font-bold tracking-widest text-white">
                  {acceptedPartyCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(acceptedPartyCode)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {/* Owner Private Party Code preview */}
          {isOwner && post.partyCode && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#8FA3B5]">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                Private code:
                <span className="font-mono font-bold tracking-wider text-emerald-300">
                  {post.partyCode}
                </span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyCode(post.partyCode)}
                className="cursor-pointer text-[11px] font-medium text-[#C5D2DE] hover:text-white"
              >
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {/* Meta Pills */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 font-semibold ${getRankBadgeStyle(
                post.minRank
              )}`}
            >
              <Shield className="h-3.5 w-3.5" />
              {rankRange}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-1 text-[#ECE8E1]">
              <MapPin className="h-3.5 w-3.5 text-[#FF4655]" />
              {post.server}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-1 text-[#C5D2DE]">
              {post.hasMicRequired ? (
                <>
                  <Mic className="h-3.5 w-3.5 text-emerald-400" />
                  Mic Req
                </>
              ) : (
                <>
                  <MicOff className="h-3.5 w-3.5 text-[#8FA3B5]" />
                  Mic Opt
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-1 text-[#C5D2DE]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF4655]" />
              {post.playstyle}
            </span>
          </div>

          {/* Roles Needed */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-semibold tracking-wider text-[#6B8094] uppercase">
              LF:
            </span>
            {post.rolesNeeded.map((role) => (
              <span
                key={role}
                className={`rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${
                  ROLE_STYLES[role] || ROLE_STYLES.Flex
                }`}
              >
                {role}
              </span>
            ))}
          </div>

          {/* Footer Meta: languages + timing */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#263646] pt-3 text-[11px] text-[#8FA3B5]">
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" />
              {post.languages?.join(', ') || 'English'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatTimeAgo(post.createdAt)} · {formatExpiry(post.expiresAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Poster & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#263646] bg-[#121B24] px-5 py-3">
        <button
          type="button"
          onClick={() => onViewProfile(post)}
          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 text-sm font-bold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {post.author?.username || 'Player'}
              {isOwner && <span className="ml-1.5 text-[10px] text-[#FF4655]">(You)</span>}
            </p>
            <p className="truncate text-[11px] text-[#8FA3B5]">
              {riotId || 'No profile linked yet'}
            </p>
          </div>
        </button>

        {isOwner ? (
          <div className="flex items-center gap-1.5">
            <Link
              to={`/requests?postId=${post.id}`}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                pendingCount > 0
                  ? 'border-[#FF4655]/60 bg-[#FF4655]/20 text-white hover:bg-[#FF4655]'
                  : 'border-[#263646] bg-[#1A2633] text-[#ECE8E1] hover:border-[#FF4655]/60'
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              Requests
              {pendingCount > 0 && (
                <span className="rounded-xs bg-[#FF4655] px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => onToggleStatus(post)}
              title={isOpen ? 'Close requirement' : 'Reopen requirement'}
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] p-1.5 text-[#ECE8E1] transition hover:border-[#FF4655]/60 hover:text-white"
            >
              {isOpen ? (
                <XCircle className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onEdit(post)}
              title="Edit requirement"
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] p-1.5 text-[#C5D2DE] transition hover:border-[#FF4655]/60 hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(post.id)}
              title="Delete requirement"
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] p-1.5 text-[#C5D2DE] transition hover:border-[#FF4655] hover:bg-[#FF4655]/15 hover:text-[#FF8C96]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            {isSafeTrackerUrl(post.authorProfile?.trackerUrl) && (
              <a
                href={post.authorProfile.trackerUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="View on Tracker.gg"
                className="inline-flex items-center justify-center rounded-sm border border-[#263646] bg-[#1A2633] p-1.5 text-[#FF8C96] transition hover:border-[#FF4655] hover:bg-[#FF4655]/15 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onViewProfile(post)}
              title="View poster profile"
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] p-1.5 text-[#C5D2DE] transition hover:border-[#FF4655]/60 hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
            </button>

            {myRequest?.status === 'pending' ? (
              <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-300">
                <Clock className="h-3.5 w-3.5" />
                Requested
              </span>
            ) : myRequest?.status === 'accepted' ? (
              <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Accepted
              </span>
            ) : myRequest?.status === 'declined' ? (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#1A2633] px-3 py-1.5 text-[11px] font-semibold text-[#8FA3B5]">
                Declined
              </span>
            ) : (
              <button
                type="button"
                disabled={!isOpen}
                onClick={() => onRequestJoin(post)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#FF4655] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Request to Join
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
