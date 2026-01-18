import { z } from 'zod';
import { type ResolutionConfig } from './ResolutionConfig';
import { resolutionConfigSchema } from './ResolutionConfig';

// Maximum constraints for compile requests
const MAX_CLAUSE_LENGTH = 5000;
const MAX_CLAUSES_COUNT = 100;
const MAX_ID_LENGTH = 100;

interface CompileRequest {
  resolutionId: string;
  resolution: {
    id: string;
    headers: ResolutionConfig;
    preambles: string[];
    operatives: string[];
  };
}

const compileRequestSchema = z.object({
  resolutionId: z.string().max(MAX_ID_LENGTH),
  resolution: z.object({
    id: z.string().max(MAX_ID_LENGTH),
    headers: resolutionConfigSchema,
    preambles: z
      .array(z.string().max(MAX_CLAUSE_LENGTH))
      .max(MAX_CLAUSES_COUNT),
    operatives: z
      .array(z.string().max(MAX_CLAUSE_LENGTH))
      .max(MAX_CLAUSES_COUNT),
  }),
});

export type { CompileRequest };
export { compileRequestSchema };
