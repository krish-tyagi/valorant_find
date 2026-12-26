import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Filter,
  Mic,
  Plus,
  Radio,
  RotateCcw,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { discoveryApi, profileApi, requestsApi } from '../api/client';
import { getSocket } from '../utils/socket';
import { CreateLfgModal } from '../components/CreateLfgModal';
import { SendRequestModal } from '../components/SendRequestModal';
import { LfgPostCard } from '../components/LfgPostCard';
import { PlayerCardPreview } from '../components/PlayerCardPreview';
import { GAME_MODES, RANKS, ROLES, SERVER_GROUPS } from '../constants/valorant';

const EMPTY_FILTERS = {
  server: '',
  mode: '',
  role: '',
  rank: '',
  micRequired: false,
  q: '',
};

function matchesActiveFilters(post, filters, viewTab, currentUserId) {
  if (viewTab === 'mine') {
    return post.author?.id === currentUserId;
  }

  if (post.status !== 'open' || new Date(post.expiresAt).getTime() <= Date.now()) {
    return false;
  }

  if (filters.server && post.server !== filters.server) return false;
  if (filters.mode && post.mode !== filters.mode) return false;
  if (filters.role && !post.rolesNeeded?.includes(filters.role)) return false;
  if (filters.micRequired && !post.hasMicRequired) return false;

  if (filters.rank) {
    const tier = RANKS.indexOf(filters.rank);
    if (tier < post.minRankTier || tier > post.maxRankTier) return false;
  }

  if (filters.q.trim()) {
    const needle = filters.q.trim().toLowerCase();
    const hay = `${post.title || ''} ${post.note || ''}`.toLowerCase();
    if (!hay.includes(needle)) return false;
  }

  return true;
}

export function FindTeammatesPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [viewTab, setViewTab] = useState('live');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [requestTargetPost, setRequestTargetPost] = useState(null);

  useEffect(() => {
    let active = true;
    profileApi
      .getMe()
      .then((res) => {
        if (active) setMyProfile(res.data?.profile || null);
      })
      .catch(() => {
        // Non-blocking: players can still post even without a profile
      });
    return () => {
      active = false;
    };
  }, []);

  // Debounce text search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => (prev.q === searchInput ? prev : { ...prev, q: searchInput }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await discoveryApi.listPosts({
        server: filters.server,
        mode: filters.mode,
        role: filters.role,
        rank: filters.rank,
        micRequired: filters.micRequired ? 'true' : undefined,
        mine: viewTab === 'mine' ? 'true' : undefined,
        q: filters.q.trim(),
      });
      setPosts(res.data?.posts || []);
    } catch (err) {
      setError(err.message || 'Could not load teammate requirements.');
    } finally {
      setIsLoading(false);
    }
  }, [filters, viewTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Real-time Socket.IO subscription
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleConnect = () => {
      setIsSocketConnected(true);
      socket.emit('lfg:join');
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
    };

    const handleCreated = ({ post }) => {
      if (!post) return;
      if (matchesActiveFilters(post, filters, viewTab, user?.id)) {
        setPosts((prev) => {
          if (prev.some((p) => p.id === post.id)) return prev;
          return [post, ...prev];
        });
      }
    };

    const handleUpdated = ({ post }) => {
      if (!post) return;
      const shouldInclude = matchesActiveFilters(post, filters, viewTab, user?.id);
      setPosts((prev) => {
        const exists = prev.some((p) => p.id === post.id);
        if (!shouldInclude) {
          return exists ? prev.filter((p) => p.id !== post.id) : prev;
        }
        if (exists) {
          return prev.map((p) => {
            if (p.id !== post.id) return p;
            return {
              ...post,
              myRequest: p.myRequest ?? post.myRequest,
              partyCode: p.partyCode ?? post.partyCode,
            };
          });
        }
        return [post, ...prev];
      });
    };

    const handleDeleted = ({ postId }) => {
      if (!postId) return;
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    };

    const handleRequestCreated = ({ request }) => {
      const targetPostId = request?.post?.id;
      if (!targetPostId) return;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === targetPostId
            ? { ...p, pendingRequestsCount: (p.pendingRequestsCount || 0) + 1 }
            : p
        )
      );
    };

    const handleRequestUpdated = ({ request }) => {
      const targetPostId = request?.post?.id;
      if (!targetPostId) return;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === targetPostId
            ? {
                ...p,
                myRequest: {
                  id: request.id,
                  status: request.status,
                  offeredRole: request.offeredRole,
                  message: request.message,
                  partyCode: request.status === 'accepted' ? request.partyCode : undefined,
                  respondedAt: request.respondedAt,
                },
              }
            : p
        )
      );
    };

    setIsSocketConnected(socket.connected);
    if (socket.connected) {
      socket.emit('lfg:join');
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('lfg:post:created', handleCreated);
    socket.on('lfg:post:updated', handleUpdated);
    socket.on('lfg:post:deleted', handleDeleted);
    socket.on('request:created', handleRequestCreated);
    socket.on('request:updated', handleRequestUpdated);

    return () => {
      socket.emit('lfg:leave');
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('lfg:post:created', handleCreated);
      socket.off('lfg:post:updated', handleUpdated);
      socket.off('lfg:post:deleted', handleDeleted);
      socket.off('request:created', handleRequestCreated);
      socket.off('request:updated', handleRequestUpdated);
    };
  }, [filters, viewTab, user?.id]);

  const handleOpenCreate = () => {
    setEditingPost(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setIsModalOpen(true);
  };

  const handleSavePost = async (payload) => {
    if (editingPost) {
      const res = await discoveryApi.updatePost(editingPost.id, payload);
      const updated = res.data?.post;
      if (updated) {
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      }
    } else {
      const res = await discoveryApi.createPost(payload);
      const created = res.data?.post;
      if (created && matchesActiveFilters(created, filters, viewTab, user?.id)) {
        setPosts((prev) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]));
      }
    }
  };

  const handleToggleStatus = async (post) => {
    const nextStatus = post.status === 'open' ? 'closed' : 'open';
    try {
      const res = await discoveryApi.updatePost(post.id, { status: nextStatus });
      const updated = res.data?.post;
      if (updated) {
        setPosts((prev) => {
          if (!matchesActiveFilters(updated, filters, viewTab, user?.id)) {
            return prev.filter((p) => p.id !== updated.id);
          }
          return prev.map((p) => (p.id === updated.id ? updated : p));
        });
      }
    } catch (err) {
      setError(err.message || 'Could not update post status.');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await discoveryApi.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setError(err.message || 'Could not delete requirement post.');
    }
  };

  const handleSendRequest = async (payload) => {
    const res = await requestsApi.send(payload);
    const createdReq = res.data?.request;
    if (createdReq) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId
            ? {
                ...p,
                myRequest: {
                  id: createdReq.id,
                  status: createdReq.status,
                  offeredRole: createdReq.offeredRole,
                  message: createdReq.message,
                },
              }
            : p
        )
      );
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setFilters(EMPTY_FILTERS);
  };

  const hasActiveFilters = Boolean(
    filters.server || filters.mode || filters.role || filters.rank || filters.micRequired || filters.q
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#263646] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold tracking-widest text-[#FF4655] uppercase">
              Live LFG Board
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                isSocketConnected
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-[#263646] bg-[#16212C] text-[#8FA3B5]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isSocketConnected ? 'animate-pulse bg-emerald-400' : 'bg-[#6B8094]'
                }`}
              />
              {isSocketConnected ? 'Live updates on' : 'Connecting...'}
            </span>
          </div>

          <h1 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-4xl">
            FIND TEAMMATES
          </h1>
          <p className="mt-1 text-sm text-[#8FA3B5]">
            Post a live requirement for your squad or filter players queueing right now.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2.5 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A]"
        >
          <Plus className="h-4 w-4" />
          Post Requirement
        </button>
      </div>

      {/* Gentle profile hint */}
      {!myProfile && (
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-sm border border-[#263646] bg-[#16212C] px-4 py-3 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-[#C5D2DE]">
            <UserPlus className="h-4 w-4 shrink-0 text-[#FF4655]" />
            <span>
              Tip: Create your player profile so your Riot ID, rank, and agents show on your posts.
            </span>
          </div>
          <Link
            to="/profile"
            className="shrink-0 text-xs font-semibold tracking-wider text-[#FF4655] uppercase hover:text-[#FF5D6A]"
          >
            Set up profile →
          </Link>
        </div>
      )}

      {/* Tabs & Filters */}
      <section className="mb-6 rounded-sm border border-[#263646] bg-[#16212C] p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setViewTab('live')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                viewTab === 'live'
                  ? 'border-[#FF4655]/50 bg-[#FF4655]/15 text-white'
                  : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              Live Feed
            </button>
            <button
              type="button"
              onClick={() => setViewTab('mine')}
              className={`cursor-pointer rounded-sm border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                viewTab === 'mine'
                  ? 'border-[#FF4655]/50 bg-[#FF4655]/15 text-white'
                  : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
              }`}
            >
              My Posts
            </button>
          </div>

          <div className="flex items-center gap-2">
            {myProfile?.server && viewTab === 'live' && filters.server !== myProfile.server && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, server: myProfile.server }))}
                className="cursor-pointer rounded-sm border border-[#263646] bg-[#0F1923] px-2.5 py-1 text-[11px] font-medium text-[#C5D2DE] transition hover:border-[#FF4655]/60 hover:text-white"
              >
                My server ({myProfile.server})
              </button>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#8FA3B5] transition hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B8094]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or notes..."
              className="w-full rounded-sm border border-[#263646] bg-[#0F1923] py-2 pr-3 pl-9 text-sm text-white placeholder-[#5B7083] outline-none focus:border-[#FF4655]"
            />
          </div>

          <select
            value={filters.server}
            onChange={(e) => setFilters((prev) => ({ ...prev, server: e.target.value }))}
            aria-label="Filter by server"
            className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2 text-sm text-white outline-none focus:border-[#FF4655]"
          >
            <option value="">All servers</option>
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

          <select
            value={filters.role}
            onChange={(e) => setFilters((prev) => ({ ...prev, role: e.target.value }))}
            aria-label="Filter by needed role"
            className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2 text-sm text-white outline-none focus:border-[#FF4655]"
          >
            <option value="">Any role</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={filters.rank}
            onChange={(e) => setFilters((prev) => ({ ...prev, rank: e.target.value }))}
            aria-label="Filter by rank"
            className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2 text-sm text-white outline-none focus:border-[#FF4655]"
          >
            <option value="">Any rank</option>
            {RANKS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={filters.mode}
            onChange={(e) => setFilters((prev) => ({ ...prev, mode: e.target.value }))}
            aria-label="Filter by game mode"
            className="w-full rounded-sm border border-[#263646] bg-[#0F1923] px-3 py-2 text-sm text-white outline-none focus:border-[#FF4655]"
          >
            <option value="">All modes</option>
            {GAME_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, micRequired: !prev.micRequired }))}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-medium transition ${
              filters.micRequired
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            Mic required only
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#8FA3B5]">
            <Filter className="h-3.5 w-3.5" />
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </span>
        </div>
      </section>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3.5 text-sm text-[#FFB3B9]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
          <span>{error}</span>
        </div>
      )}

      {/* Feed */}
      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-sm border border-[#263646] bg-[#16212C]">
          <div className="flex items-center gap-3 text-sm text-[#8FA3B5]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FF4655] border-t-transparent" />
            Loading live teammate requirements...
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-sm border border-dashed border-[#263646] bg-[#16212C]/70 p-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#FF4655]/15 text-[#FF4655]">
            <Radio className="h-6 w-6" />
          </span>
          <h2 className="font-display mt-4 text-2xl font-bold tracking-wide text-white">
            {viewTab === 'mine' ? 'NO POSTS YET' : 'NO LIVE REQUIREMENTS MATCH'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#8FA3B5]">
            {viewTab === 'mine'
              ? 'You have not posted any live teammate requirements yet.'
              : hasActiveFilters
                ? 'Try widening your rank, server, or role filters — or post your own requirement.'
                : 'Be the first to drop a live LFG post and find your next duo or 5-stack.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] px-4 py-2 text-sm font-medium text-[#ECE8E1] transition hover:text-white"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A]"
            >
              <Plus className="h-4 w-4" />
              Post Requirement
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <LfgPostCard
              key={post.id}
              post={post}
              currentUserId={user?.id}
              onEdit={handleOpenEdit}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDeletePost}
              onViewProfile={setSelectedPost}
              onRequestJoin={setRequestTargetPost}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <CreateLfgModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPost(null);
        }}
        onSubmit={handleSavePost}
        editingPost={editingPost}
        myProfile={myProfile}
      />

      {/* Send Request Modal */}
      <SendRequestModal
        isOpen={Boolean(requestTargetPost)}
        post={requestTargetPost}
        myProfile={myProfile}
        onClose={() => setRequestTargetPost(null)}
        onSubmit={handleSendRequest}
      />

      {/* Poster Profile Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPost(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              aria-label="Close profile preview"
              className="absolute top-3 right-3 z-10 cursor-pointer rounded-sm bg-[#0F1923]/80 p-1.5 text-[#8FA3B5] transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {selectedPost.authorProfile ? (
              <PlayerCardPreview
                username={selectedPost.author?.username}
                profile={selectedPost.authorProfile}
              />
            ) : (
              <div className="rounded-sm border border-[#263646] bg-[#16212C] p-6 text-center">
                <h3 className="font-display text-2xl font-bold text-white">
                  {selectedPost.author?.username || 'Player'}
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
