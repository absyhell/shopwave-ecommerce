import { useState, useEffect, useCallback, useRef } from 'react'

export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (e) { console.error(e) }
  }, [key, storedValue])
  return [storedValue, setValue]
}

export function usePagination({ totalPages, initialPage = 0 }) {
  const [page, setPage] = useState(initialPage)
  const goTo = useCallback((p) => setPage(Math.max(0, Math.min(p, totalPages - 1))), [totalPages])
  const next = useCallback(() => goTo(page + 1), [page, goTo])
  const prev = useCallback(() => goTo(page - 1), [page, goTo])
  return { page, setPage, goTo, next, prev, isFirst: page === 0, isLast: page >= totalPages - 1 }
}

export function useIntersectionObserver(options = {}) {
  const ref = useRef(null)
  const [isIntersecting, setIsIntersecting] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setIsIntersecting(entry.isIntersecting), options)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, isIntersecting]
}

export function useAsync(asyncFn, immediate = true) {
  const [status, setStatus] = useState('idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setStatus('pending')
    setData(null)
    setError(null)
    try {
      const result = await asyncFn(...args)
      setData(result)
      setStatus('success')
      return result
    } catch (e) {
      setError(e)
      setStatus('error')
      throw e
    }
  }, [asyncFn])

  useEffect(() => { if (immediate) execute() }, [immediate])

  return { execute, status, data, error, isLoading: status === 'pending', isSuccess: status === 'success', isError: status === 'error' }
}
