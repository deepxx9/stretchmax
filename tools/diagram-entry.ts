import { Stage, type Frame } from './mannequin'
import { POSES } from './poses'

const stage = new Stage(720, 480)
declare global {
  interface Window {
    POSES: typeof POSES
    renderFrame: (f: Frame, type?: string) => string
    ready: boolean
  }
}
window.POSES = POSES
window.renderFrame = (f, type = 'image/webp') => {
  stage.render(f)
  return stage.renderer.domElement.toDataURL(type, 0.86)
}
window.ready = true
