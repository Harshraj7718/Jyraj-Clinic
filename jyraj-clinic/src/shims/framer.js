// Minimal stand-in for the "framer" package so the exported Framer component runs in plain React.
export const addPropertyControls = () => {}
export const ControlType = new Proxy({}, { get: (_, k) => String(k) })
export const RenderTarget = {
  canvas: 'CANVAS', preview: 'PREVIEW', thumbnail: 'THUMBNAIL', export: 'EXPORT',
  current: () => 'PREVIEW',
}
