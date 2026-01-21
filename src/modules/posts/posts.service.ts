import { PrismaClient, Post } from '@prisma/client';
import { CreatePostInput, UpdatePostInput } from './posts.schema';

const prisma = new PrismaClient();

export const createPost = async (input: CreatePostInput, userId: string): Promise<Post> => {
  return prisma.post.create({
    data: {
      ...input,
      authorId: userId,
    },
  });
};

export const getPosts = async (): Promise<Post[]> => {
  return prisma.post.findMany({
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const getPostById = async (id: string): Promise<Post | null> => {
  return prisma.post.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const updatePost = async (id: string, data: UpdatePostInput): Promise<Post> => {
  return prisma.post.update({
    where: { id },
    data,
  });
};

export const deletePost = async (id: string): Promise<Post> => {
  return prisma.post.delete({
    where: { id },
  });
};
