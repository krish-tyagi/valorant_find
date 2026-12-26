import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Inbox,
  Mic,
  MicOff,
  Send,
  Shield,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { requestsApi } from '../api/client';
import { getSocket } from '../utils/socket';
import { AcceptRequestModal } from '../components/AcceptRequestModal';
import { PlayerCardPreview } from '../components/PlayerCardPreview';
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

function StatusBadge({ status }) {
  if (status === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
        <CheckCircle2 className="h-3 w-3" />
        Accepted
      </span>
    );
  }
  if (status === 'declined') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#1A2633] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#8FA3B5] uppercase">
        <XCircle className="h-3 w-3" />
        Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
      <Clock className="h-3 w-3" />
      Pending
    </span>
  );
}

export function RequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const postFilter = searchParams.get('postId') || '';

  const [tab, setTab] = useState('incoming');
  const [statusFilter, setStatusFilter] = useState('');
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [profileModalData, setProfileModalData] = useState(null);
  const [decliningId, setDecliningId] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [incRes, sentRes] = await Promise.all([
        requestsApi.getIncoming({
          postId: postFilter || undefined,
          status: statusFilter || undefined,
        }),
        requestsApi.getSent(),
      ]);
      setIncoming(incRes.data?.requests || []);
      setSent(sentRes.data?.requests || []);
    } catch (err) {
      setError(err.message || 'Could not load requests.');
    } finally {
      setIsLoading(false);
    }
  }, [postFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time Socket.IO updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleCreated = ({ request }) => {
      if (!request) return;
      if (postFilter && request.post?.id !== postFilter) return;
      if (statusFilter && request.status !== statusFilter) return;
      setIncoming((prev) => (prev.some((r) => r.id === request.id) ? prev : [request, ...prev]));
    };

    const handleUpdated = ({ request }) => {
      if (!request) return;
      setSent((prev) =>
        prev.some((r) => r.id === request.id)
          ? prev.map((r) => (r.id === request.id ? request : r))
          : [request, ...prev]
      );
    };

    socket.on('request:created', handleCreated);
    socket.on('request:updated', handleUpdated);

    return () => {
      socket.off('request:created', handleCreated);
      socket.off('request:updated', handleUpdated);
    };
  }, [postFilter, statusFilter]);

  const handleConfirmAccept = async (requestId, partyCode) => {
    const res = await requestsApi.respond(requestId, { action: 'accept', partyCode });
    const updated = res.data?.request;
    if (updated) {
      setIncoming((prev) => {
        if (statusFilter && updated.status !== statusFilter) {
          return prev.filter((r) => r.id !== updated.id);
        }
        return prev.map((r) => (r.id === updated.id ? updated : r));
      });
      window.dispatchEvent(new Event('requests:summary-changed'));
    }
  };

  const handleDecline = async (requestId) => {
    setDecliningId(requestId);
    setError('');
    try {
      const res = await requestsApi.respond(requestId, { action: 'decline' });
      const updated = res.data?.request;
      if (updated) {
        setIncoming((prev) => {
          if (statusFilter && updated.status !== statusFilter) {
            return prev.filter((r) => r.id !== updated.id);
          }
          return prev.map((r) => (r.id === updated.id ? updated : r));
        });
        window.dispatchEvent(new Event('requests:summary-changed'));
      }
    } catch (err) {
      setError(err.message || 'Could not decline request.');
    } finally {
      setDecliningId(null);
    }
  };

  const handleCopyCode = async (id, code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  const pendingIncomingCount = incoming.filter((r) => r.status === 'pending').length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#263646] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
            Squad Invites
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-4xl">
            TEAMMATE REQUESTS
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Review players applying to your posts and receive VALORANT party codes when accepted.
          </p>
        </div>

        <Link
          to="/find"
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#263646] bg-[#16212C] px-4 py-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase transition hover:border-[#FF4655] hover:text-white"
        >
          Back to Live Board
        </Link>
      </div>

      {/* Tabs & Status Filter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('incoming')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              tab === 'incoming'
                ? 'border-[#FF4655]/50 bg-[#FF4655]/15 text-white'
                : 'border-[#263646] bg-[#16212C] text-[#8FA3B5] hover:text-white'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Incoming
            {pendingIncomingCount > 0 && (
              <span className="rounded-xs bg-[#FF4655] px-1.5 py-0.2 text-[10px] font-bold text-white">
                {pendingIncomingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('sent')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              tab === 'sent'
                ? 'border-[#FF4655]/50 bg-[#FF4655]/15 text-white'
                : 'border-[#263646] bg-[#16212C] text-[#8FA3B5] hover:text-white'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            Sent ({sent.length})
          </button>
        </div>

        {tab === 'incoming' && (
          <div className="flex flex-wrap items-center gap-2">
            {postFilter && (
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('postId');
                  setSearchParams(next);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/10 px-2.5 py-1 text-xs font-medium text-[#FFB3B9] hover:text-white"
              >
                Filtered by post
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter incoming requests by status"
              className="rounded-sm border border-[#263646] bg-[#16212C] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FF4655]"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="declined">Declined</option>
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3.5 text-sm text-[#FFB3B9]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-sm border border-[#263646] bg-[#16212C]">
          <div className="flex items-center gap-3 text-sm text-[#8FA3B5]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FF4655] border-t-transparent" />
            Loading requests...
          </div>
        </div>
      ) : tab === 'incoming' ? (
        incoming.length === 0 ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-sm border border-dashed border-[#263646] bg-[#16212C]/70 p-8 text-center">
            <Inbox className="h-8 w-8 text-[#6B8094]" />
            <h2 className="font-display mt-3 text-2xl font-bold text-white">
              NO INCOMING REQUESTS
            </h2>
            <p className="mt-1 text-sm text-[#8FA3B5]">
              When players request to join your live teammate posts, they&apos;ll show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {incoming.map((req) => {
              const profile = req.senderProfile;
              const initials = (req.sender?.username || 'VF').slice(0, 2).toUpperCase();

              return (
                <article
                  key={req.id}
                  className="rounded-sm border border-[#263646] bg-[#16212C] p-5 transition hover:border-[#3D5268]"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setProfileModalData({
                            username: req.sender?.username,
                            profile,
                          })
                        }
                        className="font-display flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 text-lg font-bold text-white transition hover:bg-[#FF4655]/25"
                      >
                        {initials}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl font-bold text-white">
                            {req.sender?.username}
                          </h3>
                          <StatusBadge status={req.status} />
                          <span className="text-xs text-[#6B8094]">
                            {formatTimeAgo(req.createdAt)}
                          </span>
                        </div>

                        <p className="mt-0.5 text-xs text-[#8FA3B5]">
                          Applied to:{' '}
                          <span className="font-medium text-[#ECE8E1]">
                            {req.post?.title || 'Deleted post'}
                          </span>
                        </p>

                        {/* Quick Player Profile Snapshot */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                          {profile ? (
                            <>
                              <span
                                className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-semibold ${getRankBadgeStyle(
                                  profile.rank
                                )}`}
                              >
                                <Shield className="h-3 w-3" />
                                {profile.rank}
                              </span>
                              <span className="rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-0.5 text-[#ECE8E1]">
                                {profile.server}
                              </span>
                              <span
                                className={`rounded-sm border px-2 py-0.5 font-semibold ${
                                  ROLE_STYLES[profile.primaryRole] || ROLE_STYLES.Flex
                                }`}
                              >
                                {profile.primaryRole}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-sm border border-[#263646] bg-[#0F1923] px-2 py-0.5 text-[#C5D2DE]">
                                {profile.hasMic ? (
                                  <>
                                    <Mic className="h-3 w-3 text-emerald-400" />
                                    Mic
                                  </>
                                ) : (
                                  <>
                                    <MicOff className="h-3 w-3 text-[#8FA3B5]" />
                                    No Mic
                                  </>
                                )}
                              </span>
                              {profile.mainAgents?.length > 0 && (
                                <span className="text-[#8FA3B5]">
                                  Mains: {profile.mainAgents.join(', ')}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-[#6B8094]">No player profile created yet</span>
                          )}
                        </div>

                        {(req.offeredRole || req.message) && (
                          <div className="mt-3 rounded-sm border border-[#263646] bg-[#0F1923] p-3 text-xs">
                            {req.offeredRole && (
                              <span className="mr-2 inline-block rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#FFB3B9] uppercase">
                                Playing {req.offeredRole}
                              </span>
                            )}
                            {req.message && (
                              <span className="text-[#C5D2DE]">&ldquo;{req.message}&rdquo;</span>
                            )}
                          </div>
                        )}

                        {req.status === 'accepted' && req.partyCode && (
                          <div className="mt-3 inline-flex items-center gap-2 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs">
                            <span className="text-emerald-300">Shared code:</span>
                            <span className="font-mono font-bold tracking-widest text-white">
                              {req.partyCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(req.id, req.partyCode)}
                              className="cursor-pointer text-emerald-300 hover:text-white"
                            >
                              {copiedId === req.id ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isSafeTrackerUrl(profile?.trackerUrl) && (
                        <a
                          href={profile.trackerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/10 px-3 py-2 text-xs font-semibold text-[#FF8C96] transition hover:bg-[#FF4655] hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Tracker.gg
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setProfileModalData({
                            username: req.sender?.username,
                            profile,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#263646] bg-[#1A2633] px-3 py-2 text-xs font-semibold text-[#ECE8E1] transition hover:border-[#FF4655]/60 hover:text-white"
                      >
                        <User className="h-3.5 w-3.5 text-[#FF4655]" />
                        View Profile
                      </button>

                      {req.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={decliningId === req.id}
                            onClick={() => handleDecline(req.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#263646] bg-[#1A2633] px-3 py-2 text-xs font-semibold text-[#C5D2DE] transition hover:border-[#FF4655] hover:text-[#FFB3B9] disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => setAcceptTarget(req)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-emerald-600 px-4 py-2 text-xs font-semibold tracking-wide text-white uppercase transition hover:bg-emerald-500"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : sent.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-sm border border-dashed border-[#263646] bg-[#16212C]/70 p-8 text-center">
          <Send className="h-8 w-8 text-[#6B8094]" />
          <h2 className="font-display mt-3 text-2xl font-bold text-white">NO SENT REQUESTS</h2>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Browse the Live LFG Board and request to join a squad to get started.
          </p>
          <Link
            to="/find"
            className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2 text-xs font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A]"
          >
            Find Teammates
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sent.map((req) => (
            <article
              key={req.id}
              className="rounded-sm border border-[#263646] bg-[#16212C] p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-white">
                      {req.post?.title || 'Teammate Requirement'}
                    </h3>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#8FA3B5]">
                    Leader: <span className="text-[#ECE8E1]">{req.receiver?.username}</span>
                    {req.post?.server && ` · ${req.post.server} · ${req.post.mode}`} ·{' '}
                    {formatTimeAgo(req.createdAt)}
                  </p>
                  {req.message && (
                    <p className="mt-2 text-xs text-[#B5C4D2]">
                      Your note: &ldquo;{req.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setProfileModalData({
                        username: req.receiver?.username,
                        profile: req.receiverProfile,
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#263646] bg-[#1A2633] px-3 py-2 text-xs font-semibold text-[#ECE8E1] transition hover:border-[#FF4655]/60 hover:text-white"
                  >
                    <User className="h-3.5 w-3.5 text-[#FF4655]" />
                    Leader Profile
                  </button>
                </div>
              </div>

              {req.status === 'accepted' && req.partyCode && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-emerald-500/50 bg-emerald-500/15 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
                      You&apos;re In! VALORANT Party Code
                    </p>
                    <p className="font-mono text-2xl font-bold tracking-[0.2em] text-white">
                      {req.partyCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(req.id, req.partyCode)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-emerald-600 px-4 py-2 text-xs font-semibold tracking-wide text-white uppercase transition hover:bg-emerald-500"
                  >
                    {copiedId === req.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied Code
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Party Code
                      </>
                    )}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Accept Request Modal */}
      <AcceptRequestModal
        isOpen={Boolean(acceptTarget)}
        request={acceptTarget}
        onClose={() => setAcceptTarget(null)}
        onConfirm={handleConfirmAccept}
      />

      {/* Profile Preview Modal */}
      {profileModalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setProfileModalData(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setProfileModalData(null)}
              aria-label="Close profile preview"
              className="absolute top-3 right-3 z-10 cursor-pointer rounded-sm bg-[#0F1923]/80 p-1.5 text-[#8FA3B5] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {profileModalData.profile ? (
              <PlayerCardPreview
                username={profileModalData.username}
                profile={profileModalData.profile}
              />
            ) : (
              <div className="rounded-sm border border-[#263646] bg-[#16212C] p-6 text-center">
                <h3 className="font-display text-2xl font-bold text-white">
                  {profileModalData.username || 'Player'}
                </h3>
                <p className="mt-2 text-sm text-[#8FA3B5]">
                  This player hasn&apos;t completed their VALORANT profile yet.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
