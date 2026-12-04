import { Router } from 'express';
import {
  addPost,
  editPost,
  getSinglePost,
  listPosts,
  removePost,
} from '../controllers/postController.js';

const router = Router();

router.get('/', listPosts);
router.get('/:id', getSinglePost);
router.post('/', addPost);
router.put('/:id', editPost);
router.delete('/:id', removePost);

export default router;

