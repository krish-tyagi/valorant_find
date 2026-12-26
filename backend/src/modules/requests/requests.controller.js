import {
  getIncomingRequests,
  getRequestSummary,
  getSentRequests,
  respondToRequest,
  sendRequest,
} from './requests.service.js';

export async function createRequest(req, res, next) {
  try {
    const { receiverView, senderView, receiverId } = await sendRequest(
      req.user._id,
      req.validated.body
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${receiverId}`).emit('request:created', { request: receiverView });
    }

    res.status(201).json({
      success: true,
      message: 'Request sent to the squad leader.',
      data: { request: senderView },
    });
  } catch (err) {
    next(err);
  }
}

export async function listIncoming(req, res, next) {
  try {
    const requests = await getIncomingRequests(req.user._id, req.validated.query);
    res.status(200).json({
      success: true,
      data: { requests },
    });
  } catch (err) {
    next(err);
  }
}

export async function listSent(req, res, next) {
  try {
    const requests = await getSentRequests(req.user._id);
    res.status(200).json({
      success: true,
      data: { requests },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSummary(req, res, next) {
  try {
    const summary = await getRequestSummary(req.user._id);
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
}

export async function respond(req, res, next) {
  try {
    const { receiverView, senderView, senderId, updatedPublicPost } = await respondToRequest(
      req.user._id,
      req.validated.params.requestId,
      req.validated.body
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${senderId}`).emit('request:updated', { request: senderView });
      if (updatedPublicPost) {
        io.to('lfg:board').emit('lfg:post:updated', { post: updatedPublicPost });
      }
    }

    const message =
      req.validated.body.action === 'accept'
        ? 'Teammate accepted and party code sent!'
        : 'Request declined.';

    res.status(200).json({
      success: true,
      message,
      data: { request: receiverView },
    });
  } catch (err) {
    next(err);
  }
}
