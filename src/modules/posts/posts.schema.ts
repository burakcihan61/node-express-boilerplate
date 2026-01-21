/**
 * @openapi
 * components:
 *   schemas:
 *     CreatePostInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         title:
 *           type: string
 *           example: My First Post
 *         content:
 *           type: string
 *           example: This is the content of my first post.
 *         published:
 *           type: boolean
 *           example: true
 *     UpdatePostInput:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           example: Updated Title
 *         content:
 *           type: string
 *           example: Updated content.
 *         published:
 *           type: boolean
 *           example: false
 * */
import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    title: z.string({
      required_error: 'Title is required',
    }),
    content: z.string({
      required_error: 'Content is required',
    }),
    published: z.boolean().optional(),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    content: z.string().optional(),
    published: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string({
      required_error: 'Post ID is required',
    }),
  }),
});

export type CreatePostInput = z.infer<typeof createPostSchema>['body'];
export type UpdatePostInput = z.infer<typeof updatePostSchema>['body'];
