import { useCallback, useEffect, useRef, useState } from 'react'

export function useApi(fetcher) {
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    let active = true

    fetcherRef
      .current()
      .then((result) => {
        if (active) {
          setData(result)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to reach simulation API')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const cancel = load()
    return cancel
  }, [load])

  useEffect(() => {
    if (!error) return undefined
    const timer = setTimeout(() => load(), 3000)
    return () => clearTimeout(timer)
  }, [error, load])

  return { data, error, loading, reload: load }
}
