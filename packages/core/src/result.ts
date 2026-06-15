export type AppErrorCode =
  | 'E_BAD_INPUT'
  | 'E_UNTRUSTED_SENDER'
  | 'E_PROVIDER_TIMEOUT'
  | 'E_PROVIDER_UPSTREAM'
  | 'E_RENDER_FAILED'
  | 'E_MEDIA_INVALID'
  | 'E_PERMISSION_DENIED';

export type AppResult<T> =
  | { ok: true; data: T; requestId: string }
  | { ok: false; error: { code: AppErrorCode; message: string; retryable: boolean }; requestId: string };

export async function guard<T>(
  requestId: string,
  fn: () => Promise<T>,
): Promise<AppResult<T>> {
  try {
    return { ok: true, data: await fn(), requestId };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      ok: false,
      error: {
        code: 'E_RENDER_FAILED',
        message,
        retryable: /timeout|429|temporarily/i.test(message),
      },
      requestId,
    };
  }
}

export function redact(text: string) {
  return text
    .replace(/Bearer\s+[A-Za-z0-9._-]+/g, 'Bearer ***')
    .replace(/sk-[A-Za-z0-9]+/g, 'sk-***');
}
