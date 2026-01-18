import type { ResolutionConfig } from './ResolutionConfig';
export type { ResolutionConfig };

import { resolutionConfigSchema } from './ResolutionConfig';
export { resolutionConfigSchema };

import type { CompileRequest } from './CompileRequest';
export type { CompileRequest };

import { compileRequestSchema } from './CompileRequest';
export { compileRequestSchema };

import type { CompileResult } from './CompileResult';
export type { CompileResult };

import { compileResultSchema } from './CompileResult';
export { compileResultSchema };

import type { WorkRequest } from './WorkRequest';
export type { WorkRequest };

import {
  workerToServerMessageSchema,
  serverToWorkerMessageSchema,
  type WorkerToServerMessage,
  type ServerToWorkerMessage,
} from './WorkerProtocol';
export {
  workerToServerMessageSchema,
  serverToWorkerMessageSchema,
  type WorkerToServerMessage,
  type ServerToWorkerMessage,
};

// Committee definitions for UN resolutions
export const COMMITTEES = {
  general: 'General Assembly',
  security: 'Security Council',
  ecosoc: 'ECOSOC',
} as const;

export type CommitteeKey = keyof typeof COMMITTEES;

export function getCommitteeTitle(key: string): string {
  return COMMITTEES[key as CommitteeKey] || key;
}
