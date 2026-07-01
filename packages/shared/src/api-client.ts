const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 
  'https://ghiza-api.up.railway.app' // fallback to production URL

class ApiError extends Error {
  constructor(
    public statusCode: number,
    public messageAr: string,
    public messageEn: string
  ) {
    super(messageEn)
  }
}

const ARABIC_ERRORS: Record<number, string> = {
  400: 'طلب غير صحيح - تحقق من البيانات المدخلة',
  401: 'يرجى تسجيل الدخول أولاً',
  403: 'ليس لديك صلاحية للقيام بهذا الإجراء',
  404: 'العنصر المطلوب غير موجود',
  429: 'طلبات كثيرة جداً - انتظر قليلاً',
  500: 'خطأ في الخادم - حاول مرة أخرى',
  503: 'الخدمة غير متاحة حالياً',
  0: 'لا يوجد اتصال بالإنترنت أو الخادم غير متاح'
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    })
    
    if (!response.ok) {
      const arabicMessage = ARABIC_ERRORS[response.status] || ARABIC_ERRORS[500]
      throw new ApiError(response.status, arabicMessage, `HTTP ${response.status}`)
    }
    
    const text = await response.text()
    if (!text) return {} as T
    return JSON.parse(text) as T
    
  } catch (error) {
    if (error instanceof ApiError) throw error
    // Network error (no connection, server down, wrong URL)
    throw new ApiError(0, ARABIC_ERRORS[0], 'Network error')
  }
}

// Upload function for multipart/form-data (photos, videos)
async function apiUpload<T>(
  endpoint: string,
  formData: FormData,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {}
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  // Do NOT set Content-Type for FormData — RN sets it with boundary
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData
    })
    
    if (!response.ok) {
      const arabicMessage = ARABIC_ERRORS[response.status] || ARABIC_ERRORS[500]
      throw new ApiError(response.status, arabicMessage, `HTTP ${response.status}`)
    }
    
    return response.json() as Promise<T>
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(0, ARABIC_ERRORS[0], 'Network error')
  }
}

export { apiRequest, apiUpload, ApiError, API_BASE_URL }
