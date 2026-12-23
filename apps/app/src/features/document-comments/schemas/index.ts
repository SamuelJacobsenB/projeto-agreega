import { z } from "zod";

export const createDocumentCommentSchema = z.object({
  content: z.string().trim().min(1).max(500),
});

export const updateDocumentCommentSchema =
  createDocumentCommentSchema.partial();
