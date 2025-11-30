import { z } from "zod";

// Matricula schema for local storage
export const matriculaSchema = z.object({
  id: z.string(),
  numeroMatricula: z.string(),
  email: z.string().email(),
  walletAddress: z.string(),
  expiryDate: z.string(), // ISO date format
  tokenId: z.string(),
  createdAt: z.string(),
});

export const insertMatriculaSchema = matriculaSchema.omit({ 
  id: true, 
  createdAt: true,
  tokenId: true 
});

export type Matricula = z.infer<typeof matriculaSchema>;
export type InsertMatricula = z.infer<typeof insertMatriculaSchema>;
