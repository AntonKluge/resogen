import {
  type ResolutionConfig,
  type CompileRequest,
  type CompileResult,
} from '@resogen/shared';

const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class CompileError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'CompileError';
  }
}

export async function compileCall(
  resolutionId: string,
  headers: ResolutionConfig,
  preambles: string[],
  operatives: string[],
): Promise<CompileResult> {
  const request: CompileRequest = {
    resolutionId,
    resolution: {
      id: resolutionId,
      headers,
      preambles,
      operatives,
    },
  };

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/compile`, {
      method: 'POST',
      body: JSON.stringify(request),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    throw new CompileError(
      error instanceof Error ? error.message : 'Network error occurred',
    );
  }

  if (!response.ok) {
    let errorMessage = `Compilation failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody.error) {
        errorMessage = errorBody.error;
      }
    } catch {
      // Ignore JSON parse errors for error response
    }
    throw new CompileError(errorMessage, response.status);
  }

  try {
    return (await response.json()) as CompileResult;
  } catch {
    throw new CompileError('Invalid response from server');
  }
}
