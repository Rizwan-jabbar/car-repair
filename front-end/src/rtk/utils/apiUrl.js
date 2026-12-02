export const API_BASE_URL = '/api/auth'

export const getMediaUrl = (mediaPath) => {
	if (!mediaPath) return ''

	try {
		const mediaUrl = new URL(mediaPath, 'http://localhost:3000')
		if (mediaUrl.pathname.startsWith('/uploads/')) {
			return `${mediaUrl.pathname}${mediaUrl.search}${mediaUrl.hash}`
		}
	} catch {
		return mediaPath
	}

	return mediaPath
}
