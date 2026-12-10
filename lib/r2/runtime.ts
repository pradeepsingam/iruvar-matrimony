export interface StorageBucket {
  put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>
  delete(key: string): Promise<void>
  get(key: string): Promise<{
    body: ReadableStream
    httpEtag: string
    writeHttpMetadata(headers: Headers): void
  } | null>
}

export function getBucket(_name: string): StorageBucket | undefined {
  return undefined
}
