import * as THREE from 'three'

/**
 * The little café: a counter, an espresso machine, a teapot and a barista (me) with a milk jug.
 * Same rules as the room: flat-shaded boxes, no shadows, no post-processing.
 *
 * It moves a little on its own (steam, a nod, the hovering jug, a pulsing ring around the cup), only while it is on screen
 * and the tab is visible, at about 30 frames per second. Click the cup, the machine or me (or the button next to it) and a
 * latte gets poured with real latte art on top. The teapot puffs and rattles when clicked, the tip jar is the "coffee chat" link,
 * and clicking me makes me say something. With reduced motion there is no idle movement and the latte just appears.
 */

export type Spot = 'cup' | 'machine' | 'barista' | 'teapot' | 'jar'

export interface Pins {
  /** CSS pixels inside the canvas: under the cup (the "make a latte" button), under the tip jar, above the barista's head */
  cup: { x: number; y: number }
  jar: { x: number; y: number }
  head: { x: number; y: number }
  w: number
  h: number
}

export interface CafeHandlers {
  onBrew(kind: number, phase: 'start' | 'done'): void
  /** a click on something that is not the latte: the barista, the teapot or the tip jar */
  onSpot(spot: 'barista' | 'teapot' | 'jar'): void
  onHover(on: boolean): void
  onLayout(pins: Pins): void
}

export interface Cafe {
  brew(): void
  dispose(): void
}

type Theme = 'dark' | 'light'

const COLORS: Record<Theme, Record<string, string>> = {
  dark: {
    floor: '#5d4c3c',
    wallL: '#2f5558',
    wallR: '#254749',
    counter: '#d9915a',
    counterTop: '#f0c48a',
    counterTrim: '#9a5e34',
    machine: '#ff7a63',
    dark: '#0c1b1e',
    steel: '#c9cfe6',
    cream: '#f4efe3',
    cup: '#fff6e5',
    saucer: '#e9e0c9',
    skin: '#ffd0a4',
    hair: '#8b5e3c',
    shirt: '#23232e',
    apron: '#1b8f6a',
    pants: '#2e4a5c',
    teapot: '#8aa7ff',
    teapotLid: '#ffd36b',
    board: '#102426',
    boardFrame: '#d9915a',
    lamp: '#ffd36b',
    smock: '#7a5d49',
    jar: '#a8c8ff',
    coin: '#ffd36b',
  },
  light: {
    floor: '#d9a566',
    wallL: '#f6dfb1',
    wallR: '#fbeccb',
    counter: '#c47f48',
    counterTop: '#e8b27a',
    counterTrim: '#8e5630',
    machine: '#e8432a',
    dark: '#1b1e3a',
    steel: '#b9bfd6',
    cream: '#fffaf0',
    cup: '#fffaf0',
    saucer: '#efe6d2',
    skin: '#f6d6bb',
    hair: '#8b5e3c',
    shirt: '#1f2029',
    apron: '#1f9a65',
    pants: '#3b49b8',
    teapot: '#5b7fe0',
    teapotLid: '#ffc93c',
    board: '#3a3f6b',
    boardFrame: '#a8693a',
    lamp: '#ffc93c',
    smock: '#6b4f3c',
    jar: '#b6d3f2',
    coin: '#f2b628',
  },
}

const LIGHTS: Record<Theme, { amb: [string, number]; sun: [string, number] }> = {
  dark: { amb: ['#a9b2f2', 1.4], sun: ['#cfd6ff', 1.15] },
  light: { amb: ['#fff4e0', 1.25], sun: ['#fff0d0', 1.7] },
}

const themeOf = (): Theme => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function createCafe(canvas: HTMLCanvasElement, handlers: CafeHandlers): Cafe {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  camera.position.set(20, 20, 20)
  camera.lookAt(0, 1.6, 0)
  camera.updateMatrixWorld()
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert()

  const ambient = new THREE.AmbientLight('#ffffff', 1)
  const sun = new THREE.DirectionalLight('#ffffff', 1)
  sun.position.set(4, 9, 6)
  scene.add(ambient, sun)

  /* ---------- helpers ---------- */
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 20)
  const coneGeo = new THREE.ConeGeometry(0.5, 1, 16)
  const sphGeo = new THREE.SphereGeometry(0.5, 18, 14)
  const planeGeo = new THREE.PlaneGeometry(1, 1)
  const discGeo = new THREE.CircleGeometry(0.5, 32)

  let theme: Theme = themeOf()
  const mats = new Map<string, THREE.MeshLambertMaterial>()
  // every hotspot gets its own copy of each material, so lighting one object never lights another
  const mat = (role: string, spot?: Spot) => {
    const key = `${role}@${spot ?? ''}`
    let m = mats.get(key)
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: COLORS[theme][role] ?? '#ff00ff' })
      m.userData.role = role
      if (role === 'jar') {
        m.transparent = true
        m.opacity = 0.5
        m.depthWrite = false
      }
      mats.set(key, m)
    }
    return m
  }

  const hotspots = new Map<Spot, { materials: Set<THREE.MeshLambertMaterial> }>()
  const pickables: THREE.Object3D[] = []
  const register = (spot: Spot | undefined, obj: THREE.Object3D) => {
    if (!spot) return
    let h = hotspots.get(spot)
    if (!h) hotspots.set(spot, (h = { materials: new Set() }))
    const visit = (o: THREE.Object3D) => {
      if ((o as THREE.Mesh).isMesh) {
        o.userData.spot = spot
        pickables.push(o)
        const m = (o as THREE.Mesh).material
        if (m instanceof THREE.MeshLambertMaterial) h!.materials.add(m)
      }
      o.children.forEach(visit)
    }
    visit(obj)
  }

  const add = (geo: THREE.BufferGeometry, role: string, sx: number, sy: number, sz: number, x: number, y: number, z: number, parent: THREE.Object3D, spot?: Spot) => {
    const m = new THREE.Mesh(geo, mat(role, spot))
    m.scale.set(sx, sy, sz)
    m.position.set(x, y, z)
    parent.add(m)
    register(spot, m)
    return m
  }
  const box = (role: string, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, spot?: Spot) =>
    add(boxGeo, role, w, h, d, x, y, z, parent, spot)
  const cyl = (role: string, r: number, h: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, spot?: Spot) =>
    add(cylGeo, role, r * 2, h, r * 2, x, y, z, parent, spot)
  const sph = (role: string, r: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, spot?: Spot) =>
    add(sphGeo, role, r * 2, r * 2, r * 2, x, y, z, parent, spot)

  const canvasTex = (w: number, h: number) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return { c, g: c.getContext('2d')!, t }
  }

  /* ---------- shell ---------- */
  const TOP = 0.92 // counter top
  box('floor', 6.4, 0.3, 4.6, 0, -0.15, 0)
  box('wallR', 6.4, 4.0, 0.25, 0, 2.0, -2.3)
  box('wallL', 0.25, 4.0, 4.6, -3.2, 2.0, 0)

  /* ---------- counter ---------- */
  box('counter', 5.4, 0.84, 1.1, 0.2, 0.42, 0.55)
  box('counterTrim', 5.5, 0.08, 1.2, 0.2, 0.88, 0.55)
  box('counterTrim', 5.4, 0.1, 0.02, 0.2, 0.12, 1.11)
  for (const x of [-2.2, -0.9, 0.5, 1.9]) box('counterTrim', 0.08, 0.6, 0.02, x, 0.46, 1.11)

  /* ---------- chalkboard on the back wall ---------- */
  box('boardFrame', 2.8, 1.78, 0.08, -0.2, 2.75, -2.15)
  const boardT = canvasTex(512, 336)
  const board = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: boardT.t }))
  board.scale.set(2.6, 1.58, 1)
  board.position.set(-0.2, 2.75, -2.105)
  scene.add(board)
  const drawBoard = () => {
    const { g } = boardT
    g.fillStyle = COLORS[theme].board
    g.fillRect(0, 0, 512, 336)
    const px = (n: number, w = 700) => `${w} ${n}px 'Pixelify Sans Variable', ui-monospace, monospace`
    g.textAlign = 'center'
    g.fillStyle = '#ffd36b'
    g.font = px(30)
    g.fillText('OPEN TO', 256, 52)
    g.fillStyle = '#f4efe3'
    g.font = px(70)
    g.fillText('FRONTEND', 256, 128)
    g.fillText('FULLSTACK', 256, 198)
    g.fillStyle = '#ffd36b'
    g.font = px(42)
    g.fillText('+ INTO LLMS', 256, 256)
    g.fillStyle = '#f4efe3'
    g.font = px(24, 600)
    g.fillText('Munich · remote is fine', 256, 306)
    boardT.t.needsUpdate = true
  }

  /* ---------- a shelf with cups and a plant, right of the board ---------- */
  box('boardFrame', 1.5, 0.08, 0.4, 2.1, 2.05, -2.0)
  for (const x of [1.6, 1.95]) {
    cyl('cup', 0.1, 0.16, x, 2.17, -2.0)
    box('cup', 0.05, 0.03, 0.03, x + 0.12, 2.18, -2.0)
  }
  cyl('apron', 0.1, 0.14, 2.45, 2.16, -2.0)
  sph('apron', 0.15, 2.45, 2.36, -2.0)
  sph('apron', 0.1, 2.38, 2.5, -1.98)

  /* ---------- espresso machine (a click target) ---------- */
  const machine = new THREE.Group()
  machine.position.set(-1.35, TOP, 0.45)
  machine.rotation.y = 0.12
  scene.add(machine)
  const M = 'machine' as const
  box('dark', 0.95, 0.05, 0.62, 0, 0.03, 0.02, machine, M)
  box('machine', 0.9, 0.78, 0.55, 0, 0.44, -0.05, machine, M)
  box('dark', 0.94, 0.07, 0.59, 0, 0.86, -0.05, machine, M)
  box('cream', 0.56, 0.38, 0.22, 0, 1.08, -0.2, machine, M)
  box('cream', 0.15, 0.15, 0.03, 0, 0.62, 0.235, machine, M)
  box('steel', 0.08, 0.08, 0.03, -0.3, 0.52, 0.235, machine, M)
  box('lamp', 0.08, 0.08, 0.03, 0.3, 0.52, 0.235, machine, M)
  cyl('dark', 0.12, 0.12, 0, 0.4, 0.27, machine, M)
  cyl('steel', 0.09, 0.05, 0, 0.32, 0.27, machine, M)
  box('dark', 0.06, 0.05, 0.3, 0, 0.3, 0.44, machine, M)
  cyl('cup', 0.08, 0.13, 0, 0.12, 0.27, machine, M)
  box('steel', 0.035, 0.34, 0.035, 0.47, 0.5, 0.12, machine, M)
  box('dark', 0.045, 0.07, 0.045, 0.47, 0.28, 0.12, machine, M)

  /* ---------- teapot (the other love) ---------- */
  const pot = new THREE.Group()
  pot.position.set(2.45, TOP, 0.55)
  pot.rotation.y = -0.5
  scene.add(pot)
  const T = 'teapot' as const
  sph('teapot', 0.3, 0, 0.3, 0, pot, T)
  cyl('teapot', 0.18, 0.06, 0, 0.58, 0, pot, T)
  const lid = sph('teapotLid', 0.06, 0, 0.66, 0, pot, T)
  const spout = box('teapot', 0.1, 0.34, 0.1, 0.36, 0.38, 0, pot, T)
  spout.rotation.z = -0.7
  box('teapot', 0.07, 0.3, 0.1, -0.34, 0.34, 0, pot, T).rotation.z = 0.25
  box('teapot', 0.18, 0.06, 0.1, -0.28, 0.5, 0, pot, T)
  cyl('saucer', 0.34, 0.03, 0, 0.015, 0, pot, T)

  /* ---------- the tip jar: the way to a coffee chat (a click target) ---------- */
  const jarG = new THREE.Group()
  jarG.position.set(-2.15, TOP, 0.62)
  jarG.scale.setScalar(1.25)
  scene.add(jarG)
  const J = 'jar' as const
  for (let i = 0; i < 5; i++) cyl('coin', 0.15, 0.05, i % 2 ? 0.01 : -0.01, 0.05 + i * 0.062, 0, jarG, J)
  cyl('jar', 0.21, 0.5, 0, 0.25, 0, jarG, J)
  cyl('dark', 0.22, 0.05, 0, 0.53, 0, jarG, J)
  box('dark', 0.16, 0.03, 0.04, 0, 0.565, 0, jarG, J)
  box('cream', 0.26, 0.17, 0.02, 0, 0.22, 0.215, jarG, J)
  box('machine', 0.08, 0.08, 0.02, 0, 0.22, 0.228, jarG, J)

  /* ---------- the barista ---------- */
  const BX = 0.75
  const BZ = -0.4
  const barista = new THREE.Group()
  barista.position.set(BX, 0, BZ)
  scene.add(barista)
  const B = 'barista' as const
  box('pants', 0.56, 1.1, 0.34, 0, 0.55, 0, barista, B)
  const torso = new THREE.Group()
  torso.position.set(0, 1.5, 0)
  barista.add(torso)
  box('shirt', 0.74, 0.84, 0.44, 0, 0, 0, torso, B)
  // a plain black T-shirt (no print) and a half apron in a muted brown around the waist
  box('smock', 0.6, 0.5, 0.05, 0, -0.17, 0.245, torso, B)
  const head = new THREE.Group()
  head.position.set(0, 0.7, 0)
  torso.add(head)
  box('skin', 0.5, 0.5, 0.5, 0, 0, 0, head, B)
  box('hair', 0.54, 0.16, 0.54, 0, 0.3, 0, head, B)
  box('hair', 0.54, 0.4, 0.12, 0, 0.08, -0.22, head, B)
  box('hair', 0.07, 0.34, 0.5, -0.28, 0.12, 0, head, B)
  box('hair', 0.07, 0.34, 0.5, 0.28, 0.12, 0, head, B)
  box('hair', 0.5, 0.08, 0.04, 0, 0.26, 0.26, head, B)
  const faceT = canvasTex(160, 160)
  const face = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: faceT.t, transparent: true }))
  face.scale.set(0.5, 0.5, 1)
  face.position.set(0, -0.02, 0.2515)
  head.add(face)
  face.userData.spot = B
  pickables.push(face)
  const drawFace = () => {
    const { g } = faceT
    g.clearRect(0, 0, 160, 160)
    g.strokeStyle = '#1a1a2e'
    g.fillStyle = '#1a1a2e'
    g.lineWidth = 7
    for (const x of [48, 112]) {
      g.beginPath()
      g.arc(x, 74, 24, 0, Math.PI * 2)
      g.stroke()
      g.beginPath()
      g.arc(x, 76, 6, 0, Math.PI * 2)
      g.fill()
    }
    g.beginPath()
    g.moveTo(72, 72)
    g.lineTo(88, 72)
    g.stroke()
    g.lineWidth = 6
    g.lineCap = 'round'
    g.beginPath()
    g.arc(80, 108, 20, 0.25 * Math.PI, 0.75 * Math.PI)
    g.stroke()
    faceT.t.needsUpdate = true
  }

  // arms: pivots at the shoulders, each swings forward around x
  const L = 1.0
  const armR = new THREE.Group() // the pouring arm, on the side the camera sees
  armR.position.set(0.48, 0.3, 0)
  torso.add(armR)
  box('shirt', 0.2, L, 0.2, 0, -L / 2, 0, armR, B)
  box('skin', 0.17, 0.17, 0.17, 0, -L - 0.04, 0, armR, B)
  const armL = new THREE.Group()
  armL.position.set(-0.48, 0.3, 0)
  torso.add(armL)
  box('shirt', 0.2, L, 0.2, 0, -L / 2, 0, armL, B)
  box('skin', 0.17, 0.17, 0.17, 0, -L - 0.04, 0, armL, B)

  // the milk jug, held in the pouring hand; tilts around the hand
  const jug = new THREE.Group()
  jug.position.set(0.0, -L - 0.05, 0.12)
  armR.add(jug)
  cyl('steel', 0.14, 0.34, 0, 0.12, 0, jug, B)
  cyl('steel', 0.17, 0.05, 0, 0.3, 0, jug, B)
  const spoutObj = box('steel', 0.1, 0.05, 0.16, 0, 0.31, 0.19, jug, B)
  box('dark', 0.05, 0.22, 0.05, -0.19, 0.14, 0, jug, B)

  /* ---------- the latte (a click target) ---------- */
  const cupG = new THREE.Group()
  scene.add(cupG)
  const CU = 'cup' as const
  cyl('saucer', 0.36, 0.04, 0, TOP + 0.02, 0, cupG, CU)
  cyl('cup', 0.25, 0.24, 0, TOP + 0.16, 0, cupG, CU)
  box('cup', 0.14, 0.05, 0.05, 0.3, TOP + 0.17, 0, cupG, CU)
  const artT = canvasTex(256, 256)
  const art = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({ map: artT.t }))
  art.scale.set(0.46, 0.46, 1)
  art.rotation.x = -Math.PI / 2
  art.position.set(0, TOP + 0.285, 0)
  cupG.add(art)
  art.userData.spot = CU
  pickables.push(art)
  // a ring on the counter that pulses to say "click me"
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false })
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.46, 36), ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.position.set(0, TOP + 0.03, 0)
  cupG.add(ring)

  // the stream of milk
  const stream = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: '#fff6e5' }))
  stream.visible = false
  scene.add(stream)

  /* ---------- latte art ---------- */
  const drawArt = (kind: number, p: number) => {
    const { g, t } = artT
    const R = 128
    g.clearRect(0, 0, 256, 256)
    const grad = g.createRadialGradient(R, R, 20, R, R, R)
    grad.addColorStop(0, '#c4824a')
    grad.addColorStop(0.75, '#a86a38')
    grad.addColorStop(1, '#7a4a28')
    g.fillStyle = grad
    g.beginPath()
    g.arc(R, R, R, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#fff3e0'
    const heart = (cx: number, cy: number, s: number) => {
      g.beginPath()
      g.moveTo(cx, cy + 0.9 * s)
      g.bezierCurveTo(cx - 1.25 * s, cy + 0.1 * s, cx - 1.0 * s, cy - 0.95 * s, cx, cy - 0.45 * s)
      g.bezierCurveTo(cx + 1.0 * s, cy - 0.95 * s, cx + 1.25 * s, cy + 0.1 * s, cx, cy + 0.9 * s)
      g.fill()
    }
    if (kind === 0) {
      heart(R, R + 6, 72 * ease(clamp01(p)))
    } else if (kind === 1) {
      // rosetta: nested leaves along a stem
      const n = Math.max(0, Math.ceil(p * 7))
      for (let i = 0; i < n; i++) {
        const y = 196 - i * 20
        const w = 76 - i * 7
        g.beginPath()
        g.ellipse(R, y, w, 12, 0, 0, Math.PI * 2)
        g.fill()
      }
      g.strokeStyle = '#a86a38'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(R, 210)
      g.lineTo(R, 60 + (1 - p) * 90)
      g.stroke()
    } else {
      // tulip: stacked hearts that shrink
      const n = Math.max(0, Math.ceil(p * 4))
      for (let i = 0; i < n; i++) heart(R, 170 - i * 28, 56 - i * 9)
    }
    t.needsUpdate = true
  }

  /* ---------- steam ---------- */
  type Wisp = { m: THREE.Mesh; phase: number; src: THREE.Vector3; kind: 'pot' | 'machine' | 'cup' }
  const wispMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })
  const wisps: Wisp[] = []
  const srcs: Record<Wisp['kind'], THREE.Vector3> = {
    pot: new THREE.Vector3(),
    machine: new THREE.Vector3(),
    cup: new THREE.Vector3(),
  }
  const addWisps = (kind: Wisp['kind'], n: number) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(sphGeo, wispMat.clone())
      m.visible = false
      scene.add(m)
      wisps.push({ m, phase: i / n, src: srcs[kind], kind })
    }
  }
  addWisps('pot', 4)
  addWisps('machine', 4)
  addWisps('cup', 3)

  /* ---------- place the cup under the spout, whatever the geometry ---------- */
  const IDLE_A = 0.9
  const POUR_A = 1.1
  armR.rotation.x = -POUR_A
  jug.rotation.x = 0.7
  scene.updateMatrixWorld(true)
  const sp = new THREE.Vector3()
  spoutObj.getWorldPosition(sp)
  cupG.position.set(sp.x, 0, sp.z + 0.02)
  armR.rotation.x = -IDLE_A
  jug.rotation.x = 0
  scene.updateMatrixWorld(true)
  const cupPos = cupG.position.clone()
  const tmp = new THREE.Vector3()
  const potTip = new THREE.Vector3(0.52, 0.55, 0)
  const wandTip = new THREE.Vector3(0.47, 0.25, 0.12)
  pot.localToWorld(srcs.pot.copy(potTip))
  machine.localToWorld(srcs.machine.copy(wandTip))
  srcs.cup.set(cupPos.x, TOP + 0.35, cupPos.z)

  /* ---------- theme ---------- */
  const applyTheme = () => {
    theme = themeOf()
    for (const m of mats.values()) m.color.set(COLORS[theme][m.userData.role as string] ?? '#ff00ff')
    const L2 = LIGHTS[theme]
    ambient.color.set(L2.amb[0])
    ambient.intensity = L2.amb[1]
    sun.color.set(L2.sun[0])
    sun.intensity = L2.sun[1]
    ringMat.color.set(theme === 'dark' ? '#ffd36b' : '#e8432a')
    drawBoard()
    drawFace()
    request()
  }
  const mo = new MutationObserver(applyTheme)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  /* ---------- state and animation ---------- */
  let kindCount = 0
  let lastKind = 0
  let brewing: { t0: number; kind: number } | null = null
  let done = 0 // time of the last finished pour, for the steam over the cup
  let hoveredSpot: Spot | null = null
  let artP = 1
  let teaT0 = 0 // when the teapot was last clicked
  drawArt(0, 1)

  const D_RAISE = 500
  const D_POUR = 2300
  const D_LIFT = 600
  const TOTAL = D_RAISE + D_POUR + D_LIFT

  const setWisp = (w: Wisp, now: number, strength: number) => {
    const u = (((now / 2600 + w.phase) % 1) + 1) % 1
    const wm = w.m.material as THREE.MeshBasicMaterial
    if (strength <= 0.01) {
      w.m.visible = false
      return
    }
    w.m.visible = true
    const s = 0.07 + u * 0.16
    w.m.scale.set(s, s, s)
    w.m.position.set(w.src.x + Math.sin(u * 7 + w.phase * 9) * 0.06, w.src.y + u * 0.95, w.src.z + Math.cos(u * 5 + w.phase * 7) * 0.04)
    wm.opacity = Math.sin(u * Math.PI) * 0.5 * strength
  }

  const update = (now: number) => {
    const calm = reduced()
    const t = now / 1000
    let armA = IDLE_A
    let tilt = 0
    let pourOn = false
    let machineSteam = 0.25
    let cupSteam = done && now - done < 6000 ? 0.4 : 0
    let tea = 0
    if (teaT0 && !calm) {
      const e = now - teaT0
      if (e < 3400) tea = Math.min(1, e / 250) * (1 - ease(clamp01((e - 2200) / 1200)))
      else teaT0 = 0
    }
    lid.position.y = 0.66 + (tea > 0 ? Math.abs(Math.sin((now - teaT0) / 55)) * 0.06 * tea : 0)
    lid.rotation.z = tea > 0 ? Math.sin((now - teaT0) / 40) * 0.5 * tea : 0

    if (!calm) {
      armA += Math.sin(t * 1.7) * 0.025
      head.rotation.z = Math.sin(t * 0.9) * 0.04
      head.rotation.x = Math.sin(t * 1.3) * 0.02
      torso.scale.y = 1 + Math.sin(t * 1.5) * 0.008
      armL.rotation.x = -0.12 + Math.sin(t * 1.1) * 0.03
      jug.rotation.x = Math.sin(t * 1.7 + 1) * 0.04
      cupG.position.y = 0
    }

    if (brewing) {
      const e = now - brewing.t0
      if (e < D_RAISE) {
        const k = ease(e / D_RAISE)
        armA = IDLE_A + (POUR_A - IDLE_A) * k
        tilt = 0.1 * k
        machineSteam = 0.25 + 0.75 * k
        artP = 0
      } else if (e < D_RAISE + D_POUR) {
        const k = (e - D_RAISE) / D_POUR
        armA = POUR_A
        tilt = 0.1 + 0.6 * ease(clamp01(k * 4)) - 0.05 * Math.sin(k * 14)
        pourOn = true
        machineSteam = 0.8
        artP = clamp01((k - 0.15) / 0.8)
      } else if (e < TOTAL) {
        const k = ease((e - D_RAISE - D_POUR) / D_LIFT)
        armA = POUR_A + (IDLE_A - POUR_A) * k
        tilt = 0.7 * (1 - k)
        machineSteam = 0.8 * (1 - k) + 0.25 * k
        artP = 1
        cupG.position.y = Math.abs(Math.sin(k * Math.PI)) * 0.12
      } else {
        brewing = null
        done = now
        artP = 1
        handlers.onBrew(lastKind, 'done')
      }
      drawArt(lastKind, artP)
      if (pourOn || (brewing && now - brewing.t0 < D_RAISE + D_POUR + 120)) cupSteam = Math.max(cupSteam, 0.3)
    }

    armR.rotation.x = -armA
    jug.rotation.x = brewing ? tilt : jug.rotation.x

    // the stream follows the spout
    if (pourOn) {
      spoutObj.getWorldPosition(tmp)
      const top = tmp.y
      const bottom = TOP + 0.28 + artP * 0.01
      stream.visible = true
      stream.scale.set(0.05, Math.max(0.01, top - bottom), 0.05)
      stream.position.set(tmp.x, (top + bottom) / 2, tmp.z)
    } else {
      stream.visible = false
    }

    // the hint ring (not while pouring)
    if (!calm && !brewing) {
      const u = (t % 1.8) / 1.8
      const s = 1 + u * 0.55
      ring.scale.set(s, s, s)
      ringMat.opacity = (1 - u) * 0.75
    } else {
      ringMat.opacity = 0
    }

    // steam
    for (const w of wisps) {
      const strength = w.kind === 'pot' ? (calm ? 0 : 0.55 + 0.45 * tea) : w.kind === 'machine' ? (calm ? 0 : machineSteam) : calm ? 0 : cupSteam
      setWisp(w, now, strength)
    }
  }

  /* ---------- camera framing ---------- */
  const corners: [number, number, number][] = [
    [-3.3, 0, -2.4], [3.3, 0, -2.4], [3.3, 0, 2.4], [-3.3, 0, 2.4],
    [-3.3, 4.0, -2.4], [3.3, 4.0, -2.4], [-3.3, 4.0, 2.4],
  ]
  let aspect = 1
  let cssW = 1
  let cssH = 1
  const base = { cx: 0, cy: 0, hh: 5 }
  const v = new THREE.Vector3()
  const toCam = (x: number, y: number, z: number) => v.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    cssW = Math.max(1, r.width)
    cssH = Math.max(1, r.height)
    renderer.setSize(cssW, cssH, false)
    aspect = cssW / cssH
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const [x, y, z] of corners) {
      toCam(x, y, z)
      minX = Math.min(minX, v.x)
      maxX = Math.max(maxX, v.x)
      minY = Math.min(minY, v.y)
      maxY = Math.max(maxY, v.y)
    }
    base.cx = (minX + maxX) / 2
    base.cy = (minY + maxY) / 2
    base.hh = Math.max(((maxY - minY) / 2) * 1.06, (((maxX - minX) / 2) * 1.06) / aspect)
    const hw = base.hh * aspect
    camera.left = base.cx - hw
    camera.right = base.cx + hw
    camera.top = base.cy + base.hh
    camera.bottom = base.cy - base.hh
    camera.updateProjectionMatrix()
    // buttons and the speech bubble sit on top of the scene; tell the page where
    const pin = (x: number, y: number, z: number) => {
      toCam(x, y, z)
      return { x: ((v.x - (base.cx - hw)) / (2 * hw)) * cssW, y: (1 - (v.y - (base.cy - base.hh)) / (2 * base.hh)) * cssH }
    }
    handlers.onLayout({
      cup: pin(cupPos.x + 0.35, 0.3, cupPos.z + 1.0),
      jar: pin(jarG.position.x + 0.1, 0.3, jarG.position.z + 1.0),
      head: pin(BX, 2.62, BZ),
      w: cssW,
      h: cssH,
    })
    request()
  }

  /* ---------- render loop (only while visible) ---------- */
  let raf = 0
  let last = 0
  let onScreen = false
  let tabOn = !document.hidden
  let disposed = false
  const wantsLoop = () => onScreen && tabOn && (!reduced() || !!brewing)

  function frame(now: number) {
    raf = 0
    if (disposed) return
    // about 30 frames per second while nothing is being poured
    if (brewing || now - last >= 30) {
      last = now
      update(now)
      renderer.render(scene, camera)
    }
    if (wantsLoop()) raf = requestAnimationFrame(frame)
  }
  function request() {
    if (raf || disposed || !onScreen) return
    raf = requestAnimationFrame(frame)
  }

  const io = new IntersectionObserver((e) => {
    onScreen = e[0]?.isIntersecting ?? true
    if (onScreen) request()
    else if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  })
  io.observe(canvas)
  const onVis = () => {
    tabOn = !document.hidden
    if (tabOn) request()
    else if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
  document.addEventListener('visibilitychange', onVis)

  /* ---------- picking and brewing ---------- */
  const raycaster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const pick = (cx: number, cy: number): Spot | null => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects(pickables, false)[0]
    return hit ? (hit.object.userData.spot as Spot) : null
  }
  const setGlow = (s: Spot | null, on: boolean) => {
    if (!s) return
    const h = hotspots.get(s)
    if (!h) return
    for (const m of h.materials) m.emissive.set(on ? (theme === 'dark' ? '#4a4a66' : '#5a4a20') : '#000000')
  }
  const hover = (s: Spot | null) => {
    if (s === hoveredSpot) return
    setGlow(hoveredSpot, false)
    hoveredSpot = s
    setGlow(s, true)
    canvas.style.cursor = s ? 'pointer' : 'default'
    handlers.onHover(!!s)
    request()
  }

  let moveRaf = 0
  let lastMove: PointerEvent | null = null
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    lastMove = e
    if (moveRaf) return
    moveRaf = requestAnimationFrame(() => {
      moveRaf = 0
      if (lastMove) hover(pick(lastMove.clientX, lastMove.clientY))
    })
  }
  const onLeave = () => hover(null)

  const brew = () => {
    if (brewing) return
    lastKind = kindCount++ % 3
    handlers.onBrew(lastKind, 'start')
    if (reduced()) {
      artP = 1
      drawArt(lastKind, 1)
      handlers.onBrew(lastKind, 'done')
      request()
      return
    }
    brewing = { t0: performance.now(), kind: lastKind }
    artP = 0
    drawArt(lastKind, 0)
    request()
  }
  const onClick = (e: MouseEvent) => {
    const s = pick(e.clientX, e.clientY)
    if (!s) return
    if (s === 'cup' || s === 'machine') brew()
    else if (s === 'teapot') {
      if (!reduced()) teaT0 = performance.now()
      handlers.onSpot('teapot')
      request()
    } else handlers.onSpot(s)
  }

  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('click', onClick)

  // the pixel font is used on the board; redraw once it is ready
  document.fonts
    ?.load("700 76px 'Pixelify Sans Variable'")
    .then(() => {
      drawBoard()
      request()
    })
    .catch(() => {})

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  applyTheme()
  resize()

  return {
    brew,
    dispose() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (moveRaf) cancelAnimationFrame(moveRaf)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
      for (const m of mats.values()) m.dispose()
      for (const g of [boxGeo, cylGeo, coneGeo, sphGeo, planeGeo, discGeo, ring.geometry]) g.dispose()
      for (const t of [boardT.t, faceT.t, artT.t]) t.dispose()
      for (const w of wisps) (w.m.material as THREE.Material).dispose()
      wispMat.dispose()
      ringMat.dispose()
      ;(stream.material as THREE.Material).dispose()
      ;(art.material as THREE.Material).dispose()
      ;(board.material as THREE.Material).dispose()
      ;(face.material as THREE.Material).dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
