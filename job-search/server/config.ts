import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DEFAULT_BASE_URL = 'https://api.monid.ai'

export interface ServerConfig {
  rootDir: string
  port: number
  host: string
  isMock: boolean
}

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function isErrnoException(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error
}

export function loadEnvFiles(rootDir: string = ROOT_DIR): void {
  if (typeof process.loadEnvFile !== 'function') return
  for (const file of ['.env.local', '.env']) {
    try {
      process.loadEnvFile(path.join(rootDir, file))
    } catch (error) {
      if (isErrnoException(error) && error.code === 'ENOENT') continue
      const message = error instanceof Error ? error.message : String(error)
      console.warn(`Could not load ${file}: ${message}`)
    }
  }
}

export function getServerConfig(): ServerConfig {
  return {
    rootDir: ROOT_DIR,
    port: Number(process.env.PORT || 5173),
    host: process.env.HOST || '127.0.0.1',
    isMock: process.env.MONID_MOCK === '1',
  }
}

export function getMonidApiKey(): string {
  return process.env.MONID_API_KEY?.trim() ?? ''
}

export function getMonidBaseUrl(): string {
  return (process.env.MONID_API_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '')
}
