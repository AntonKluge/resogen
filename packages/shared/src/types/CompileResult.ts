import { z } from 'zod';

interface CompileResult {
  pdf: string;
  size: number;
  filename: string;
  error?: string;
}

const compileResultSchema = z.object({
  pdf: z.string(),
  size: z.number(),
  filename: z.string(),
  error: z.string().optional(),
});

export type { CompileResult };
export { compileResultSchema };
