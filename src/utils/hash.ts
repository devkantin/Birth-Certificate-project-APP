export function generateHash(data: unknown, previousHash: string = '0'.repeat(64)): string {
  const payload = JSON.stringify({ data, previousHash }, null, 0)
  const hashes: string[] = []
  for (let seed = 0; seed < 8; seed++) {
    let h = ((5381 + seed * 2654435761) | 0) >>> 0
    for (let i = 0; i < payload.length; i++) {
      h = (Math.imul(h, 33) ^ payload.charCodeAt(i)) >>> 0
    }
    hashes.push(h.toString(16).padStart(8, '0'))
  }
  return hashes.join('').toUpperCase()
}

export function shortHash(hash: string): string {
  return hash.substring(0, 8) + '...' + hash.substring(hash.length - 8)
}
