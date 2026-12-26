import { createPost, deletePost, listPosts, updatePost } from './discovery.service.js';

const LFG_ROOM = 'lfg:board';

export async function getPosts(req, res, next) {
  try {
    const posts = await listPosts(req.validated.query, req.user._id);
    res.status(200).json({
      success: true,
      data: { posts },
    });
  } catch (err) {
    next(err);
  }
}

export async function addPost(req, res, next) {
  try {
    const { post, publicPost } = await createPost(req.user._id, req.validated.body);
    const io = req.app.get('io');
    if (io) {
      io.to(LFG_ROOM).emit('lfg:post:created', { post: publicPost });
    }
    res.status(201).json({
      success: true,
      message: 'Live teammate requirement posted.',
      data: { post },
    });
  } catch (err) {
    next(err);
  }
}

export async function editPost(req, res, next) {
  try {
    const { post, publicPost } = await updatePost(
      req.validated.params.postId,
      req.user._id,
      req.validated.body
    );
    const io = req.app.get('io');
    if (io) {
      io.to(LFG_ROOM).emit('lfg:post:updated', { post: publicPost });
    }
    res.status(200).json({
      success: true,
      message: 'Requirement post updated.',
      data: { post },
    });
  } catch (err) {
    next(err);
  }
}

export async function removePost(req, res, next) {
  try {
    const deleted = await deletePost(req.validated.params.postId, req.user._id);
    const io = req.app.get('io');
    if (io) {
      io.to(LFG_ROOM).emit('lfg:post:deleted', { postId: deleted.id });
    }
    res.status(200).json({
      success: true,
      message: 'Requirement post deleted.',
      data: { postId: deleted.id },
    });
  } catch (err) {
    next(err);
  }
}
