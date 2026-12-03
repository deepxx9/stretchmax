/**
 * StretchMax mannequin: a small posable 3D figure for step-by-step diagrams.
 * Built on three.js (MIT). Renders offline (see scripts/render_diagrams.cjs);
 * the site only ships the resulting images.
 *
 * Angle conventions (degrees, Euler XYZ, figure faces +Z, its left is +X):
 *   hip/shoulder  x<0 = flex (limb forward/up)   z>0 = left limb out (abduct), z<0 = right limb out
 *   knee          x>0 = bend                      elbow x<0 = bend
 *   ankle         x<0 = toes up                   x>0 = point toes
 *   spine/neck    x>0 = bend forward              z<0 = bend to the left
 *   root          orientation of the whole body (e.g. [-90,0,0] = lying on back, head towards -Z)
 */
import * as THREE from 'three'

export type Joint =
  | 'root' | 'spine' | 'neck'
  | 'shoulderL' | 'elbowL' | 'wristL' | 'shoulderR' | 'elbowR' | 'wristR'
  | 'hipL' | 'kneeL' | 'ankleL' | 'hipR' | 'kneeR' | 'ankleR'
export type Seg =
  | 'pelvis' | 'torso' | 'neck' | 'head'
  | 'upperArmL' | 'forearmL' | 'handL' | 'upperArmR' | 'forearmR' | 'handR'
  | 'thighL' | 'shinL' | 'footL' | 'thighR' | 'shinR' | 'footR'
  | 'glutes' | 'vmoL' | 'vmoR' | 'archL' | 'archR' | 'hipSideL' | 'hipSideR' | 'calfL' | 'calfR' | 'hamL' | 'hamR' | 'adductorL' | 'adductorR'

export type V3 = [number, number, number]
export type Pose = Partial<Record<Joint, V3>>
export type View = 'left' | 'right' | 'front' | 'back' | 'front34' | 'front34r' | 'back34' | 'top34' | 'left-low'

export type Prop =
  | { type: 'bed' }
  | { type: 'wall'; side: 'back' | 'front' | 'left' | 'right'; gap?: number }
  | { type: 'step'; under: 'footL' | 'footR'; h: number; w?: number }
  | { type: 'stool' }
  | { type: 'ball'; between: [Joint, Joint]; r?: number }
  | { type: 'towel'; under: Joint }
  | { type: 'band'; from: Joint; dir: V3; len?: number }
  | { type: 'chair'; side: 'left' | 'right'; dist?: number }
  | { type: 'mat' }
  | { type: 'phone'; at: V3 }

export interface Arrow {
  at: Joint
  dir: V3
  len?: number
  offset?: V3
}

export interface Frame {
  pose: Pose
  hl?: Seg[]
  arrows?: Arrow[]
  view?: View
  props?: Prop[]
  /** drop the body so this foot's sole sits at height y (else lowest point = 0, or on the bed) */
  ground?: { foot: 'footL' | 'footR'; y: number }
  elevation?: number
  zoom?: number
  /** frame the camera on these segments (close-up) instead of the whole body */
  focus?: Seg[]
}

const C = {
  bg: 0xfff3dc,
  skin: 0xf6e3c6,
  ink: 0x111111,
  hl: 0xff6b35,
  floor: 0xffe7c2,
  prop: 0xffffff,
  bed: 0xb8a1ff,
  ball: 0x5aa9f0,
  band: 0x3ddc97,
  wall: 0xf1dcbc,
}

const D2R = Math.PI / 180

function toonMat(color: number) {
  const g = new Uint8Array([90, 170, 255])
  const tex = new THREE.DataTexture(g, 3, 1, THREE.RedFormat)
  tex.minFilter = tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  return new THREE.MeshToonMaterial({ color, gradientMap: tex })
}

const outlineMat = new THREE.ShaderMaterial({
  uniforms: { w: { value: 0.9 }, color: { value: new THREE.Color(C.ink) } },
  vertexShader: `uniform float w; void main(){ vec3 p = position + normal * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
  fragmentShader: `uniform vec3 color; void main(){ gl_FragColor = vec4(color,1.0); }`,
  side: THREE.BackSide,
})

/** Mesh + ink outline */
function inked(geo: THREE.BufferGeometry, color: number, w = 0.9) {
  const g = new THREE.Group()
  const m = new THREE.Mesh(geo, toonMat(color))
  m.castShadow = true
  const o = new THREE.Mesh(geo, outlineMat.clone())
  ;(o.material as THREE.ShaderMaterial).uniforms.w.value = w
  g.add(m, o)
  g.userData.body = m
  return g
}

const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 16)

export class Mannequin {
  root = new THREE.Group()
  joints = {} as Record<Joint, THREE.Group>
  segs = {} as Record<Seg, THREE.Group>

  constructor() {
    const J = (name: Joint, parent: THREE.Object3D, pos: V3) => {
      const g = new THREE.Group()
      g.position.set(...pos)
      parent.add(g)
      this.joints[name] = g
      return g
    }
    const S = (name: Seg, parent: THREE.Object3D, geo: THREE.BufferGeometry, pos: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1], w = 0.9) => {
      const g = inked(geo, C.skin, w)
      g.position.set(...pos)
      g.rotation.set(rot[0] * D2R, rot[1] * D2R, rot[2] * D2R)
      g.scale.set(...scale)
      parent.add(g)
      this.segs[name] = g
      return g
    }

    this.joints.root = this.root
    // pelvis
    S('pelvis', this.root, capsule(10, 12), [0, 0, 0], [0, 0, 90], [1, 1, 0.9])
    S('glutes', this.root, new THREE.SphereGeometry(8.5, 20, 14), [0, -3, -5], [0, 0, 0], [1.7, 0.85, 0.75], 0.6)
    // spine → torso
    const spine = J('spine', this.root, [0, 6, 0])
    S('torso', spine, capsule(12, 24), [0, 22, 0], [0, 0, 0], [1.4, 1, 0.78])
    const neck = J('neck', spine, [0, 46, 0])
    S('neck', neck, new THREE.CylinderGeometry(4.2, 4.6, 9, 14), [0, 3.5, 0])
    S('head', neck, new THREE.SphereGeometry(10.5, 24, 18), [0, 17, 1], [0, 0, 0], [0.92, 1.05, 1])
    // nose: shows which way the head faces
    const nose = inked(new THREE.SphereGeometry(2.2, 10, 8), C.skin, 0.6)
    nose.position.set(0, 16.5, 10.6)
    neck.add(nose)

    for (const side of ['L', 'R'] as const) {
      const sx = side === 'L' ? 1 : -1
      const sh = J(`shoulder${side}`, spine, [sx * 19, 40, 0])
      S(`upperArm${side}`, sh, capsule(5, 20), [0, -14, 0])
      const el = J(`elbow${side}`, sh, [0, -29, 0])
      S(`forearm${side}`, el, capsule(4.2, 19), [0, -13, 0])
      const wr = J(`wrist${side}`, el, [0, -26, 0])
      S(`hand${side}`, wr, new THREE.SphereGeometry(4.6, 14, 10), [0, -5, 0.5], [0, 0, 0], [0.8, 1.25, 0.6])

      const hip = J(`hip${side}`, this.root, [sx * 9.5, -3, 0])
      S(`thigh${side}`, hip, capsule(7.4, 28), [0, -21, 0])
      // muscle overlays (only drawn when highlighted)
      S(`vmo${side}`, hip, new THREE.SphereGeometry(4.2, 14, 10), [-sx * 3.8, -37, 3.6], [0, 0, 0], [0.9, 1.6, 0.8], 0.5)
      S(`hipSide${side}`, this.root, new THREE.SphereGeometry(5, 14, 10), [sx * 15, 1, -1], [0, 0, 0], [0.7, 1.3, 1.1], 0.5)
      S(`ham${side}`, hip, capsule(5.6, 18), [0, -21, -3.4], [0, 0, 0], [1, 1, 0.9], 0.5)
      S(`adductor${side}`, hip, capsule(4.4, 16), [-sx * 4.2, -17, 0.5], [0, 0, 0], [1, 1, 1], 0.5)
      const kn = J(`knee${side}`, hip, [0, -43, 0])
      S(`shin${side}`, kn, capsule(5.4, 29), [0, -20, 0])
      S(`calf${side}`, kn, capsule(5, 12), [0, -14, -2.6], [0, 0, 0], [1, 1, 1], 0.5)
      const an = J(`ankle${side}`, kn, [0, -41, 0])
      S(`foot${side}`, an, capsule(4.4, 13), [0, -3.6, 6], [90, 0, 0], [1.05, 1, 0.75])
      S(`arch${side}`, an, new THREE.SphereGeometry(3, 12, 8), [-sx * 3.2, -4.2, 5], [0, 0, 0], [0.6, 0.7, 1.8], 0.5)
    }
    // overlays hidden unless highlighted
    for (const k of ['glutes', 'vmoL', 'vmoR', 'archL', 'archR', 'hipSideL', 'hipSideR', 'calfL', 'calfR', 'hamL', 'hamR', 'adductorL', 'adductorR'] as Seg[]) {
      this.segs[k].visible = false
      this.segs[k].userData.overlay = true
    }
  }

  apply(pose: Pose, hl: Seg[] = []) {
    for (const j of Object.keys(this.joints) as Joint[]) {
      const r = pose[j] ?? [0, 0, 0]
      this.joints[j].rotation.set(r[0] * D2R, r[1] * D2R, r[2] * D2R)
    }
    this.root.position.set(0, 0, 0)
    for (const [k, g] of Object.entries(this.segs) as [Seg, THREE.Group][]) {
      const on = hl.includes(k)
      const mat = (g.userData.body as THREE.Mesh).material as THREE.MeshToonMaterial
      mat.color.setHex(on ? C.hl : C.skin)
      if (g.userData.overlay) g.visible = on
    }
  }

  bodyBox() {
    this.root.updateMatrixWorld(true)
    const box = new THREE.Box3()
    for (const g of Object.values(this.segs)) if (g.visible) box.expandByObject(g.userData.body as THREE.Mesh)
    return box
  }

  jointWorld(j: Joint) {
    this.root.updateMatrixWorld(true)
    return this.joints[j].getWorldPosition(new THREE.Vector3())
  }

  segBox(s: Seg) {
    this.root.updateMatrixWorld(true)
    return new THREE.Box3().setFromObject(this.segs[s].userData.body as THREE.Mesh)
  }
}

function box(w: number, h: number, d: number, color: number) {
  return inked(new THREE.BoxGeometry(w, h, d), color, 0.8)
}

function arrowMesh(len: number) {
  const g = new THREE.Group()
  const shaft = inked(new THREE.CylinderGeometry(1.6, 1.6, len - 7, 10), C.hl, 0.6)
  shaft.position.y = (len - 7) / 2
  const head = inked(new THREE.ConeGeometry(4.2, 8, 14), C.hl, 0.6)
  head.position.y = len - 4
  g.add(shaft, head)
  return g
}

export class Stage {
  renderer: THREE.WebGLRenderer
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(26, 3 / 2, 1, 5000)
  man = new Mannequin()
  extras = new THREE.Group()

  constructor(public width = 720, public height = 480) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.scene.background = new THREE.Color(C.bg)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xffe7c2, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 1.6)
    sun.position.set(120, 300, 160)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -250, right: 250, top: 250, bottom: -250, near: 1, far: 1000 })
    sun.shadow.radius = 6
    this.scene.add(sun)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshToonMaterial({ color: C.floor }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    this.scene.add(floor)
    const grid = new THREE.GridHelper(4000, 100, 0xe9d3ae, 0xe9d3ae)
    grid.position.y = 0.05
    this.scene.add(grid)
    this.scene.add(this.man.root, this.extras)
    document.body.appendChild(this.renderer.domElement)
  }

  render(f: Frame): string {
    const { man } = this
    this.extras.clear()
    man.apply(f.pose, f.hl)

    // ground the figure
    const props = f.props ?? []
    const bed = props.some((p) => p.type === 'bed')
    const BED_H = 46
    let b = man.bodyBox()
    if (f.ground) {
      const fb = man.segBox(f.ground.foot)
      man.root.position.y += f.ground.y - fb.min.y
    } else {
      man.root.position.y += (bed ? BED_H : 0) - b.min.y
    }
    b = man.bodyBox()
    const center = b.getCenter(new THREE.Vector3())
    const size = b.getSize(new THREE.Vector3())

    for (const p of props) {
      if (p.type === 'bed') {
        const w = Math.max(size.x + 50, 100), d = Math.max(size.z + 40, 120)
        const bedBase = box(w, BED_H - 14, d, C.prop)
        bedBase.position.set(center.x, (BED_H - 14) / 2, center.z)
        const mattress = box(w - 4, 14, d - 4, C.bed)
        mattress.position.set(center.x, BED_H - 7, center.z)
        this.extras.add(bedBase, mattress)
      } else if (p.type === 'mat') {
        const mat = box(Math.max(size.x + 40, 70), 1.2, Math.max(size.z + 40, 150), C.ball)
        mat.position.set(center.x, 0.6, center.z)
        this.extras.add(mat)
      } else if (p.type === 'wall') {
        const gap = p.gap ?? 0
        const w = box(p.side === 'left' || p.side === 'right' ? 4 : 260, 240, p.side === 'left' || p.side === 'right' ? 260 : 4, C.wall)
        const pos = {
          back: [center.x, 120, b.min.z - 2 - gap],
          front: [center.x, 120, b.max.z + 2 + gap],
          left: [b.max.x + 2 + gap, 120, center.z],
          right: [b.min.x - 2 - gap, 120, center.z],
        }[p.side] as V3
        w.position.set(...pos)
        this.extras.add(w)
      } else if (p.type === 'step') {
        const fb = man.segBox(p.under)
        const s = box(p.w ?? 24, p.h, 40, C.prop)
        s.position.set((fb.min.x + fb.max.x) / 2, p.h / 2, (fb.min.z + fb.max.z) / 2 - 4)
        this.extras.add(s)
      } else if (p.type === 'ball') {
        const a = man.jointWorld(p.between[0]), c = man.jointWorld(p.between[1])
        const ball = inked(new THREE.SphereGeometry(p.r ?? 7, 20, 14), C.ball, 0.7)
        ball.position.copy(a.add(c).multiplyScalar(0.5))
        this.extras.add(ball)
      } else if (p.type === 'towel') {
        const at = man.jointWorld(p.under)
        const t = inked(new THREE.CylinderGeometry(5, 5, 26, 16), C.ball, 0.7)
        t.rotation.z = Math.PI / 2
        t.position.set(at.x, at.y - 9, at.z)
        this.extras.add(t)
      } else if (p.type === 'band') {
        const at = man.jointWorld(p.from)
        const dir = new THREE.Vector3(...p.dir).normalize()
        const len = p.len ?? 90
        const band = inked(new THREE.CylinderGeometry(1.6, 1.6, len, 8), C.band, 0.5)
        band.position.copy(at.clone().add(dir.clone().multiplyScalar(len / 2)))
        band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        const post = box(8, at.y + 10, 8, C.prop)
        const end = at.clone().add(dir.multiplyScalar(len))
        post.position.set(end.x, (at.y + 10) / 2, end.z)
        this.extras.add(band, post)
      } else if (p.type === 'stool') {
        const pb = man.segBox('pelvis')
        const top = man.segBox('thighL').min.y + 1
        const cx = (pb.min.x + pb.max.x) / 2, cz = (pb.min.z + pb.max.z) / 2 + 2
        const seat = box(42, 4, 34, C.prop)
        seat.position.set(cx, top - 2, cz)
        this.extras.add(seat)
        for (const [dx, dz] of [[-18, -14], [18, -14], [-18, 14], [18, 14]]) {
          const leg = box(3, top - 4, 3, C.prop)
          leg.position.set(cx + dx, (top - 4) / 2, cz + dz)
          this.extras.add(leg)
        }
      } else if (p.type === 'chair') {
        const dist = p.dist ?? 30
        const x = p.side === 'left' ? b.max.x + dist : b.min.x - dist
        const seat = box(40, 4, 40, C.prop)
        seat.position.set(x, 46, center.z)
        const back = box(40, 44, 4, C.prop)
        back.position.set(x, 70, center.z - 18)
        this.extras.add(seat, back)
        for (const [dx, dz] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) {
          const leg = box(3, 44, 3, C.prop)
          leg.position.set(x + dx, 22, center.z + dz)
          this.extras.add(leg)
        }
      } else if (p.type === 'phone') {
        const ph = box(8, 15, 1.5, 0x111111)
        ph.position.set(...p.at)
        const stand = box(3, p.at[1] - 7, 3, C.prop)
        stand.position.set(p.at[0], (p.at[1] - 7) / 2, p.at[2])
        this.extras.add(ph, stand)
      }
    }

    for (const a of f.arrows ?? []) {
      const at = man.jointWorld(a.at).add(new THREE.Vector3(...(a.offset ?? [0, 0, 0])))
      const m = arrowMesh(a.len ?? 26)
      m.position.copy(at)
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...a.dir).normalize())
      this.extras.add(m)
    }

    // camera framing: fit the focus box (body, or chosen segments) in view
    let focus: THREE.Box3
    if (f.focus?.length) {
      focus = new THREE.Box3()
      for (const sg of f.focus) focus.union(man.segBox(sg))
      focus.expandByScalar(8)
    } else {
      focus = b.clone()
      for (const e of this.extras.children) {
        const eb = new THREE.Box3().setFromObject(e)
        if (eb.intersectsBox(b.clone().expandByScalar(25))) focus.union(eb.intersect(b.clone().expandByScalar(45)))
      }
    }
    const fc = focus.getCenter(new THREE.Vector3())
    const view = f.view ?? 'left'
    const elev = (view === 'left-low' ? 4 : f.elevation ?? (view === 'top34' ? 50 : 14)) * D2R
    const az = {
      left: 90, right: -90, front: 0, back: 180, front34: 40, front34r: -40, back34: 150, top34: 35, 'left-low': 90,
    }[view] * D2R
    const dir = new THREE.Vector3(Math.cos(elev) * Math.sin(az), Math.sin(elev), Math.cos(elev) * Math.cos(az))
    this.camera.position.copy(fc).add(dir)
    this.camera.lookAt(fc)
    this.camera.updateMatrixWorld()
    const inv = this.camera.matrixWorldInverse
    const tanV = Math.tan((this.camera.fov * D2R) / 2) * 0.84
    const tanH = tanV * this.camera.aspect
    const c0 = fc.clone().applyMatrix4(inv)
    let dist = 0
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Vector3(i & 1 ? focus.max.x : focus.min.x, i & 2 ? focus.max.y : focus.min.y, i & 4 ? focus.max.z : focus.min.z).applyMatrix4(inv).sub(c0)
      // camera looks down -z; a corner at +z is nearer the camera
      dist = Math.max(dist, p.z + Math.abs(p.y) / tanV, p.z + Math.abs(p.x) / tanH)
    }
    dist = Math.max(dist / (f.zoom ?? 1), 60)
    this.camera.position.copy(fc).add(dir.multiplyScalar(dist))
    this.camera.lookAt(fc)
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
    return this.renderer.domElement.toDataURL('image/png')
  }
}
