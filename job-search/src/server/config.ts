const DEFAULT_BASE_URL = 'https://api.monid.ai'

export function isMockMode(): boolean {
  return process.env.MONID_MOCK === '1'
}

export function getMonidApiKey(): string {
  return process.env.MONID_API_KEY?.trim() ?? ''
}

export function getMonidBaseUrl(): string {
  return (process.env.MONID_API_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '')
}
