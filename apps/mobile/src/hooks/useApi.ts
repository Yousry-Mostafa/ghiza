import { useAuth } from '@clerk/clerk-expo'
import { useState, useCallback } from 'react'
import { apiRequest, apiUpload, ApiError } from '@workspace/shared'

export function useApi() {
  const { getToken } = useAuth()
  
  const get = useCallback(async <T>(endpoint: string): Promise<T> => {
    const token = await getToken()
    return apiRequest<T>(endpoint, { method: 'GET' }, token || undefined)
  }, [getToken])
  
  const post = useCallback(async <T>(endpoint: string, body?: unknown): Promise<T> => {
    const token = await getToken()
    return apiRequest<T>(
      endpoint,
      { method: 'POST', body: body ? JSON.stringify(body) : undefined },
      token || undefined
    )
  }, [getToken])
  
  const patch = useCallback(async <T>(endpoint: string, body?: unknown): Promise<T> => {
    const token = await getToken()
    return apiRequest<T>(
      endpoint,
      { method: 'PATCH', body: body ? JSON.stringify(body) : undefined },
      token || undefined
    )
  }, [getToken])
  
  const del = useCallback(async <T>(endpoint: string): Promise<T> => {
    const token = await getToken()
    return apiRequest<T>(endpoint, { method: 'DELETE' }, token || undefined)
  }, [getToken])
  
  const upload = useCallback(async <T>(endpoint: string, formData: FormData): Promise<T> => {
    const token = await getToken()
    return apiUpload<T>(endpoint, formData, token || undefined)
  }, [getToken])
  
  return { get, post, patch, del, upload }
}

// Helper hook for data fetching with loading/error states
export function useApiQuery<T>(
  endpoint: string,
  deps: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { get } = useApi()
  
  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await get<T>(endpoint)
      setData(result)
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.messageAr)
      } else {
        setError('حدث خطأ غير متوقع')
      }
    } finally {
      setLoading(false)
    }
  }, [endpoint, get, ...deps])
  
  return { data, loading, error, refetch }
}
