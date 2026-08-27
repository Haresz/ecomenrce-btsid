// src/utils/errorMessage.js
// Helper that turns an axios/unknown error into a human-friendly, informative
// message, differentiating 401/403/400 from generic network errors.
export function toErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const status = err?.response?.status
  const detail =
    err?.response?.data?.message || err?.response?.data?.error || err?.message

  // Handle a known shared-demo-DB constraint: the API auto-generates a slug
  // from the product title, so reusing an existing title triggers a unique
  // constraint violation on the slug column. Surface a human-readable message
  // instead of the raw SQLite error so the user knows to pick another title.
  const raw =
    [
      err?.response?.data?.message,
      err?.response?.data?.error,
      err?.message,
    ]
      .filter(Boolean)
      .join(' ')
  if (/SQLITE_CONSTRAINT_UNIQUE|UNIQUE constraint failed/i.test(raw)) {
    return 'This product title is already in use. Please try a different title.'
  }

  switch (status) {
    case 401:
      return 'Unauthorized: your session is invalid or expired. Please log in again.'
    case 403:
      return 'Forbidden: your credentials are valid but you do not have permission to do this.'
    case 400:
      return detail ? `Bad request: ${detail}` : 'Bad request: please check your input.'
    case 404:
      return 'Not found: the requested resource does not exist.'
    case 500:
      return 'Server error: something went wrong on the server.'
    default:
      if (err?.response) return detail || fallback
      return 'Network error: unable to reach the server. Check your connection and try again.'
  }
}
