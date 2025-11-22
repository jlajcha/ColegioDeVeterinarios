import { z } from "zod";

// Matricula schema for local storage
export const matriculaSchema = z.object({
  id: z.string(),
  cuit: z.string(),
  walletAddress: z.string(),
  tokenId: z.string(),
  createdAt: z.string(),
});

export const insertMatriculaSchema = matriculaSchema.omit({ 
  id: true, 
  createdAt: true 
});

export type Matricula = z.infer<typeof matriculaSchema>;
export type InsertMatricula = z.infer<typeof insertMatriculaSchema>;
