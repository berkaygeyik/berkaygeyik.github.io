import * as THREE from 'three'

/**
 * The little room. A few dozen flat-shaded boxes, no shadows, no post-processing.
 *
 * Performance: the scene is drawn once and then only when something changes (hover, click, the cat hop,
 * the day/night switch, the camera moving into the monitor). The render loop stops by itself the moment
 * nothing is animating or the canvas is off-screen.
 */

export type RoomAction =
  | 'monitor'
  | 'frame'
  | 'diploma'
  | 'shelf'
  | 'envelope'
  | 'neon'
  | 'lamp'
  | 'cat'
  | 'keyboard'
  | 'arcade'
  | 'robot'
  | 'tea'
  | 'carotid'

export interface Pin {
  id: RoomAction
  /** CSS pixels inside the canvas */
  x: number
  y: number
  /** pinned labels are always visible; the others are only used to place the speech bubbles of the cat and the robot */
  show: boolean
}

export interface RoomHandlers {
  onAction(a: RoomAction): void
  onHover(a: RoomAction | null, x: number, y: number): void
  onLayout(pins: Pin[]): void
}

export interface Room {
  zoom(dir: 'in' | 'out', onProgress?: (t: number) => void): Promise<void>
  dispose(): void
}

type Theme = 'dark' | 'light'

/* ---------- palettes ---------- */

const COLORS: Record<Theme, Record<string, string>> = {
  dark: {
    floor: '#5d4c3c',
    wallL: '#3a3632',
    wallR: '#2f2c29',
    rug: '#c2552b',
    desk: '#d9915a',
    deskLeg: '#9a5e34',
    monitor: '#121110',
    keyboard: '#e6e0cf',
    mug: '#ff7a63',
    envelope: '#fff6e5',
    stamp: '#ff7a63',
    lampBase: '#ffd36b',
    lampShade: '#ffd36b',
    chairSeat: '#ff7a63',
    chairBack: '#e0604b',
    chairBase: '#a8a39b',
    plantPot: '#ff7a63',
    plantLeaf: '#34d399',
    plantLeaf2: '#10b981',
    frame: '#ffd36b',
    diplomaFrame: '#8aa7ff',
    trim: '#e9e0c9',
    shelf: '#8a5a38',
    bookA: '#ffd36b',
    bookB: '#6ee7b7',
    bookC: '#8aa7ff',
    bookD: '#f4efe3',
    thesis: '#ff7a63',
    catBody: '#f4efe3',
    catDark: '#1a1816',
    neonBack: '#121110',
    arcade: '#4b5ad6',
    arcadeTop: '#ff7a63',
    arcadeDeck: '#ffd36b',
    arcadeDark: '#121110',
    btnA: '#ff7a63',
    btnB: '#6ee7b7',
    robot: '#8aa7ff',
    tea: '#1c0e08',
    steel: '#c9cfe6',
    kettle: '#8aa7ff',
  },
  light: {
    floor: '#d9a566',
    wallL: '#f6dfb1',
    wallR: '#fbeccb',
    rug: '#ff9d86',
    desk: '#c47f48',
    deskLeg: '#8e5630',
    monitor: '#2b2f55',
    keyboard: '#fffaf0',
    mug: '#e8432a',
    envelope: '#fffaf0',
    stamp: '#e8432a',
    lampBase: '#ffc93c',
    lampShade: '#ffc93c',
    chairSeat: '#e8432a',
    chairBack: '#c9361f',
    chairBase: '#6a6f9c',
    plantPot: '#e8432a',
    plantLeaf: '#2fb67c',
    plantLeaf2: '#1f9a65',
    frame: '#ffc93c',
    diplomaFrame: '#3b49b8',
    trim: '#fffaf0',
    shelf: '#a8693a',
    bookA: '#ffc93c',
    bookB: '#2fb67c',
    bookC: '#5b7fe0',
    bookD: '#fffaf0',
    thesis: '#e8432a',
    catBody: '#fffaf0',
    catDark: '#1a1a2e',
    neonBack: '#3a3f6b',
    arcade: '#4b63d9',
    arcadeTop: '#e8432a',
    arcadeDeck: '#ffc93c',
    arcadeDark: '#1b1e3a',
    btnA: '#e8432a',
    btnB: '#2fb67c',
    robot: '#5b7fe0',
    tea: '#1c0e08',
    steel: '#b9bfd6',
    kettle: '#5b7fe0',
  },
}

const LIGHTS: Record<Theme, { amb: [string, number]; sun: [string, number]; lamp: number; bulb: string }> = {
  dark: { amb: ['#8f98e8', 1.0], sun: ['#b9c3ff', 0.85], lamp: 22, bulb: '#fff1b0' },
  light: { amb: ['#fff4e0', 1.25], sun: ['#fff0d0', 1.75], lamp: 0, bulb: '#cbbf9c' },
}

const themeOf = (): Theme => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
const osColor = () => getComputedStyle(document.documentElement).getPropertyValue('--os-bg').trim() || '#8fd3c3'

export function createRoom(canvas: HTMLCanvasElement, handlers: RoomHandlers): Room {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  let raf = 0
  let visible = true
  let disposed = false
  const tasks = new Set<(now: number) => boolean>()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  camera.position.set(20, 20, 20)
  camera.lookAt(0, 2.2, 0)
  camera.updateMatrixWorld()
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert()

  const ambient = new THREE.AmbientLight('#ffffff', 1)
  const sun = new THREE.DirectionalLight('#ffffff', 1)
  sun.position.set(4, 9, 6)
  const lampLight = new THREE.PointLight('#ffd9a0', 20, 0, 2)
  lampLight.position.set(2.3, 2.3, -3.2)
  scene.add(ambient, sun, lampLight)

  /* ---------- helpers ---------- */
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 18)
  const coneGeo = new THREE.ConeGeometry(0.5, 1, 14)
  const planeGeo = new THREE.PlaneGeometry(1, 1)

  let theme: Theme = themeOf()
  const mats = new Map<string, THREE.MeshLambertMaterial>()
  // every hotspot gets its own copy of each material, so lighting one object never lights another
  const mat = (role: string, action?: RoomAction) => {
    const key = `${role}@${action ?? ''}`
    let m = mats.get(key)
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: COLORS[theme][role] ?? '#ff00ff' })
      m.userData.role = role
      mats.set(key, m)
    }
    return m
  }

  const hotspots = new Map<RoomAction, { meshes: THREE.Object3D[]; materials: Set<THREE.MeshLambertMaterial> }>()
  const pickables: THREE.Object3D[] = []
  const register = (action: RoomAction | undefined, obj: THREE.Object3D) => {
    if (!action) return
    let h = hotspots.get(action)
    if (!h) {
      h = { meshes: [], materials: new Set() }
      hotspots.set(action, h)
    }
    const visit = (o: THREE.Object3D) => {
      if ((o as THREE.Mesh).isMesh) {
        o.userData.action = action
        h!.meshes.push(o)
        pickables.push(o)
        const m = (o as THREE.Mesh).material
        if (m instanceof THREE.MeshLambertMaterial) h!.materials.add(m)
      }
      o.children.forEach(visit)
    }
    visit(obj)
  }

  const box = (
    role: string,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
    action?: RoomAction,
  ) => {
    const m = new THREE.Mesh(boxGeo, mat(role, action))
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    parent.add(m)
    register(action, m)
    return m
  }
  const cyl = (role: string, r: number, h: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, action?: RoomAction) => {
    const m = new THREE.Mesh(cylGeo, mat(role, action))
    m.scale.set(r * 2, h, r * 2)
    m.position.set(x, y, z)
    parent.add(m)
    register(action, m)
    return m
  }
  const cone = (role: string, r: number, h: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, action?: RoomAction) => {
    const m = new THREE.Mesh(coneGeo, mat(role, action))
    m.scale.set(r * 2, h, r * 2)
    m.position.set(x, y, z)
    parent.add(m)
    register(action, m)
    return m
  }

  /* ---------- shell ---------- */
  box('floor', 8.6, 0.3, 8.6, 0, -0.15, 0)
  box('wallL', 0.3, 5.3, 8.3, -4.15, 2.35, 0.15)
  box('wallR', 8.6, 5.3, 0.3, 0, 2.35, -4.15)
  box('rug', 3.6, 0.04, 2.8, 1.0, 0.02, -0.4)

  /* ---------- desk ---------- */
  box('desk', 3.4, 0.18, 1.5, 0.9, 1.45, -3.2)
  for (const x of [-0.65, 2.45]) for (const z of [-3.85, -2.55]) box('deskLeg', 0.16, 1.36, 0.16, x, 0.68, z)

  // monitor (hotspot)
  box('monitor', 0.5, 0.05, 0.35, 0.7, 1.57, -3.3, scene, 'monitor')
  box('monitor', 0.12, 0.5, 0.1, 0.7, 1.83, -3.4, scene, 'monitor')
  box('monitor', 1.7, 1.1, 0.1, 0.7, 2.6, -3.5, scene, 'monitor')
  const screenTex = new THREE.CanvasTexture(document.createElement('canvas'))
  screenTex.colorSpace = THREE.SRGBColorSpace
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex })
  const screen = new THREE.Mesh(planeGeo, screenMat)
  screen.scale.set(1.5, 0.92, 1)
  screen.position.set(0.7, 2.6, -3.449)
  scene.add(screen)
  register('monitor', screen)

  // keyboard + mouse (hotspot: terminal)
  box('keyboard', 1.1, 0.06, 0.38, 0.7, 1.57, -2.85, scene, 'keyboard')
  box('keyboard', 0.16, 0.05, 0.24, 1.5, 1.565, -2.85, scene, 'keyboard')

  // my mug: red with a pattern (two cream bands and a ring of dots), black tea inside, the teabag tag over the side
  cyl('mug', 0.17, 0.3, -0.3, 1.69, -3.0)
  cyl('trim', 0.174, 0.03, -0.3, 1.6, -3.0)
  cyl('trim', 0.174, 0.03, -0.3, 1.78, -3.0)
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2
    const dot = box('trim', 0.045, 0.045, 0.02, -0.3 + Math.sin(a) * 0.172, 1.69, -3.0 + Math.cos(a) * 0.172)
    dot.rotation.y = a
  }
  cyl('tea', 0.14, 0.02, -0.3, 1.83, -3.0)
  box('mug', 0.05, 0.18, 0.05, -0.3 + 0.21, 1.69, -3.0)
  box('mug', 0.1, 0.045, 0.05, -0.3 + 0.18, 1.77, -3.0)
  box('mug', 0.1, 0.045, 0.05, -0.3 + 0.18, 1.61, -3.0)
  box('trim', 0.02, 0.1, 0.07, -0.3 - 0.19, 1.76, -3.0)

  // the little robot (hotspot): an LLM sidekick that talks when you click it
  const robot = new THREE.Group()
  robot.position.set(-0.4, 1.54, -3.55)
  robot.rotation.y = 0.5
  scene.add(robot)
  for (const x of [-0.09, 0.09]) box('robot', 0.1, 0.07, 0.14, x, 0.035, 0, robot, 'robot')
  box('robot', 0.34, 0.3, 0.24, 0, 0.22, 0, robot, 'robot')
  box('btnB', 0.09, 0.09, 0.02, 0, 0.24, 0.125, robot, 'robot')
  box('robot', 0.42, 0.3, 0.3, 0, 0.5, 0, robot, 'robot')
  box('catDark', 0.3, 0.17, 0.02, 0, 0.51, 0.155, robot, 'robot')
  box('btnB', 0.06, 0.06, 0.02, -0.07, 0.52, 0.165, robot, 'robot')
  box('btnB', 0.06, 0.06, 0.02, 0.07, 0.52, 0.165, robot, 'robot')
  box('robot', 0.03, 0.12, 0.03, 0, 0.71, 0, robot, 'robot')
  cyl('btnA', 0.05, 0.06, 0, 0.8, 0, robot, 'robot')
  box('robot', 0.07, 0.2, 0.07, -0.25, 0.22, 0, robot, 'robot')
  box('robot', 0.07, 0.2, 0.07, 0.25, 0.22, 0, robot, 'robot')

  // envelope (hotspot: contact)
  const env = new THREE.Group()
  env.position.set(2.0, 1.56, -2.8)
  env.rotation.y = 0.35
  scene.add(env)
  box('envelope', 0.52, 0.04, 0.36, 0, 0, 0, env, 'envelope')
  box('stamp', 0.1, 0.05, 0.1, 0.17, 0.005, -0.1, env, 'envelope')

  // lamp (hotspot: theme)
  const lamp = new THREE.Group()
  lamp.position.set(2.3, 1.54, -3.6)
  scene.add(lamp)
  cyl('lampBase', 0.22, 0.06, 0, 0.03, 0, lamp, 'lamp')
  box('lampBase', 0.06, 0.75, 0.06, 0, 0.4, 0, lamp, 'lamp')
  const shade = cone('lampShade', 0.3, 0.38, 0, 0.88, 0, lamp, 'lamp')
  shade.rotation.x = Math.PI
  const bulbMat = new THREE.MeshBasicMaterial({ color: LIGHTS[theme].bulb })
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bulbMat)
  bulb.position.set(0, 0.74, 0)
  lamp.add(bulb)
  register('lamp', bulb)

  /* ---------- chair ---------- */
  const chair = new THREE.Group()
  chair.position.set(0.7, 0.95, -1.7)
  chair.rotation.y = 0.35
  scene.add(chair)
  box('chairSeat', 0.9, 0.12, 0.9, 0, 0, 0, chair)
  box('chairBack', 0.9, 0.9, 0.1, 0, 0.5, 0.4, chair)
  cyl('chairBase', 0.06, 0.6, 0, -0.33, 0, chair)
  box('chairBase', 0.8, 0.06, 0.1, 0, -0.62, 0, chair)
  box('chairBase', 0.1, 0.06, 0.8, 0, -0.62, 0, chair)

  /* ---------- left wall: window, frame, shelf ---------- */
  box('trim', 0.12, 2.0, 2.4, -3.94, 3.2, -1.9)
  box('trim', 0.25, 0.08, 2.6, -3.88, 2.14, -1.9)
  const winTex = new THREE.CanvasTexture(document.createElement('canvas'))
  winTex.colorSpace = THREE.SRGBColorSpace
  const win = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: winTex }))
  win.scale.set(2.0, 1.6, 1)
  win.rotation.y = Math.PI / 2
  win.position.set(-3.87, 3.2, -1.9)
  scene.add(win)
  box('trim', 0.05, 0.06, 2.0, -3.84, 3.2, -1.9)

  // picture frame with the portrait (hotspot: about)
  box('frame', 0.1, 1.35, 1.35, -3.95, 3.5, 0.6, scene, 'frame')
  const photoMat = new THREE.MeshBasicMaterial({ color: '#d9d3c0' })
  const photo = new THREE.Mesh(planeGeo, photoMat)
  photo.scale.set(1.0, 1.0, 1)
  photo.rotation.y = Math.PI / 2
  photo.position.set(-3.893, 3.5, 0.6)
  scene.add(photo)
  register('frame', photo)
  new THREE.TextureLoader().load('/images/berkay-sm.jpg', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    photoMat.map = t
    photoMat.color.set('#ffffff')
    photoMat.needsUpdate = true
    request()
  })

  // bookshelf (hotspot: thesis)
  const shelfZ0 = 1.5
  const shelfZ1 = 3.9
  const shelfMid = (shelfZ0 + shelfZ1) / 2
  const shelfX = -3.72
  box('shelf', 0.55, 3.3, 0.1, shelfX, 1.65, shelfZ0, scene, 'shelf')
  box('shelf', 0.55, 3.3, 0.1, shelfX, 1.65, shelfZ1, scene, 'shelf')
  const levels = [0.05, 1.1, 2.15, 3.2]
  for (const y of levels) box('shelf', 0.55, 0.09, shelfZ1 - shelfZ0 + 0.1, shelfX, y, shelfMid, scene, 'shelf')
  const bookRoles = ['bookA', 'bookB', 'bookC', 'bookD']
  const thesisAt = { y: 0, z: 0 }
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  levels.slice(0, 3).forEach((y, li) => {
    let z = shelfZ0 + 0.14
    let i = 0
    while (z < shelfZ1 - 0.2) {
      const w = 0.1 + rnd() * 0.1
      const h = 0.65 + rnd() * 0.3
      if (li === 1 && i === 4) {
        // the thesis: a fat red book that sticks out of the shelf, with a gold label on its spine
        box('thesis', 0.5, 0.96, 0.24, shelfX + 0.05, y + 0.045 + 0.48, z + 0.12, scene, 'shelf')
        box('frame', 0.02, 0.5, 0.16, shelfX + 0.31, y + 0.045 + 0.5, z + 0.12, scene, 'shelf')
        thesisAt.y = y + 0.045 + 0.96
        thesisAt.z = z + 0.12
        z += 0.26
      } else {
        box(bookRoles[(i + li) % 4], 0.38, h, w, shelfX, y + 0.045 + h / 2, z + w / 2, scene, 'shelf')
        z += w + 0.015
      }
      i++
    }
  })

  // a tablet standing on the shelf, showing an ultrasound frame with the tracking box (hotspot: Carotid project)
  const tablet = new THREE.Group()
  tablet.position.set(-3.8, 3.245, 3.25)
  tablet.rotation.z = 0.16
  scene.add(tablet)
  box('monitor', 0.06, 0.64, 0.92, 0, 0.32, 0, tablet, 'carotid')
  box('monitor', 0.1, 0.05, 0.4, 0.02, 0.025, 0, tablet, 'carotid')
  const tabTex = new THREE.CanvasTexture(document.createElement('canvas'))
  tabTex.colorSpace = THREE.SRGBColorSpace
  const tabScreen = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: tabTex }))
  tabScreen.scale.set(0.82, 0.54, 1)
  tabScreen.rotation.y = Math.PI / 2
  tabScreen.position.set(0.032, 0.33, 0)
  tablet.add(tabScreen)
  register('carotid', tabScreen)

  /* ---------- tea corner: a stove with a two-tier teapot, against the left wall under the portrait (hotspot: contact) ---------- */
  const tea = new THREE.Group()
  tea.position.set(-3.5, 0, 0.55)
  tea.rotation.y = Math.PI / 2 // its front faces into the room (+x)
  tea.scale.setScalar(1.4)
  scene.add(tea)
  const C = 'tea' as const
  // body, steel cooktop, oven window and handle, four knobs
  box('trim', 0.95, 0.62, 0.7, 0, 0.31, 0, tea, C)
  box('steel', 0.99, 0.05, 0.74, 0, 0.645, 0, tea, C)
  box('arcadeDark', 0.64, 0.26, 0.02, 0, 0.27, 0.355, tea, C)
  box('steel', 0.72, 0.03, 0.05, 0, 0.5, 0.38, tea, C)
  for (const x of [-0.3, -0.1, 0.1, 0.3]) box('btnA', 0.07, 0.07, 0.04, x, 0.57, 0.355, tea, C)
  // two burners; the teapot sits on the right one
  cyl('arcadeDark', 0.17, 0.02, -0.24, 0.68, 0.02, tea, C)
  cyl('arcadeDark', 0.17, 0.02, 0.24, 0.68, 0.02, tea, C)
  cyl('steel', 0.07, 0.02, -0.24, 0.69, 0.02, tea, C)
  // çaydanlık: big kettle below (water), small teapot on top (the tea), lid, spout and handle
  const KX = 0.24
  const KZ = 0.02
  cyl('kettle', 0.2, 0.32, KX, 0.84, KZ, tea, C)
  cyl('kettle', 0.14, 0.23, KX, 1.12, KZ, tea, C)
  cyl('lampBase', 0.15, 0.03, KX, 1.255, KZ, tea, C)
  cyl('lampBase', 0.04, 0.05, KX, 1.3, KZ, tea, C)
  // the spout points to the room's +z (towards the camera side), the handle to the wall side
  box('kettle', 0.08, 0.28, 0.08, KX - 0.24, 0.92, KZ, tea, C).rotation.z = 0.8
  box('arcadeDark', 0.05, 0.3, 0.07, KX + 0.24, 0.88, KZ, tea, C).rotation.z = -0.22
  box('arcadeDark', 0.05, 0.16, 0.06, KX + 0.17, 1.14, KZ, tea, C).rotation.z = -0.2
  // a few puffs of steam over the teapot (moved by the idle animation below)
  const puffs = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))
    m.scale.set(0.08, 0.08, 0.08)
    m.visible = false
    tea.add(m)
    return m
  })

  /* ---------- right wall: neon sign (hotspot: résumé) ---------- */
  box('neonBack', 3.7, 0.95, 0.08, 0.9, 4.45, -3.94, scene, 'neon')
  const neonTex = new THREE.CanvasTexture(document.createElement('canvas'))
  neonTex.colorSpace = THREE.SRGBColorSpace
  const neon = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }))
  neon.scale.set(3.5, 0.78, 1)
  neon.position.set(0.9, 4.45, -3.895)
  scene.add(neon)
  register('neon', neon)

  // the degree on the wall (hotspot: about / background)
  box('diplomaFrame', 1.7, 1.28, 0.08, 3.05, 3.12, -3.94, scene, 'diploma')
  const dc = document.createElement('canvas')
  dc.width = 340
  dc.height = 256
  const dg = dc.getContext('2d')!
  dg.fillStyle = '#fbf7ea'
  dg.fillRect(0, 0, 340, 256)
  dg.fillStyle = '#0a5aa8'
  dg.fillRect(0, 0, 340, 40)
  dg.fillStyle = '#ffffff'
  dg.font = "700 18px 'Hanken Grotesk Variable', system-ui, sans-serif"
  dg.textAlign = 'center'
  dg.fillText('TECHNICAL UNIVERSITY', 170, 26)
  dg.fillStyle = '#1b1e3a'
  dg.font = "700 34px 'Hanken Grotesk Variable', system-ui, sans-serif"
  dg.fillText('Master of Science', 170, 100)
  dg.font = "600 26px 'Hanken Grotesk Variable', system-ui, sans-serif"
  dg.fillText('Informatics', 170, 140)
  dg.fillStyle = '#9aa0c0'
  for (const [x, w] of [[70, 200], [110, 120]]) dg.fillRect(x, 170 + (w === 200 ? 0 : 18), w, 4)
  dg.fillStyle = '#e8432a'
  dg.beginPath()
  dg.arc(170, 220, 20, 0, Math.PI * 2)
  dg.fill()
  dg.fillStyle = '#ffc93c'
  dg.beginPath()
  dg.arc(170, 220, 11, 0, Math.PI * 2)
  dg.fill()
  const dTex = new THREE.CanvasTexture(dc)
  dTex.colorSpace = THREE.SRGBColorSpace
  const diploma = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: dTex }))
  diploma.scale.set(1.46, 1.1, 1)
  diploma.position.set(3.05, 3.12, -3.895)
  scene.add(diploma)
  register('diploma', diploma)

  /* ---------- arcade cabinet in the corner (hotspot: Stack) ---------- */
  const arcade = new THREE.Group()
  arcade.position.set(-3.15, 0, -3.15)
  arcade.rotation.y = Math.PI / 4
  scene.add(arcade)
  box('arcade', 0.92, 1.9, 0.8, 0, 0.95, 0, arcade, 'arcade')
  box('arcadeTop', 0.98, 0.1, 0.86, 0, 1.93, 0, arcade, 'arcade')
  box('arcadeDeck', 0.92, 0.1, 0.46, 0, 0.98, 0.5, arcade, 'arcade')
  box('arcadeDark', 0.7, 0.58, 0.04, 0, 1.36, 0.41, arcade, 'arcade')
  cyl('arcadeDark', 0.03, 0.2, -0.2, 1.12, 0.52, arcade, 'arcade')
  cyl('btnA', 0.06, 0.04, 0.05, 1.05, 0.52, arcade, 'arcade')
  cyl('btnB', 0.06, 0.04, 0.23, 1.05, 0.52, arcade, 'arcade')
  const arcadeScreenTex = new THREE.CanvasTexture(document.createElement('canvas'))
  arcadeScreenTex.colorSpace = THREE.SRGBColorSpace
  const arcadeScreen = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: arcadeScreenTex }))
  arcadeScreen.scale.set(0.62, 0.5, 1)
  arcadeScreen.position.set(0, 1.36, 0.435)
  arcade.add(arcadeScreen)
  register('arcade', arcadeScreen)
  const arcadeMarqueeTex = new THREE.CanvasTexture(document.createElement('canvas'))
  arcadeMarqueeTex.colorSpace = THREE.SRGBColorSpace
  const arcadeMarquee = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: arcadeMarqueeTex }))
  arcadeMarquee.scale.set(0.82, 0.24, 1)
  arcadeMarquee.position.set(0, 1.76, 0.405)
  arcade.add(arcadeMarquee)
  register('arcade', arcadeMarquee)

  /* ---------- plant ---------- */
  cyl('plantPot', 0.32, 0.5, 3.3, 0.25, -3.3)
  const leafRoles = ['plantLeaf', 'plantLeaf2']
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const c = cone(leafRoles[i % 2], 0.14, 1.1 + (i % 3) * 0.25, 3.3 + Math.cos(a) * 0.14, 1.0 + (i % 3) * 0.1, -3.3 + Math.sin(a) * 0.14)
    c.rotation.z = Math.cos(a) * 0.35
    c.rotation.x = -Math.sin(a) * 0.35
  }

  /* ---------- cat (hotspot) ---------- */
  const cat = new THREE.Group()
  cat.position.set(1.9, 0, 0.4)
  cat.rotation.y = -2.2
  cat.scale.setScalar(1.25)
  scene.add(cat)
  box('catBody', 0.9, 0.42, 0.42, 0, 0.36, 0, cat, 'cat')
  box('catBody', 0.38, 0.36, 0.38, 0.55, 0.5, 0, cat, 'cat')
  box('catBody', 0.1, 0.14, 0.08, 0.58, 0.77, 0.13, cat, 'cat')
  box('catBody', 0.1, 0.14, 0.08, 0.58, 0.77, -0.13, cat, 'cat')
  box('catDark', 0.03, 0.06, 0.06, 0.745, 0.54, 0.1, cat, 'cat')
  box('catDark', 0.03, 0.06, 0.06, 0.745, 0.54, -0.1, cat, 'cat')
  const tail = box('catBody', 0.6, 0.09, 0.09, -0.62, 0.6, 0, cat, 'cat')
  tail.rotation.z = 0.6
  for (const x of [-0.3, 0.3]) for (const z of [-0.14, 0.14]) box('catBody', 0.12, 0.2, 0.12, x, 0.1, z, cat, 'cat')

  /* ---------- textures ---------- */
  const drawScreen = () => {
    const c = screenTex.image as HTMLCanvasElement
    c.width = 384
    c.height = 236
    const g = c.getContext('2d')!
    g.fillStyle = osColor()
    g.fillRect(0, 0, c.width, c.height)
    g.fillStyle = '#fffaf0'
    g.fillRect(0, 0, c.width, 16)
    g.fillStyle = '#ffd36b'
    for (let i = 0; i < 3; i++) g.fillRect(26, 40 + i * 52, 30, 30)
    g.fillStyle = '#fffaf0'
    g.fillRect(110, 52, 190, 120)
    g.fillStyle = '#ff8fab'
    g.fillRect(110, 52, 190, 18)
    g.fillStyle = '#1b1e3a'
    for (let i = 0; i < 4; i++) g.fillRect(124, 88 + i * 18, 100 - (i % 2) * 28, 6)
    screenTex.needsUpdate = true
  }

  const drawTablet = () => {
    const c = tabTex.image as HTMLCanvasElement
    c.width = 300
    c.height = 200
    const g = c.getContext('2d')!
    g.fillStyle = '#0d0f1f'
    g.fillRect(0, 0, 300, 200)
    // the ultrasound fan
    g.fillStyle = '#5b6070'
    g.beginPath()
    g.moveTo(150, 8)
    g.arc(150, 8, 188, 0.35 * Math.PI, 0.65 * Math.PI)
    g.closePath()
    g.fill()
    g.fillStyle = '#7c8296'
    for (let i = 0; i < 70; i++) g.fillRect(80 + ((i * 53) % 140), 30 + ((i * 37) % 150), 4, 2)
    g.fillStyle = '#a9aec0'
    for (let i = 0; i < 40; i++) g.fillRect(90 + ((i * 29) % 120), 40 + ((i * 61) % 140), 3, 2)
    // the artery and the tracking box
    g.fillStyle = '#e8432a'
    g.beginPath()
    g.ellipse(152, 104, 30, 27, 0, 0, Math.PI * 2)
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = '#ffd36b'
    g.strokeRect(112, 68, 80, 72)
    tabTex.needsUpdate = true
  }

  const drawWindow = () => {
    const c = winTex.image as HTMLCanvasElement
    c.width = 400
    c.height = 320
    const g = c.getContext('2d')!
    const dark = theme === 'dark'
    g.fillStyle = dark ? '#16205f' : '#9bd8ff'
    g.fillRect(0, 0, 400, 320)
    if (dark) {
      g.fillStyle = '#fff3c4'
      g.beginPath()
      g.arc(310, 82, 40, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#16205f'
      g.beginPath()
      g.arc(328, 72, 36, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#ffffff'
      for (const [x, y, s] of [[40, 50, 5], [120, 110, 4], [70, 170, 4], [200, 40, 4], [360, 160, 4], [180, 120, 3], [20, 120, 3]]) g.fillRect(x, y, s, s)
    } else {
      g.fillStyle = '#ffd34d'
      g.beginPath()
      g.arc(320, 70, 40, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#ffffff'
      for (const [x, y, w] of [[30, 60, 100], [170, 110, 110]]) {
        g.beginPath()
        g.roundRect(x, y, w, 30, 15)
        g.fill()
      }
    }
    // Munich: low houses, and the two onion domes of the Frauenkirche
    const house = dark ? '#0f1642' : '#d9b48a'
    const roof = dark ? '#0a0f33' : '#b9553e'
    const tower = dark ? '#141c55' : '#e0c39b'
    const dome = dark ? '#3c8f78' : '#2f9a73'
    const base = 262
    // the Alps far behind the town, and the Olympiaturm (TV tower)
    g.fillStyle = dark ? '#222c80' : '#a9c0e6'
    g.beginPath()
    g.moveTo(0, base - 40)
    for (const [x, y] of [[30, 150], [62, 176], [104, 118], [150, 170], [196, 132], [244, 178], [290, 124], [336, 172], [372, 146], [400, 176]]) g.lineTo(x, y)
    g.lineTo(400, base)
    g.lineTo(0, base)
    g.closePath()
    g.fill()
    g.fillStyle = dark ? '#c9d3ff' : '#ffffff'
    for (const [x, y] of [[104, 118], [196, 132], [290, 124], [372, 146]]) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x - 15, y + 22)
      g.lineTo(x - 5, y + 18)
      g.lineTo(x, y + 26)
      g.lineTo(x + 6, y + 18)
      g.lineTo(x + 15, y + 22)
      g.closePath()
      g.fill()
    }
    g.fillStyle = dark ? '#141c55' : '#d9c3a3'
    g.fillRect(41, 112, 6, base - 112)
    g.beginPath()
    g.ellipse(44, 130, 17, 6, 0, 0, Math.PI * 2)
    g.fill()
    g.fillRect(43, 72, 2, 40)
    g.fillStyle = house
    for (const [x, w, h] of [[0, 46, 40], [46, 38, 56], [84, 34, 34], [286, 40, 52], [326, 36, 38], [362, 38, 60]]) g.fillRect(x, base - h, w, h)
    g.fillStyle = roof
    for (const [x, w, h] of [[46, 38, 56], [286, 40, 52], [362, 38, 60]]) {
      g.beginPath()
      g.moveTo(x - 2, base - h)
      g.lineTo(x + w / 2, base - h - 16)
      g.lineTo(x + w + 2, base - h)
      g.fill()
    }
    g.fillStyle = tower
    g.fillRect(142, base - 118, 38, 118)
    g.fillRect(200, base - 118, 38, 118)
    g.fillRect(180, base - 78, 20, 78)
    g.fillStyle = dome
    for (const cx of [161, 219]) {
      g.beginPath()
      g.moveTo(cx - 24, base - 118)
      g.bezierCurveTo(cx - 36, base - 142, cx - 14, base - 154, cx, base - 188)
      g.bezierCurveTo(cx + 14, base - 154, cx + 36, base - 142, cx + 24, base - 118)
      g.closePath()
      g.fill()
      g.fillRect(cx - 1.5, base - 202, 3, 16)
    }
    if (dark) {
      g.fillStyle = '#ffd36b'
      for (const [x, y] of [[152, base - 90], [169, base - 60], [210, base - 90], [228, base - 50], [20, base - 24], [296, base - 30], [372, base - 34], [58, base - 38]]) g.fillRect(x, y, 6, 8)
    }
    g.fillStyle = dark ? '#0b1038' : '#7cc9a2'
    g.fillRect(0, base, 400, 58)
    g.fillStyle = dark ? '#ffd36b' : '#ffffff'
    g.font = "700 40px 'Pixelify Sans Variable', ui-monospace, Menlo, monospace"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('MÜNCHEN', 200, base + 31, 330)
    winTex.needsUpdate = true
  }

  const drawArcade = () => {
    const sc = arcadeScreenTex.image as HTMLCanvasElement
    sc.width = 248
    sc.height = 200
    const g = sc.getContext('2d')!
    g.fillStyle = '#12152b'
    g.fillRect(0, 0, 248, 200)
    // Commit-Man: a little maze, a chomper, dots and a bug
    g.fillStyle = '#fffaf0'
    g.fillRect(20, 12, 90, 10)
    g.fillRect(190, 12, 38, 10)
    g.fillStyle = '#3b49b8'
    const walls: [number, number, number, number][] = [
      [20, 34, 208, 8], [20, 34, 8, 150], [220, 34, 8, 150], [20, 176, 208, 8],
      [48, 62, 56, 8], [144, 62, 56, 8], [48, 100, 8, 44], [192, 100, 8, 44], [88, 100, 72, 8], [88, 140, 72, 8],
    ]
    for (const [x, y, w, h] of walls) g.fillRect(x, y, w, h)
    g.fillStyle = '#ffd36b'
    for (let i = 0; i < 9; i++) g.fillRect(40 + i * 20, 50, 5, 5)
    for (let i = 0; i < 5; i++) g.fillRect(40 + i * 20, 160, 5, 5)
    g.fillStyle = '#ff7a63'
    g.fillRect(34, 120, 12, 12)
    g.fillStyle = '#ffc93c'
    g.beginPath()
    g.moveTo(80, 124)
    g.arc(80, 124, 14, 0.25 * Math.PI, 1.75 * Math.PI)
    g.closePath()
    g.fill()
    g.fillStyle = '#34c38f'
    g.fillRect(166, 114, 18, 22)
    g.fillRect(170, 108, 10, 8)
    g.fillStyle = '#12152b'
    g.fillRect(171, 111, 3, 3)
    g.fillRect(177, 111, 3, 3)
    arcadeScreenTex.needsUpdate = true
    const mc = arcadeMarqueeTex.image as HTMLCanvasElement
    mc.width = 328
    mc.height = 96
    const m = mc.getContext('2d')!
    m.fillStyle = '#12152b'
    m.fillRect(0, 0, 328, 96)
    m.fillStyle = '#ffd36b'
    m.font = "700 58px 'Pixelify Sans Variable', ui-monospace, Menlo, monospace"
    m.textAlign = 'center'
    m.textBaseline = 'middle'
    m.fillText('COMMIT-MAN', 164, 52, 306)
    arcadeMarqueeTex.needsUpdate = true
  }

  const drawNeon = () => {
    const c = neonTex.image as HTMLCanvasElement
    c.width = 1024
    c.height = 228
    const g = c.getContext('2d')!
    g.clearRect(0, 0, c.width, c.height)
    const on = theme === 'dark'
    const col = on ? '#ffe08a' : '#8a6a4f'
    const edge = on ? '#ff7a63' : '#b98876'
    g.lineWidth = 10
    g.strokeStyle = edge
    if (on) {
      g.shadowColor = '#ff7a63'
      g.shadowBlur = 26
    }
    g.beginPath()
    g.roundRect(14, 14, c.width - 28, c.height - 28, 40)
    g.stroke()
    g.fillStyle = col
    if (on) g.shadowColor = '#ffb347'
    g.font = "700 104px 'Pixelify Sans Variable', ui-monospace, Menlo, monospace"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('OPEN TO WORK', c.width / 2, c.height / 2 + 6, 900)
    neonTex.needsUpdate = true
  }

  /* ---------- theme ---------- */
  // The first call sets the colours at once; later calls (day/night switch) fade them over about half a second.
  let firstTheme = true
  let themeTok = 0
  const applyTheme = () => {
    const prev = theme
    theme = themeOf()
    const redraw = () => {
      drawScreen()
      drawWindow()
      drawNeon()
      drawArcade()
      drawTablet()
    }
    const L = LIGHTS[theme]
    const instant = firstTheme || prev === theme || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (instant) {
      firstTheme = false
      themeTok++
      for (const m of mats.values()) m.color.set(COLORS[theme][m.userData.role as string] ?? '#ff00ff')
      ambient.color.set(L.amb[0])
      ambient.intensity = L.amb[1]
      sun.color.set(L.sun[0])
      sun.intensity = L.sun[1]
      lampLight.intensity = L.lamp
      bulbMat.color.set(L.bulb)
      redraw()
      request()
      return
    }
    const tok = ++themeTok
    const list = [...mats.values()].map((m) => ({ m, from: m.color.clone(), to: new THREE.Color(COLORS[theme][m.userData.role as string] ?? '#ff00ff') }))
    const fromAmb = { c: ambient.color.clone(), i: ambient.intensity }
    const fromSun = { c: sun.color.clone(), i: sun.intensity }
    const fromLamp = lampLight.intensity
    const fromBulb = bulbMat.color.clone()
    const toAmb = new THREE.Color(L.amb[0])
    const toSun = new THREE.Color(L.sun[0])
    const toBulb = new THREE.Color(L.bulb)
    let t0 = 0
    let drawn = false
    addTask((now) => {
      if (tok !== themeTok) return false
      if (!t0) t0 = now
      const p = Math.min(1, (now - t0) / 520)
      const e = p * p * (3 - 2 * p)
      for (const { m, from, to } of list) m.color.copy(from).lerp(to, e)
      ambient.color.copy(fromAmb.c).lerp(toAmb, e)
      ambient.intensity = fromAmb.i + (L.amb[1] - fromAmb.i) * e
      sun.color.copy(fromSun.c).lerp(toSun, e)
      sun.intensity = fromSun.i + (L.sun[1] - fromSun.i) * e
      lampLight.intensity = fromLamp + (L.lamp - fromLamp) * e
      bulbMat.color.copy(fromBulb).lerp(toBulb, e)
      if (!drawn && p >= 0.5) {
        drawn = true
        redraw()
      }
      return p < 1
    })
  }
  applyTheme()
  // the neon text uses the pixel font; redraw once it is ready
  document.fonts
    ?.load("700 104px 'Pixelify Sans Variable'")
    .then(() => {
      drawNeon()
      drawArcade()
      drawWindow()
      request()
    })
    .catch(() => {})
  const mo = new MutationObserver(applyTheme)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  /* ---------- camera framing ---------- */
  // The view is an orthographic window {cx, cy, hh} (centre and half-height in camera space). Zooming into the
  // monitor just slides and shrinks that window, so the camera itself never moves.
  const corners = [
    [-4.3, 0, -4.3], [4.3, 0, -4.3], [4.3, 0, 4.3], [-4.3, 0, 4.3],
    [-4.3, 5.1, -4.3], [4.3, 5.1, -4.3], [-4.3, 5.1, 4.3],
  ]
  let aspect = 1
  let cssW = 1
  let cssH = 1
  const base = { cx: 0, cy: 0, hh: 5 }
  const view = { cx: 0, cy: 0, hh: 5 }
  const target = { cx: 0, cy: 0, hh: 0.6 }
  const v = new THREE.Vector3()

  const toCam = (x: number, y: number, z: number) => v.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)

  const applyView = () => {
    const hw = view.hh * aspect
    camera.left = view.cx - hw
    camera.right = view.cx + hw
    camera.top = view.cy + view.hh
    camera.bottom = view.cy - view.hh
    camera.updateProjectionMatrix()
  }

  const fit = () => {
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
    base.hh = Math.max(((maxY - minY) / 2) * 1.06, ((maxX - minX) / 2) * 1.04 / aspect)
    toCam(0.7, 2.6, -3.449)
    target.cx = v.x
    target.cy = v.y
    target.hh = Math.max(0.6, 0.82 / aspect)
  }

  const layoutPins = () => {
    // action: [world x, y, z], pixel offset from that point
    const anchors: Record<string, { p: [number, number, number]; dx?: number; dy: number }> = {
      monitor: { p: [0.7, 3.32, -3.5], dy: -2 },
      neon: { p: [0.9, 4.95, -3.9], dy: -4 },
      frame: { p: [-3.9, 4.35, 0.6], dy: -6 },
      diploma: { p: [3.05, 2.5, -3.9], dx: 24, dy: 8 },
      shelf: { p: [-3.4, thesisAt.y, thesisAt.z], dy: -20 },
      envelope: { p: [2.7, 1.55, -2.3], dy: 20 },
      keyboard: { p: [0.3, 1.5, -2.6], dy: 24 },
      arcade: { p: [-3.15, 1.5, -3.15], dx: 70, dy: 4 },
      cat: { p: [1.9, 1.15, 0.4], dy: -4 },
      robot: { p: [-0.4, 2.45, -3.55], dy: -4 },
      carotid: { p: [-3.7, 4.3, 3.25], dy: -4 },
      tea: { p: [-3.5, 0.5, 0.55], dx: 56, dy: 46 },
    }
    const pins: Pin[] = []
    for (const [id, { p, dx = 0, dy }] of Object.entries(anchors)) {
      toCam(p[0], p[1], p[2])
      const u = (v.x - (base.cx - base.hh * aspect)) / (2 * base.hh * aspect)
      const w = 1 - (v.y - (base.cy - base.hh)) / (2 * base.hh)
      pins.push({ id: id as RoomAction, x: u * cssW + dx, y: w * cssH + dy, show: id !== 'cat' && id !== 'robot' })
    }
    handlers.onLayout(pins)
  }

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    cssW = Math.max(1, r.width)
    cssH = Math.max(1, r.height)
    renderer.setSize(cssW, cssH, false)
    aspect = cssW / cssH
    fit()
    if (!zooming && !zoomedIn) {
      view.cx = base.cx
      view.cy = base.cy
      view.hh = base.hh
    } else if (zoomedIn) {
      view.cx = target.cx
      view.cy = target.cy
      view.hh = target.hh
    }
    applyView()
    layoutPins()
    request()
  }

  /* ---------- render loop (only while something moves) ---------- */

  // idle motion (the cat breathes, the teapot steams, the robot bobs) only runs while the room is on screen and not zoomed in,
  // and draws at about 24 frames per second
  const idle = new Set<(now: number) => void>()
  let lastIdle = 0
  const idleOn = () => idle.size > 0 && !zoomedIn && !zooming
  function frame(now: number) {
    raf = 0
    if (disposed) return
    if (!tasks.size && idleOn() && now - lastIdle < 40) {
      if (visible) raf = requestAnimationFrame(frame)
      return
    }
    lastIdle = now
    for (const t of [...tasks]) if (!t(now)) tasks.delete(t)
    if (idleOn()) for (const i of idle) i(now)
    renderer.render(scene, camera)
    if ((tasks.size || idleOn()) && visible) raf = requestAnimationFrame(frame)
  }
  function request() {
    if (raf || disposed || !visible) return
    raf = requestAnimationFrame(frame)
  }
  const addTask = (t: (now: number) => boolean) => {
    tasks.add(t)
    request()
  }

  const io = new IntersectionObserver((e) => {
    visible = e[0]?.isIntersecting ?? true
    if (visible) request()
    else if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  })
  io.observe(canvas)

  /* ---------- zoom into the monitor ---------- */
  let zooming = false
  let zoomedIn = false
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---------- intro: the furniture pops up from the floor, low things first ---------- */
  const startIdle = () => {
    const catY = cat.scale.y
    const robotY = robot.position.y
    idle.add((now) => {
      const t = now / 1000
      cat.scale.y = catY * (1 + Math.sin(t * 1.6) * 0.014)
      tail.rotation.z = 0.6 + Math.sin(t * 2.1) * 0.24
      robot.position.y = robotY + Math.max(0, Math.sin(t * 1.3)) * 0.015
      puffs.forEach((p, i) => {
        const u = (t * 0.32 + i / puffs.length) % 1
        p.visible = true
        p.position.set(KX + Math.sin(u * 6 + i * 2) * 0.05, 1.42 + u * 0.55, KZ + Math.cos(u * 5 + i) * 0.04)
        const s = 0.07 + u * 0.1
        p.scale.set(s, s, s)
        ;(p.material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI) * 0.5
      })
    })
    request()
  }
  /* ---------- the room turns a few degrees towards the pointer ---------- */
  const par = { x: 0, y: 0, tx: 0, ty: 0, on: false }
  const restOffset = new THREE.Vector3().copy(camera.position).sub(new THREE.Vector3(0, 2.2, 0))
  const placeCam = () => {
    const yaw = par.x * 0.052 // radians, about 3 degrees at the screen edge
    const c = Math.cos(yaw)
    const s = Math.sin(yaw)
    camera.position.set(restOffset.x * c + restOffset.z * s, restOffset.y + par.y * 0.8, -restOffset.x * s + restOffset.z * c)
    camera.position.y += 2.2
    camera.lookAt(0, 2.2, 0)
    camera.updateMatrixWorld()
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
    layoutPins()
  }
  const parTask = () => {
    par.x += (par.tx - par.x) * 0.1
    par.y += (par.ty - par.y) * 0.1
    const done = Math.abs(par.tx - par.x) < 0.002 && Math.abs(par.ty - par.y) < 0.002
    if (done) {
      par.x = par.tx
      par.y = par.ty
    }
    if (!zooming && !zoomedIn) placeCam()
    if (done) par.on = false
    return !done
  }
  const parTo = (x: number, y: number) => {
    par.tx = x
    par.ty = y
    if (!par.on) {
      par.on = true
      addTask(parTask)
    }
  }
  const onPointerAny = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || reduce() || zooming || zoomedIn || !visible) return
    parTo((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2)
  }
  const onWindowLeave = () => parTo(0, 0)
  if (!reduce()) {
    window.addEventListener('pointermove', onPointerAny, { passive: true })
    document.documentElement.addEventListener('pointerleave', onWindowLeave)
  }
  const SHELL = new Set(['floor', 'wallL', 'wallR', 'rug'])
  const items = scene.children
    .filter((o) => !(o as THREE.Light).isLight && !((o as THREE.Mesh).isMesh && SHELL.has((o as THREE.Mesh).material instanceof THREE.Material ? ((o as THREE.Mesh).material as THREE.Material).userData.role : '')))
    .sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)
  if (!reduce() && visible && items.length) {
    const bases = items.map((o) => o.scale.clone())
    items.forEach((o) => o.scale.setScalar(0.0001))
    const back = (p: number) => 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2)
    const gap = Math.min(12, 800 / items.length)
    let t0 = 0
    addTask((now) => {
      if (!t0) t0 = now
      let all = true
      items.forEach((o, i) => {
        const p = Math.min(1, Math.max(0, (now - t0 - 150 - i * gap) / 480))
        if (p < 1) all = false
        o.scale.copy(bases[i]).multiplyScalar(Math.max(back(p), 0.0001))
      })
      if (all) {
        startIdle()
        return false
      }
      return true
    })
  } else if (!reduce()) {
    startIdle()
  }

  const zoom: Room['zoom'] = (dir, onProgress) =>
    new Promise((resolve) => {
      const from = { ...view }
      const to = dir === 'in' ? target : base
      const instant = reduce() || !visible
      const dur = dir === 'in' ? 950 : 800
      zooming = true
      par.x = par.y = par.tx = par.ty = 0
      placeCam()
      hover(null, 0, 0)
      const finish = () => {
        view.cx = to.cx
        view.cy = to.cy
        view.hh = to.hh
        applyView()
        zooming = false
        zoomedIn = dir === 'in'
        onProgress?.(1)
        resolve()
      }
      if (instant) {
        finish()
        request()
        return
      }
      let t0 = 0
      addTask((now) => {
        if (!t0) t0 = now
        const p = Math.min(1, (now - t0) / dur)
        const e = ease(p)
        view.cx = from.cx + (to.cx - from.cx) * e
        view.cy = from.cy + (to.cy - from.cy) * e
        view.hh = from.hh * Math.pow(to.hh / from.hh, e)
        applyView()
        onProgress?.(p)
        if (p >= 1) {
          finish()
          return false
        }
        return true
      })
    })

  /* ---------- picking ---------- */
  const raycaster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const pick = (clientX: number, clientY: number): RoomAction | null => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects(pickables, false)[0]
    return hit ? (hit.object.userData.action as RoomAction) : null
  }

  let hovered: RoomAction | null = null
  const setGlow = (a: RoomAction | null, on: boolean) => {
    if (!a) return
    const h = hotspots.get(a)
    if (!h) return
    for (const m of h.materials) m.emissive.set(on ? (theme === 'dark' ? '#4a4a66' : '#5a4a20') : '#000000')
  }
  function hover(a: RoomAction | null, x: number, y: number) {
    if (a !== hovered) {
      setGlow(hovered, false)
      hovered = a
      setGlow(a, true)
      canvas.style.cursor = a ? 'pointer' : 'default'
      request()
    }
    handlers.onHover(a, x, y)
  }

  let moveRaf = 0
  let lastMove: PointerEvent | null = null
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || zooming) return
    lastMove = e
    if (moveRaf) return
    moveRaf = requestAnimationFrame(() => {
      moveRaf = 0
      if (!lastMove || zooming) return
      const r = canvas.getBoundingClientRect()
      hover(pick(lastMove.clientX, lastMove.clientY), lastMove.clientX - r.left, lastMove.clientY - r.top)
    })
  }
  const onLeave = () => hover(null, 0, 0)

  const hop = () => {
    if (reduce()) return
    let t0 = 0
    addTask((now) => {
      if (!t0) t0 = now
      const p = Math.min(1, (now - t0) / 520)
      cat.position.y = Math.abs(Math.sin(p * Math.PI)) * 0.55
      if (p >= 1) {
        cat.position.y = 0
        return false
      }
      return true
    })
  }

  const onClick = (e: MouseEvent) => {
    if (zooming || zoomedIn) return
    const a = pick(e.clientX, e.clientY)
    if (!a) return
    if (a === 'cat') hop()
    handlers.onAction(a)
  }

  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('click', onClick)

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  return {
    zoom,
    dispose() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (moveRaf) cancelAnimationFrame(moveRaf)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener('pointermove', onPointerAny)
      document.documentElement.removeEventListener('pointerleave', onWindowLeave)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
      for (const m of mats.values()) m.dispose()
      for (const p of puffs) (p.material as THREE.Material).dispose()
      for (const o of [boxGeo, cylGeo, coneGeo, planeGeo, bulb.geometry]) o.dispose()
      for (const t of [screenTex, winTex, neonTex, arcadeScreenTex, arcadeMarqueeTex, tabTex, photoMat.map]) t?.dispose()
      screenMat.dispose()
      bulbMat.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
