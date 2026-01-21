import { Request, Response, NextFunction } from 'express';
import * as postService from './posts.service';
import { AppError } from '../../utils/AppError';

export const createPostHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const post = await postService.createPost(req.body, userId);
    res.status(201).json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

export const getPostsHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await postService.getPosts();
    res.status(200).json({
      status: 'success',
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

export const getPostHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id: string };
    const post = await postService.getPostById(id);

    if (!post) {
      throw new AppError('Post not found', 404);
    }

    res.status(200).json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePostHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id: string };
    const userId = (req as any).user.id;

    const post = await postService.getPostById(id);
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    if (post.authorId !== userId) {
      throw new AppError('You are not authorized to update this post', 403);
    }

    const updatedPost = await postService.updatePost(id, req.body);
    res.status(200).json({
      status: 'success',
      data: { post: updatedPost },
    });
  } catch (error) {
    next(error);
  }
};

export const deletePostHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id: string };
    const userId = (req as any).user.id;

    const post = await postService.getPostById(id);
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    if (post.authorId !== userId) {
      throw new AppError('You are not authorized to delete this post', 403);
    }

    await postService.deletePost(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
