import { type CompileRequest } from './CompileRequest';

export interface WorkRequest {
  jobId: string;
  work: CompileRequest;
}
