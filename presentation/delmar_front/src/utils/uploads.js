const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
const serverOrigin = apiBaseUrl.replace(/\/api\/?$/, '')

export function resolveUploadUrl(path) {
  if (!path) return null
  if (/^https?:\/\//.test(path)) return path
  return `${serverOrigin}${path}`
}
