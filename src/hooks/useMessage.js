import { useCallback, useEffect, useRef, useState } from 'react'
import { sendMessage } from '../services/api'
import { responseError } from '../utils/format'

// Set VITE_AUTO_LOAD=true in .env once you use the production /webhook/ URL.
export const AUTO_LOAD = import.meta.env.VITE_AUTO_LOAD === 'true'

export default function useMessage(message, refreshKey = 0) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const seq = useRef(0)

  const load = useCallback(async () => {
    const id = ++seq.current
    setLoading(true)
    setError('')
    try {
      const res = await sendMessage(message)
      if (id !== seq.current) return
      const err = responseError(res)
      if (err) {
        setError(err)
        setData(null)
      } else {
        setData(res)
      }
    } catch (e) {
      if (id === seq.current) setError(e.message)
    } finally {
      if (id === seq.current) setLoading(false)
    }
  }, [message])

  useEffect(() => {
    if (AUTO_LOAD) load()
  }, [load, refreshKey])

  return { data, loading, error, reload: load }
}