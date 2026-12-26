import { Router } from 'express';
import { addPost, editPost, getPosts, removePost } from './discovery.controller.js';
import {
  createPostSchema,
  listPostsQuerySchema,
  postIdParamSchema,
  updatePostSchema,
} from './discovery.validation.js';
import { validate } from '../../middleware/validate.middleware.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/posts', validate(listPostsQuerySchema), getPosts);
router.post('/posts', validate(createPostSchema), addPost);
router.patch('/posts/:postId', validate(updatePostSchema), editPost);
router.delete('/posts/:postId', validate(postIdParamSchema), removePost);

export default router;
