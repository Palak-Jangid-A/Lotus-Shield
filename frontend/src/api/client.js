const BASE = '/api'

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData
  const headers = isFormData
    ? options.headers || {}
    : { 'Content-Type': 'application/json', ...(options.headers || {}) }

  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Request failed: ${response.status}`)
  }

  return response.json()
}

export const api = {
  health: () => request('/health'),
  status: () => request('/status'),
  telemetry: () => request('/telemetry'),
  setScenario: (scenario) =>
    request('/scenario', {
      method: 'POST',
      body: JSON.stringify({ scenario }),
    }),
  inspect: (fileOrDust = null) => {
    if (fileOrDust instanceof File || fileOrDust instanceof Blob) {
      const form = new FormData()
      form.append('image', fileOrDust)
      return request('/inspect', {
        method: 'POST',
        body: form,
      })
    }
    return request('/inspect', {
      method: 'POST',
      body: JSON.stringify(typeof fileOrDust === 'number' ? { dustCoveragePct: fileOrDust } : {}),
    })
  },
  triggerCleaning: () => request('/cleaning/trigger', { method: 'POST' }),
}
