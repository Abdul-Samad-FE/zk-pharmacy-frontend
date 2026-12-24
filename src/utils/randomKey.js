/** A random UUID. crypto.randomUUID exists only on https and localhost, this works anywhere. */
function randomKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

/**
 * Keys that let the server recognise a request it has already recorded. Sending the same
 * content again, such as after a lost connection, uses the same key; anything else, or the
 * same content after `done`, gets a new one.
 */
export function createRequestKeys() {
  let last = {}
  return {
    keyFor(body) {
      const content = JSON.stringify(body)
      if (last.content !== content) last = { content, key: randomKey() }
      return last.key
    },
    done() {
      last = {}
    },
  }
}
