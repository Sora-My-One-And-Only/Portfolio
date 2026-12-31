// Devices with little memory, and visitors on a slow or metered connection, get the flat logos
// (editions.js). Those are not quicker to draw. What they save is the pictures: some 400 KB for each
// logo to fetch, and 16 MB to keep unpacked.
// So does a browser without WebGL2: only the flat logos have changes that were drawn for it.
// A browser that says nothing about itself (Safari, Firefox) counts as well equipped.
// `?marks=flat` or `?marks=drawn` in the address shows either set on any device.
const LITTLE_GB = 4
const SLOW = ['slow-2g', '2g', '3g']
function judge() {
  const asked = new URLSearchParams(globalThis.location?.search ?? '').get('marks')
  if (asked === 'flat' || asked === 'drawn') return asked === 'flat'
  const { deviceMemory, connection } = globalThis.navigator ?? {}
  return deviceMemory <= LITTLE_GB || !!connection?.saveData || SLOW.includes(connection?.effectiveType) || !canShade()
}
function canShade() {
  const gl = document.createElement('canvas').getContext('webgl2')
  // A page may only hold a few of these.
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return !!gl
}
// Asked once: the answer must not change while a logo is on.
let answer
export const modest = () => answer ??= judge()

// The largest side of a logo's canvas, in pixels.
export const finest = () => modest() ? 640 : 960
