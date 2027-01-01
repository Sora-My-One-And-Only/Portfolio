// The small drawing surfaces for a mark can live in a worker, too.
export function surface() {
  return typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')
}
