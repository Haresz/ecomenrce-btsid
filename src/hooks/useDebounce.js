// useDebounce.js
// Returns a debounced version of `value` that only updates after `delay`ms
// of inactivity. Used for the product search input (~400ms).
import { useEffect, useState } from 'react'

export default function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}
