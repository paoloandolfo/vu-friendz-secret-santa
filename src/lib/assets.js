// Avatar paths are stored as "/avatars/…"; resolve them against wherever the app is hosted.
// Each build stamps its own version onto the URL, so browsers fetch fresh portraits after every deploy
// instead of showing a cached old picture with the same file name.
const VERSION = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : ''

export function assetUrl(path) {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  const url = import.meta.env.BASE_URL + path.slice(1)
  return VERSION ? `${url}?v=${VERSION}` : url
}
