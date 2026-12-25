/** Random numbers from 0 up to 1, from the browser's crypto source when it has one. */
export function cryptoRng(): number {
  try {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  } catch {
    return Math.random();
  }
}
