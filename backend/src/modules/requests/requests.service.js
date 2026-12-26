import { TeammateRequest } from './requests.model.js';
import { TeammatePost } from '../discovery/discovery.model.js';
import { hydratePosts } from '../discovery/discovery.service.js';
import { PlayerProfile } from '../profile/profile.model.js';
import { ApiError } from '../../utils/ApiError.js';

function formatUser(u) {
  if (!u || typeof u !== 'object' || !u.username) {
    return { id: u?.toString() };
  }
  return {
    id: u._id.toString(),
    username: u.username,
    avatarUrl: u.avatarUrl || '',
    lastSeenAt: u.lastSeenAt,
  };
}

function formatPostSummary(post, includePartyCode = false) {
  if (!post || typeof post !== 'object' || !post.title) {
    return post ? { id: post.toString() } : null;
  }

  const summary = {
    id: post._id.toString(),
    title: post.title,
    server: post.server,
    mode: post.mode,
    minRank: post.minRank,
    maxRank: post.maxRank,
    rolesNeeded: post.rolesNeeded,
    slotsNeeded: post.slotsNeeded,
    status: post.status,
    expiresAt: post.expiresAt,
  };

  if (includePartyCode) {
    summary.partyCode = post.partyCode || '';
  }

  return summary;
}

async function hydrateRequests(requests, viewerRole = 'receiver') {
  if (!requests.length) return [];

  const userIds = new Set();
  for (const r of requests) {
    const senderId = r.sender?._id ? r.sender._id.toString() : r.sender?.toString();
    const receiverId = r.receiver?._id ? r.receiver._id.toString() : r.receiver?.toString();
    if (senderId) userIds.add(senderId);
    if (receiverId) userIds.add(receiverId);
  }

  const profiles = await PlayerProfile.find({ user: { $in: [...userIds] } }).populate(
    'user',
    'username avatarUrl lastSeenAt'
  );

  const profileMap = new Map();
  for (const p of profiles) {
    const id = p.user?._id ? p.user._id.toString() : p.user?.toString();
    if (id) profileMap.set(id, p.toSafeJSON());
  }

  return requests.map((r) => {
    const sender = formatUser(r.sender);
    const receiver = formatUser(r.receiver);
    const includeCode = r.status === 'accepted';

    return {
      id: r._id.toString(),
      post: formatPostSummary(r.post, viewerRole === 'receiver'),
      sender,
      senderProfile: profileMap.get(sender.id) || null,
      receiver,
      receiverProfile: profileMap.get(receiver.id) || null,
      offeredRole: r.offeredRole || '',
      message: r.message || '',
      status: r.status,
      partyCode: includeCode ? r.partyCode || '' : undefined,
      respondedAt: r.respondedAt,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  });
}

export async function sendRequest(senderId, { postId, offeredRole, message }) {
  const post = await TeammatePost.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Requirement post not found.');
  }

  if (post.author.toString() === senderId.toString()) {
    throw new ApiError(400, 'You cannot send a request to your own post.');
  }

  if (post.status !== 'open' || post.expiresAt.getTime() <= Date.now()) {
    throw new ApiError(400, 'This teammate requirement is no longer open.');
  }

  const existing = await TeammateRequest.findOne({ post: postId, sender: senderId });
  if (existing) {
    throw new ApiError(409, `You have already sent a request to this post (${existing.status}).`);
  }

  const requestDoc = await TeammateRequest.create({
    post: post._id,
    sender: senderId,
    receiver: post.author,
    offeredRole: offeredRole || '',
    message: message || '',
    status: 'pending',
  });

  await requestDoc.populate([
    { path: 'sender', select: 'username avatarUrl lastSeenAt' },
    { path: 'receiver', select: 'username avatarUrl lastSeenAt' },
    {
      path: 'post',
      select: 'title server mode minRank maxRank rolesNeeded slotsNeeded status expiresAt partyCode',
    },
  ]);

  const [hydratedForReceiver] = await hydrateRequests([requestDoc], 'receiver');
  const [hydratedForSender] = await hydrateRequests([requestDoc], 'sender');

  return {
    receiverView: hydratedForReceiver,
    senderView: hydratedForSender,
    receiverId: post.author.toString(),
  };
}

export async function getIncomingRequests(receiverId, { postId, status }) {
  const filter = { receiver: receiverId };
  if (postId) filter.post = postId;
  if (status) filter.status = status;

  const requests = await TeammateRequest.find(filter)
    .select('+partyCode')
    .populate([
      { path: 'sender', select: 'username avatarUrl lastSeenAt' },
      { path: 'receiver', select: 'username avatarUrl lastSeenAt' },
      {
        path: 'post',
        select:
          'title server mode minRank maxRank rolesNeeded slotsNeeded status expiresAt partyCode',
      },
    ])
    .sort({ createdAt: -1 });

  return hydrateRequests(requests, 'receiver');
}

export async function getSentRequests(senderId) {
  const requests = await TeammateRequest.find({ sender: senderId })
    .select('+partyCode')
    .populate([
      { path: 'sender', select: 'username avatarUrl lastSeenAt' },
      { path: 'receiver', select: 'username avatarUrl lastSeenAt' },
      {
        path: 'post',
        select: 'title server mode minRank maxRank rolesNeeded slotsNeeded status expiresAt',
      },
    ])
    .sort({ createdAt: -1 });

  return hydrateRequests(requests, 'sender');
}

export async function getRequestSummary(userId) {
  const [pendingIncoming, acceptedSent] = await Promise.all([
    TeammateRequest.countDocuments({ receiver: userId, status: 'pending' }),
    TeammateRequest.countDocuments({ sender: userId, status: 'accepted' }),
  ]);

  return { pendingIncoming, acceptedSent };
}

export async function respondToRequest(receiverId, requestId, { action, partyCode }) {
  const requestDoc = await TeammateRequest.findById(requestId).select('+partyCode');
  if (!requestDoc) {
    throw new ApiError(404, 'Request not found.');
  }

  if (requestDoc.receiver.toString() !== receiverId.toString()) {
    throw new ApiError(403, 'You can only respond to requests for your own posts.');
  }

  if (requestDoc.status !== 'pending') {
    throw new ApiError(400, `This request has already been ${requestDoc.status}.`);
  }

  const post = await TeammatePost.findById(requestDoc.post)
    .select('+partyCode')
    .populate('author', 'username avatarUrl lastSeenAt');

  if (!post) {
    throw new ApiError(404, 'The associated requirement post no longer exists.');
  }

  let updatedPublicPost = null;

  if (action === 'accept') {
    const resolvedCode = (partyCode || post.partyCode || '').trim().toUpperCase();
    if (!resolvedCode) {
      throw new ApiError(
        400,
        'Please enter your VALORANT party code to share with the accepted teammate.'
      );
    }

    requestDoc.status = 'accepted';
    requestDoc.partyCode = resolvedCode;
    requestDoc.respondedAt = new Date();
    await requestDoc.save();

    // Save party code on the post if it wasn't saved yet
    let postChanged = false;
    if (!post.partyCode) {
      post.partyCode = resolvedCode;
      postChanged = true;
    }

    // Auto-close post once accepted count reaches slotsNeeded
    const acceptedCount = await TeammateRequest.countDocuments({
      post: post._id,
      status: 'accepted',
    });

    if (acceptedCount >= post.slotsNeeded && post.status === 'open') {
      post.status = 'closed';
      postChanged = true;
    }

    if (postChanged) {
      await post.save();
    }

    const [hydratedPost] = await hydratePosts([post], { currentUserId: null });
    updatedPublicPost = hydratedPost;
  } else {
    requestDoc.status = 'declined';
    requestDoc.respondedAt = new Date();
    await requestDoc.save();

    const [hydratedPost] = await hydratePosts([post], { currentUserId: null });
    updatedPublicPost = hydratedPost;
  }

  await requestDoc.populate([
    { path: 'sender', select: 'username avatarUrl lastSeenAt' },
    { path: 'receiver', select: 'username avatarUrl lastSeenAt' },
    {
      path: 'post',
      select:
        'title server mode minRank maxRank rolesNeeded slotsNeeded status expiresAt partyCode',
    },
  ]);

  const [receiverView] = await hydrateRequests([requestDoc], 'receiver');
  const [senderView] = await hydrateRequests([requestDoc], 'sender');

  return {
    receiverView,
    senderView,
    senderId: requestDoc.sender._id.toString(),
    updatedPublicPost,
  };
}
