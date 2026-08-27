// src/utils/errorMessage.js
// Helper that turns an axios/unknown error into a human-friendly, informative
// message, differentiating 401/403/400 from generic network errors.
export function toErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const status = err?.response?.status
  const detail =
    err?.response?.data?.message || err?.response?.data?.error || err?.message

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
