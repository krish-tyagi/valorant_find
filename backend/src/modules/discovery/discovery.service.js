import { TeammatePost } from './discovery.model.js';
import { PlayerProfile } from '../profile/profile.model.js';
import { TeammateRequest } from '../requests/requests.model.js';
import { getRankTier } from '../../constants/valorant.js';
import { ApiError } from '../../utils/ApiError.js';

function dedupe(arr = []) {
  return [...new Set(arr)];
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatPost(post, profileMap, options = {}) {
  const { includePartyCode = false, myRequestMap = new Map(), countsMap = new Map() } = options;

  const authorObj =
    post.author && typeof post.author === 'object' && post.author.username
      ? {
          id: post.author._id.toString(),
          username: post.author.username,
          avatarUrl: post.author.avatarUrl || '',
          lastSeenAt: post.author.lastSeenAt,
        }
      : { id: post.author?.toString() };

  const postId = post._id.toString();
  const profile = profileMap.get(authorObj.id) || null;
  const counts = countsMap.get(postId) || { pending: 0, accepted: 0 };
  const myReq = myRequestMap.get(postId) || null;

  const formatted = {
    id: postId,
    author: authorObj,
    authorProfile: profile,
    title: post.title,
    note: post.note,
    server: post.server,
    mode: post.mode,
    minRank: post.minRank,
    minRankTier: post.minRankTier,
    maxRank: post.maxRank,
    maxRankTier: post.maxRankTier,
    rolesNeeded: post.rolesNeeded,
    slotsNeeded: post.slotsNeeded,
    playstyle: post.playstyle,
    hasMicRequired: post.hasMicRequired,
    languages: post.languages,
    status: post.status,
    pendingRequestsCount: counts.pending,
    acceptedCount: counts.accepted,
    myRequest: myReq,
    expiresAt: post.expiresAt,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };

  if (includePartyCode) {
    formatted.partyCode = post.partyCode || '';
  }

  return formatted;
}

export async function hydratePosts(posts, options = {}) {
  if (!posts.length) return [];

  const { currentUserId = null, includePartyCodeForOwner = false } = options;
  const postIds = posts.map((p) => p._id);

  const authorIds = dedupe(
    posts.map((p) => (p.author?._id ? p.author._id.toString() : p.author?.toString()))
  ).filter(Boolean);

  const [profiles, countAgg, myRequests] = await Promise.all([
    PlayerProfile.find({ user: { $in: authorIds } }).populate(
      'user',
      'username avatarUrl lastSeenAt'
    ),
    TeammateRequest.aggregate([
      { $match: { post: { $in: postIds }, status: { $in: ['pending', 'accepted'] } } },
      {
        $group: {
          _id: { post: '$post', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]),
    currentUserId
      ? TeammateRequest.find({ post: { $in: postIds }, sender: currentUserId }).select(
          '+partyCode'
        )
      : Promise.resolve([]),
  ]);

  const profileMap = new Map();
  for (const profile of profiles) {
    const key = profile.user?._id ? profile.user._id.toString() : profile.user?.toString();
    if (key) {
      profileMap.set(key, profile.toSafeJSON());
    }
  }

  const countsMap = new Map();
  for (const row of countAgg) {
    const id = row._id.post.toString();
    const existing = countsMap.get(id) || { pending: 0, accepted: 0 };
    existing[row._id.status] = row.count;
    countsMap.set(id, existing);
  }

  const myRequestMap = new Map();
  for (const reqDoc of myRequests) {
    myRequestMap.set(reqDoc.post.toString(), {
      id: reqDoc._id.toString(),
      status: reqDoc.status,
      offeredRole: reqDoc.offeredRole,
      message: reqDoc.message,
      partyCode: reqDoc.status === 'accepted' ? reqDoc.partyCode || '' : undefined,
      respondedAt: reqDoc.respondedAt,
    });
  }

  return posts.map((post) => {
    const authorId = post.author?._id ? post.author._id.toString() : post.author?.toString();
    const isOwner = currentUserId && authorId === currentUserId.toString();
    return formatPost(post, profileMap, {
      includePartyCode: includePartyCodeForOwner && isOwner,
      myRequestMap,
      countsMap,
    });
  });
}

export async function listPosts(query, currentUserId) {
  const filter = {};
  const isMine = query.mine === 'true';

  if (isMine) {
    filter.author = currentUserId;
  } else {
    filter.status = 'open';
    filter.expiresAt = { $gt: new Date() };
  }

  if (query.server) filter.server = query.server;
  if (query.mode) filter.mode = query.mode;
  if (query.role) filter.rolesNeeded = query.role;
  if (query.language) filter.languages = query.language;
  if (query.micRequired === 'true') filter.hasMicRequired = true;

  if (query.rank) {
    const tier = getRankTier(query.rank);
    filter.minRankTier = { $lte: tier };
    filter.maxRankTier = { $gte: tier };
  }

  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: regex }, { note: regex }];
  }

  const dbQuery = TeammatePost.find(filter)
    .populate('author', 'username avatarUrl lastSeenAt')
    .sort({ createdAt: -1 })
    .limit(query.limit || 30);

  if (isMine) {
    dbQuery.select('+partyCode');
  }

  const posts = await dbQuery;

  return hydratePosts(posts, {
    currentUserId,
    includePartyCodeForOwner: isMine,
  });
}

export async function createPost(userId, payload) {
  const minRankTier = getRankTier(payload.minRank);
  const maxRankTier = getRankTier(payload.maxRank);
  const expiresAt = new Date(Date.now() + payload.durationHours * 60 * 60 * 1000);

  const post = await TeammatePost.create({
    author: userId,
    title: payload.title,
    note: payload.note || '',
    server: payload.server,
    mode: payload.mode,
    minRank: payload.minRank,
    minRankTier,
    maxRank: payload.maxRank,
    maxRankTier,
    rolesNeeded: dedupe(payload.rolesNeeded),
    slotsNeeded: payload.slotsNeeded,
    playstyle: payload.playstyle,
    hasMicRequired: payload.hasMicRequired,
    languages: dedupe(payload.languages),
    partyCode: payload.partyCode || '',
    status: 'open',
    expiresAt,
  });

  await post.populate('author', 'username avatarUrl lastSeenAt');
  // Return public shape for broadcast; attach private partyCode separately for owner response
  const [publicPost] = await hydratePosts([post], { currentUserId: null });
  return {
    post: { ...publicPost, partyCode: post.partyCode || '' },
    publicPost,
  };
}

export async function updatePost(postId, userId, payload) {
  const post = await TeammatePost.findById(postId).select('+partyCode');
  if (!post) {
    throw new ApiError(404, 'Requirement post not found.');
  }

  if (post.author.toString() !== userId.toString()) {
    throw new ApiError(403, 'You can only edit your own teammate requirement posts.');
  }

  const nextMinRank = payload.minRank ?? post.minRank;
  const nextMaxRank = payload.maxRank ?? post.maxRank;
  const nextMinTier = getRankTier(nextMinRank);
  const nextMaxTier = getRankTier(nextMaxRank);

  if (nextMinTier > nextMaxTier) {
    throw new ApiError(400, 'Minimum rank cannot be higher than maximum rank.');
  }

  if (payload.title !== undefined) post.title = payload.title;
  if (payload.note !== undefined) post.note = payload.note;
  if (payload.server !== undefined) post.server = payload.server;
  if (payload.mode !== undefined) post.mode = payload.mode;
  post.minRank = nextMinRank;
  post.minRankTier = nextMinTier;
  post.maxRank = nextMaxRank;
  post.maxRankTier = nextMaxTier;
  if (payload.rolesNeeded !== undefined) post.rolesNeeded = dedupe(payload.rolesNeeded);
  if (payload.slotsNeeded !== undefined) post.slotsNeeded = payload.slotsNeeded;
  if (payload.playstyle !== undefined) post.playstyle = payload.playstyle;
  if (payload.hasMicRequired !== undefined) post.hasMicRequired = payload.hasMicRequired;
  if (payload.languages !== undefined) post.languages = dedupe(payload.languages);
  if (payload.status !== undefined) post.status = payload.status;
  if (payload.partyCode !== undefined) post.partyCode = payload.partyCode;

  if (payload.durationHours !== undefined) {
    post.expiresAt = new Date(Date.now() + payload.durationHours * 60 * 60 * 1000);
  } else if (payload.status === 'open' && post.expiresAt.getTime() <= Date.now()) {
    post.expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
  }

  await post.save();
  await post.populate('author', 'username avatarUrl lastSeenAt');
  const [publicPost] = await hydratePosts([post], { currentUserId: null });
  return {
    post: { ...publicPost, partyCode: post.partyCode || '' },
    publicPost,
  };
}

export async function deletePost(postId, userId) {
  const post = await TeammatePost.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Requirement post not found.');
  }

  if (post.author.toString() !== userId.toString()) {
    throw new ApiError(403, 'You can only delete your own teammate requirement posts.');
  }

  await Promise.all([
    post.deleteOne(),
    TeammateRequest.deleteMany({ post: post._id }),
  ]);
  return { id: postId };
}
