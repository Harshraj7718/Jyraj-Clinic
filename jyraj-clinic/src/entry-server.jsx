import { PassThrough } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import App from './App.jsx'

/** Render one route to an HTML string, waiting for lazy pages to resolve. */
export function render(path) {
  return new Promise((resolve, reject) => {
    const chunks = []
    const sink = new PassThrough()
    sink.on('data', (c) => chunks.push(c))
    sink.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    const { pipe } = renderToPipeableStream(<App ssrPath={path} />, {
      onAllReady() { pipe(sink) },
      onShellError: reject,
      onError(e) { console.error('SSR error on', path, e) },
    })
  })
}
