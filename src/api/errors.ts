/** Error dari API. fieldErrors dipetakan ke kolom form (mis. nomor pegawai duplikat). */
export class ApiError extends Error {
  fieldErrors: Record<string, string>

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.fieldErrors = fieldErrors
  }
}

export const errorMessage = (err: unknown): string =>
  err instanceof Error && err.message ? err.message : 'Terjadi kesalahan. Coba lagi.'
