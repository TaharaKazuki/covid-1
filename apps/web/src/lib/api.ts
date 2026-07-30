import { treaty } from '@elysiajs/eden'
import type { App } from '@app/api'

// `||` rather than `??`: an empty VITE_API_URL in .env must fall back too.
export const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const api = treaty<App>(apiBaseUrl)
