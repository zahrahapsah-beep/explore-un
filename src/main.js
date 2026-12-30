// @ts-check
import './style.css'
import * as THREE from 'three'
import { stations, boards, welcome, seatText } from './stations.js'
import { countries } from './countries.js'

// 1. SCENE - the empty world everything lives in
const scene = new THREE.Scene()
scene.background = new THREE.Color('#14171f')
const hallRadius = 32

// where the middle of the hall is (the desks curve around it)
const center = { x: 0, z: -12 }

// 2. CAMERA - your eyes in the world
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 3

// 3. RENDERER - draws what the camera sees onto the page
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1
document.body.appendChild(renderer.domElement)

// FACES - eyes, eyebrows, nose and smile, painted on a picture that wraps around the head
function makeFace(skinColor, width) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = width / 2
  const ctx = canvas.getContext('2d')
  ctx.scale(width / 1024, width / 1024)   // so every size uses the same numbers below
  ctx.fillStyle = skinColor
  ctx.fillRect(0, 0, 1024, 512)

  const middle = 256   // this spot on the picture ends up at the front of the head
  for (const side of [-1, 1]) {
    const x = middle + side * 62
    ctx.fillStyle = '#ffffff'                    // white of the eye
    ctx.beginPath()
    ctx.ellipse(x, 252, 21, 15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#2a1a10'                    // pupil
    ctx.beginPath()
    ctx.arc(x, 252, 11.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'                    // a little shine
    ctx.beginPath()
    ctx.arc(x + 4, 247, 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#20140c'                  // eyebrow
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x - 25, 220 - side * 4)
    ctx.quadraticCurveTo(x, 207, x + 25, 220 + side * 4)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(60, 25, 10, 0.45)'     // nose
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(middle - 13, 292)
  ctx.quadraticCurveTo(middle, 302, middle + 13, 292)
  ctx.stroke()
  const dark = new THREE.Color(skinColor).getHSL({ h: 0, s: 0, l: 0 }).l < 0.12
  ctx.strokeStyle = dark ? '#b8685c' : '#7c2f28'   // smile: lighter on dark skin, so you can see it
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(middle - 34, 328)
  ctx.quadraticCurveTo(middle, 352, middle + 34, 328)
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: texture })
}

// 4. THE PLAYER - a delegate built from simple shapes
const player = new THREE.Group()

const suitMaterial = new THREE.MeshStandardMaterial({ color: '#1f2a44' })
const skinMaterial = new THREE.MeshStandardMaterial({ color: '#c68a5e' })
const hairMaterial = new THREE.MeshStandardMaterial({ color: '#2b1d14', side: THREE.DoubleSide })
const tieMaterial = new THREE.MeshStandardMaterial({ color: '#3a75c4' })
const shirtMaterial = new THREE.MeshStandardMaterial({ color: '#f2f2f2' })

// body
const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.28), suitMaterial)
body.position.y = 1.05
player.add(body)

// white shirt and blue tie on the front (+z is the front)
const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.02), shirtMaterial)
shirt.position.set(0, 1.15, 0.145)
player.add(shirt)
const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.02), tieMaterial)
tie.position.set(0, 1.12, 0.16)
player.add(tie)

// head and hair
const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32), makeFace('#c68a5e', 1024))
head.position.y = 1.6
player.add(head)

// HAIR - each style is built from simple shapes and put in this group
const hair = new THREE.Group()
player.add(hair)
const ears = []

function hairPart(geometry, x, y, z) {
  const part = new THREE.Mesh(geometry, hairMaterial)
  part.position.set(x, y, z)
  part.castShadow = true
  hair.add(part)
  return part
}

function buildHair(style) {
  for (const part of [...hair.children]) {   // take the old hair off first
    part.geometry.dispose()
    hair.remove(part)
  }
  for (const ear of ears) ear.visible = style !== 'scarf'

  // short, long and bun all start with the same cap of hair
  if (style === 'short' || style === 'long' || style === 'bun') {
    const cap = hairPart(new THREE.SphereGeometry(0.18, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.62, 0)
    cap.rotation.x = -0.45   // tip it back, so the face shows
  }

  if (style === 'long') {   // a curtain around the back and sides, open at the front
    hairPart(new THREE.CylinderGeometry(0.183, 0.215, 0.4, 48, 1, true, Math.PI * 0.44, Math.PI * 1.12), 0, 1.44, 0)
  }

  if (style === 'bun') hairPart(new THREE.SphereGeometry(0.085, 24, 16), 0, 1.8, -0.1)

  if (style === 'curly') {   // lots of small balls spread over the top and back of the head
    for (let i = 0; i < 90; i++) {
      const up = 1 - (i / 89) * 1.35
      const around = i * 2.4   // turning by 2.4 each time spreads them evenly
      const wide = Math.sqrt(1 - up * up)
      const x = Math.cos(around) * wide
      const z = Math.sin(around) * wide
      if (z > 0.1 && up < 0.62) continue   // keep the face free
      if (up < 0.1 && z > -0.25) continue  // and the ears
      hairPart(new THREE.SphereGeometry(0.052, 12, 10), x * 0.175, 1.61 + up * 0.175, z * 0.175)
    }
  }

  if (style === 'scarf') {   // a ball around the head with a round opening for the face
    const wrap = hairPart(new THREE.SphereGeometry(0.192, 48, 32, 0, Math.PI * 2, 0.86, Math.PI - 0.86), 0, 1.6, 0)
    wrap.rotation.x = Math.PI / 2 - 0.04   // turn the opening to the front
    const drape = hairPart(new THREE.SphereGeometry(0.2, 48, 24), 0, 1.37, 0.02)   // the part over the neck and shoulders
    drape.scale.set(1.1, 0.62, 0.95)
  }
}
buildHair('short')

// neck and ears
const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 24), skinMaterial)
neck.position.y = 1.43
player.add(neck)
for (const side of [-1, 1]) {
  const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), skinMaterial)
  ear.position.set(side * 0.17, 1.59, 0)
  player.add(ear)
  ears.push(ear)
}

// arms and legs swing from a "joint" (a group at the shoulder or hip)
function makeLimb(parent, x, y, width, length, material) {
  const joint = new THREE.Group()
  joint.position.set(x, y, 0)
  const limb = new THREE.Mesh(new THREE.BoxGeometry(width, length, width), material)
  limb.position.y = -length / 2   // hang down from the joint
  joint.add(limb)
  parent.add(joint)
  return joint
}
const leftArm = makeLimb(player, -0.33, 1.38, 0.14, 0.62, suitMaterial)
const rightArm = makeLimb(player, 0.33, 1.38, 0.14, 0.62, suitMaterial)
// a white shirt cuff and a hand at the end of each arm
for (const arm of [leftArm, rightArm]) {
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.04, 0.125), shirtMaterial)
  cuff.position.y = -0.63
  arm.add(cuff)
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), skinMaterial)
  hand.position.y = -0.69
  arm.add(hand)
}
const leftLeg = makeLimb(player, -0.13, 0.7, 0.2, 0.7, suitMaterial)
const rightLeg = makeLimb(player, 0.13, 0.7, 0.2, 0.7, suitMaterial)

player.traverse((part) => { part.castShadow = true })
player.position.set(0, 0, 12)
player.rotation.y = Math.PI   // start facing the rostrum
scene.add(player)

let myStyle = 'short'   // your hairstyle, chosen at the start

// NAME TAG - the username that floats above the player's head
const tagCanvas = document.createElement('canvas')
tagCanvas.width = 1024
tagCanvas.height = 128
const tagTexture = new THREE.CanvasTexture(tagCanvas)
tagTexture.colorSpace = THREE.SRGBColorSpace
tagTexture.anisotropy = 8
// a sprite is a flat picture that always turns towards the camera
const nameTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTexture, toneMapped: false }))
nameTag.center.set(0.5, 0)   // its position is the middle of its bottom edge
player.add(nameTag)
const tagSizeWalking = 0.3   // how tall the tag is while you walk
const tagSizePhoto = 0.12    // and in the close-up photo
let tagWidth = 0             // how much of the picture the name fills

function drawNameTag(name) {
  const ctx = tagCanvas.getContext('2d')
  ctx.clearRect(0, 0, 1024, 128)
  nameTag.visible = name !== ''   // no username = no tag
  if (!name) return
  ctx.font = 'bold 72px "Helvetica Neue", Arial, sans-serif'
  tagWidth = Math.min(1020, ctx.measureText(name).width + 80)
  ctx.fillStyle = 'rgba(10, 20, 45, 0.78)'
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(512 - tagWidth / 2, 4, tagWidth, 120, 60)
  else ctx.rect(512 - tagWidth / 2, 4, tagWidth, 120)   // older phones: square corners
  ctx.fill()
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, 512, 68, 940)
  tagTexture.needsUpdate = true
}

function placeNameTag(height, widest) {
  // long names get smaller, so they never get wider than "widest"
  const size = Math.min(height, widest * 128 / Math.max(1, tagWidth))
  nameTag.scale.set(size * 8, size, 1)   // the picture is 8 times wider than it is tall
  nameTag.position.y = myStyle === 'bun' ? 1.92 : 1.84   // a bun needs more room
}
drawNameTag('')

let walkTime = 0   // goes up while walking, drives the arm and leg swing

// OTHER PEOPLE IN THE HALL - delegates at the desks, a speaker, the President
const suitColors = ['#1f2a44', '#3b3b3b', '#5a2a2a', '#2f4f3a', '#6b5a3a', '#e8e2d0', '#7a2f5a', '#2a5a7a']
const skinColors = ['#f1c9a5', '#e0ac69', '#c68a5e', '#8d5524', '#5c3a21']
const hairColors = ['#111111', '#2b1d14', '#6b4a2b', '#b5a28a', '#d9d4cc']

// make one material for each color, once (.map turns each color into a material)
const suitMaterials = suitColors.map((color) => new THREE.MeshStandardMaterial({ color }))
const skinMaterials = skinColors.map((color) => makeFace(color, 512))
const hairMaterials = hairColors.map((color) => new THREE.MeshStandardMaterial({ color }))

// pick a random item from a list
function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function makePerson(seated, outfit) {
  const person = new THREE.Group()
  const suit = outfit || pick(suitMaterials)   // use the outfit if one is given
  person.userData.arms = []   // remember the arms and legs, to swing them later
  person.userData.legs = []
  const skin = pick(skinMaterials)

  // sitting people are lower: their bottom is on the chair, not on legs
  const bodyY = seated ? 0.82 : 1.05

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), suit)
  body.position.y = bodyY
  person.add(body)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), skin)
  head.position.y = bodyY + 0.5
  person.add(head)

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    pick(hairMaterials)
  )
  hair.position.y = bodyY + 0.52
  hair.rotation.x = -0.4   // tip it back, so the face shows
  person.add(hair)

  // arms: resting forward on the desk when sitting, hanging down when standing
  for (const side of [-0.3, 0.3]) {
    const arm = makeLimb(person, side, bodyY + 0.28, 0.12, 0.55, suit)
    if (seated) arm.rotation.x = -1.1
    person.userData.arms.push(arm)
  }

  // legs only when standing (sitting legs are hidden under the desk)
  if (!seated) {
    for (const side of [-0.12, 0.12]) {
      const leg = makeLimb(person, side, 0.74, 0.18, 0.74, suit)
      person.userData.legs.push(leg)
    }
  }

  return person
}

// 5. LIGHTS - without light, everything is black
const sun = new THREE.DirectionalLight('white', 2)
sun.position.set(5, 20, 5)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -(hallRadius + 2)
sun.shadow.camera.right = hallRadius + 2
sun.shadow.camera.top = hallRadius + 2
sun.shadow.camera.bottom = -(hallRadius + 2)
scene.add(sun)
scene.add(new THREE.HemisphereLight('#fff4e0', '#2f5a45', 1.4))

// 6. FLOOR - a flat plane, rotated to lie down
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(hallRadius * 2 + 4, hallRadius * 2 + 4),
  new THREE.MeshStandardMaterial({ color: '#4a8a66' })
)
floor.rotation.x = -Math.PI / 2
floor.position.z = -12
floor.receiveShadow = true
scene.add(floor)

// TIERS - each row of desks stands a step higher than the one in front of it
const tierHeight = 0.22                            // how tall each step is
const tierEdges = [8.6, 11.8, 15, 18.2, 21.4]      // where each new step starts (distance from the center)

// how high is the floor here? count how many step edges are closer to the center than we are
function floorHeight(x, z) {
  const distance = Math.hypot(x - center.x, z - center.z)
  let steps = 0
  for (const edge of tierEdges) {
    if (distance > edge) steps++
  }
  return steps * tierHeight
}

const tierTopMaterial = new THREE.MeshStandardMaterial({ color: '#4a8a66' })
const tierSideMaterial = new THREE.MeshStandardMaterial({ color: '#8a6430', side: THREE.BackSide })

tierEdges.forEach((edge, i) => {
  const height = (i + 1) * tierHeight

  // the top of the step: a flat curved band from this edge to the wall
  const top = new THREE.Mesh(
    new THREE.RingGeometry(edge, hallRadius, 96, 1, -1.9 - Math.PI / 2, 3.8),
    tierTopMaterial
  )
  top.rotation.x = -Math.PI / 2
  top.position.set(center.x, height, center.z)
  top.receiveShadow = true
  scene.add(top)

  // the front of the step: a short wooden curve facing the rostrum
  const side = new THREE.Mesh(
    new THREE.CylinderGeometry(edge, edge, tierHeight, 96, 1, true, -1.9, 3.8),
    tierSideMaterial
  )
  side.position.set(center.x, height - tierHeight / 2, center.z)
  scene.add(side)
})

// 7. KEYBOARD - remember which keys are held down
const keys = {}
window.addEventListener('keydown', (e) => {
  // no walking while a pop-up is open (typing a country name would press W, A, S and D)
  if (popupOpen()) return
  keys[e.key.toLowerCase()] = true
})
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false })

// 8. COLLISIONS - a list of boxes you can't walk through
const obstacles = []

// 9. A HELPER - make a box with a size, color and position in one line
function makeBox(width, height, depth, color, x, y, z) {
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({color: color})
  )
  box.position.set(x, y, z)
  box.castShadow = true
  box.receiveShadow = true
  scene.add(box)
  obstacles.push(new THREE.Box3().setFromObject(box))
  return box 
}

// 10. A STRIPE TEXTURE - draws one slat, then repeats it many times
function makeStripes(base, gap, repeat) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = gap
  ctx.fillRect(0, 0, 20, 64)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.set(repeat, 1)
  return texture
}

// 11. THE FRONT: blue wall. gold wall, emblem
makeBox(hallRadius * 2, 12, 0.5, '#1d3a6b', 0, 6, -16.5)
const goldWall = makeBox(10, 12, 0.4, 'white', 0, 6, -16)
goldWall.material.map = makeStripes('#e9c463', '#c49a3a', 40)
goldWall.material.emissive = new THREE.Color('#5a4010')

  const emblem = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.1, 48),
    new THREE.MeshStandardMaterial({ map: makeEmblem() })
)
  emblem.rotation.x = Math.PI / 2
  emblem.position.set(0, 8.5, -15.75)
  scene.add(emblem)

// MURALS - colorful abstract paintings on the front wall, left and right
function makeMural(palette) {
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 250
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#1b2f5a'
  ctx.fillRect(0, 0, 600, 250)

  // big soft shapes: circles placed along a sin wave, in the palette's colors
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = palette[i % palette.length]
    ctx.beginPath()
    ctx.arc(30 + i * 42, 125 + Math.sin(i * 1.7) * 70, 25 + (i * 37) % 45, 0, Math.PI * 2)
    ctx.fill()
  }

  // thick black curvy lines drawn over the top
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 7
  for (let line = 0; line < 3; line++) {
    ctx.beginPath()
    for (let x = 0; x <= 600; x += 10) {
      const y = 60 + line * 65 + Math.sin(x / 45 + line * 2) * 30
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const muralColors = [
  ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#ffffff'],
  ['#ffb703', '#219ebc', '#fb8500', '#8ecae6', '#ef476f']
]
for (const side of [-1, 1]) {
  const mural = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 5),
    new THREE.MeshStandardMaterial({ map: makeMural(muralColors[side === -1 ? 0 : 1]) })
  )
  mural.position.set(side * 19, 7.5, -16.2)
  scene.add(mural)
}

// a simple globe-and-branches design (not the official emblem)
function makeEmblem() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#e8d6a0'
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = '#8a6a25'
  ctx.lineWidth = 4

  // circles of the globe
  for (const r of [30, 55, 80]) {
    ctx.beginPath()
    ctx.arc(128, 128, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  // lines from the center, like a map seen from the North Pole
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(128, 128)
    ctx.lineTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a))
    ctx.stroke()
  }
  // two branches around the globe
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(128, 128, 105, Math.PI * 0.6, Math.PI * 1.4)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(128, 128, 105, -Math.PI * 0.4, Math.PI * 0.4)
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// 12. THE ROSTRUM: stepped green podium
makeBox(9, 0.6, 4.5, '#3d6f5c', 0, 0.3, -13.5)      // bottom step
makeBox(6, 0.6, 2.5, '#3d6f5c', 0, 0.9, -14.5)      // top step
makeBox(4.5, 1.1, 0.8, '#2a4d40', 0, 1.75, -14.8)   // President's desk
makeBox(0.9, 1.2, 0.6, '#2a4d40', 0, 1.2, -11.9)    // speaker's lectern

// the President and two officials sit behind the high desk
for (const x of [-1.3, 0, 1.3]) {
  const official = makePerson(true)
  official.position.set(x, 1.2, -15.35)
  scene.add(official)
}

// a speaker stands at the lectern, facing the delegates
const speaker = makePerson(false)
speaker.position.set(0, 0.6, -12.55)
scene.add(speaker)

// FLAGS - drawn on a canvas, then waving with sin
const flags = []   // every flag's cloth, so the animation loop can wave it

function drawFlag(flag) {
  const canvas = document.createElement('canvas')
  canvas.width = 120
  canvas.height = 80
  const ctx = canvas.getContext('2d')

  // stripes: side by side (vertical) or on top of each other
  const n = flag.stripes.length
  flag.stripes.forEach((color, i) => {
    ctx.fillStyle = color
    if (flag.vertical) ctx.fillRect(i * 120 / n, 0, 120 / n + 1, 80)
    else ctx.fillRect(0, i * 80 / n, 120, 80 / n + 1)
  })

  // a circle in the middle (like Japan's flag)
  if (flag.circle) {
    ctx.fillStyle = flag.circle
    ctx.beginPath()
    ctx.arc(60, 40, 24, 0, Math.PI * 2)
    ctx.fill()
  }

  // Türkiye: a white crescent and star
  if (flag.crescent) {
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.arc(46, 40, 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = flag.stripes[0]
    ctx.beginPath()
    ctx.arc(51, 40, 16, 0, Math.PI * 2)
    ctx.fill()
    drawStar(ctx, 74, 40, 9)
  }

  // the UN flag: white globe circles on light blue (simplified)
  if (flag.globe) {
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2.5
    for (const r of [8, 15, 22]) {
      ctx.beginPath()
      ctx.arc(60, 40, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(60, 40, 30, Math.PI * 0.6, Math.PI * 1.4)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(60, 40, 30, -Math.PI * 0.4, Math.PI * 0.4)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// a five-pointed star: points alternate between far (outer) and near (inner)
function drawStar(ctx, x, y, size) {
  ctx.fillStyle = 'white'
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.4
    const a = (i / 10) * Math.PI * 2
    ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
  }
  ctx.fill()
}

const poleMaterial = new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 0.6, roughness: 0.3 })

function makeFlag(x, z, flag) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.6), poleMaterial)
  const ground = floorHeight(x, z)   // the floor may be a step higher here
  pole.position.set(x, ground + 2.3, z)
  pole.castShadow = true
  scene.add(pole)

  // 15 slices across, so the cloth can bend into a wave
  const geometry = new THREE.PlaneGeometry(1.5, 1, 15, 1)
  geometry.translate(0.75, 0, 0)   // move it so its left edge touches the pole
  const cloth = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ map: drawFlag(flag), side: THREE.DoubleSide })
  )
  cloth.position.set(x, ground + 3.95, z)
  scene.add(cloth)
  flags.push(cloth)

  // a thin invisible box so you can't walk through the pole
  obstacles.push(new THREE.Box3(
    new THREE.Vector3(x - 0.15, 0, z - 0.15),
    new THREE.Vector3(x + 0.15, 4.6, z + 0.15)
  ))
}

const countryFlags = [
  { stripes: ['#E30A17'], crescent: true },                              // Türkiye
  { stripes: ['#FF0000', '#FFFFFF'] },                                   // Indonesia
  { stripes: ['#0055A4', '#FFFFFF', '#EF4135'], vertical: true },        // France
  { stripes: ['#FFFFFF'], circle: '#BC002D' },                           // Japan
  { stripes: ['#008751', '#FFFFFF', '#008751'], vertical: true },        // Nigeria
  { stripes: ['#000000', '#DD0000', '#FFCE00'] },                        // Germany
  { stripes: ['#009246', '#FFFFFF', '#CE2B37'], vertical: true },        // Italy
  { stripes: ['#0057B7', '#FFD700'] },                                   // Ukraine
  { stripes: ['#169B62', '#FFFFFF', '#FF883E'], vertical: true },        // Ireland
  { stripes: ['#AE1C28', '#FFFFFF', '#21468B'] },                        // Netherlands
  { stripes: ['#FFFFFF', '#DC143C'] },                                   // Poland
  { stripes: ['#000000', '#FDDA24', '#EF3340'], vertical: true }         // Belgium
]

// six flags on each side of the hall's front, and a UN flag by the rostrum
countryFlags.forEach((flag, i) => {
  const side = i % 2 === 0 ? -1 : 1               // even = left, odd = right
  const x = side * (11 + Math.floor(i / 2) * 2.4)
  makeFlag(x, -15.2, flag)
})
for (const side of [-1, 1]) {
  makeFlag(side * 5.2, -15.4, { stripes: ['#5b92e5'], globe: true })
}

// 13. TWO BIG SCREENS - showing what's happening in the hall
for (const side of [-1, 1]) {
  makeBox(4, 2.5, 0.2, '#0b0f18', side * 8, 7.5, -15.9)
  const picture = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.3),
    new THREE.MeshBasicMaterial({ map: makeScreen() })
  )
  picture.position.set(side * 8, 7.5, -15.79)
  scene.add(picture)
}

function makeScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = 380
  canvas.height = 230
  const ctx = canvas.getContext('2d')

  // a gradient: dark blue at the top, lighter blue at the bottom
  const gradient = ctx.createLinearGradient(0, 0, 0, 230)
  gradient.addColorStop(0, '#0e1f45')
  gradient.addColorStop(1, '#1f4f8f')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 380, 230)

  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.font = 'bold 34px sans-serif'
  ctx.fillText('GENERAL ASSEMBLY', 190, 95)
  ctx.font = '24px sans-serif'
  ctx.fillText('Genel Kurul', 190, 130)
  ctx.fillStyle = '#e9c463'
  ctx.font = '18px sans-serif'
  ctx.fillText('● Plenary meeting in progress', 190, 185)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// 14. THE CURVED WALL - built from three rings stacked on top of each other
function makeCurvedPart(bottom, height, material) {
    const part = new THREE.Mesh(
    new THREE.CylinderGeometry(hallRadius, hallRadius, height, 96, 1, true, -1.9, 3.8),
    material
  )
  part.position.set(0, bottom + height / 2, -12)
  part.receiveShadow = true
  scene.add(part)
}

// a window texture: dark glass inside a wooden frame
function makeWindows() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#8a6430'
  ctx.fillRect(0, 0, 128, 64)
  ctx.fillStyle = '#16202c'
  ctx.fillRect(8, 10, 112, 44)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.set(70, 1)
  return texture
}

  makeCurvedPart(0, 3, new THREE.MeshStandardMaterial({ color: '#2a4a7a', side: THREE.BackSide }))
  makeCurvedPart(3, 1.6, new THREE.MeshStandardMaterial({ map: makeWindows(), side: THREE.BackSide }))
  makeCurvedPart(4.6, 7.4, new THREE.MeshStandardMaterial({ map: makeStripes('#c08a42', '#7a5424', 260), side: THREE.BackSide }))

// 15. THE CEILING AND THE DOME OF LIGHTS
const ceiling = new THREE.Mesh(
  new THREE.CircleGeometry(hallRadius + 1, 64),
  new THREE.MeshBasicMaterial({ color: '#a8916a', side: THREE.DoubleSide })
)
ceiling.rotation.x = Math.PI / 2
ceiling.position.set(0, 12, -12)
scene.add(ceiling)

const dome = new THREE.Mesh(
  new THREE.CircleGeometry(7, 64),
  new THREE.MeshBasicMaterial({ color: '#0f1d3d', side: THREE.DoubleSide })
)
dome.rotation.x = Math.PI / 2
dome.position.set(0, 11.95, -10)
scene.add(dome)

// little lights in circles: sin and cos again!
const bulb = new THREE.SphereGeometry(0.09, 8, 8)
const bulbMaterial = new THREE.MeshBasicMaterial({ color: '#fff6d8' })
for (const r of [2.5, 4, 5.5, 6.8, 10, 14, 18, 22, 26, 29]) {
  const count = Math.round(r * 5)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const light = new THREE.Mesh(bulb, bulbMaterial)
    light.position.set(r * Math.sin(a), 11.9, -10 + r * Math.cos(a))
    scene.add(light)
  }
}

// 16. DESK RECIPE - a long desk with three chairs behind it
const desks = []   // every desk's position and turn, used for collisions
const woodMaterial = new THREE.MeshStandardMaterial({ color: '#c99a55' })
const deskTopMaterial = new THREE.MeshStandardMaterial({ color: '#a9cf94' })
const chairMaterial = new THREE.MeshStandardMaterial({ color: '#c8a87c' })

function makeDesk(x, z, angle, reserved = false) {
  const desk = new THREE.Group()

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 0.5), woodMaterial)
  body.position.y = 0.375
  desk.add(body)

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 0.65), deskTopMaterial)
  top.position.set(0, 0.78, 0.05)
  desk.add(top)

  for (const side of [-0.75, 0, 0.75]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.5), chairMaterial)
    seat.position.set(side, 0.45, 0.7)
    desk.add(seat)

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.08), chairMaterial)
    back.position.set(side, 0.8, 0.95)
    desk.add(back)

    // 9 out of 10 chairs have a delegate sitting in them (your own desk stays free)
    if (!reserved && Math.random() < 0.9) {
      const delegate = makePerson(true)
      delegate.position.set(side, 0, 0.68)
      delegate.rotation.y = Math.PI   // face the desk and the rostrum
      desk.add(delegate)
    }
  }

  desk.traverse((part) => { part.castShadow = true })
  desk.position.set(x, floorHeight(x, z), z)
  desk.rotation.y = angle
  scene.add(desk)
  desks.push({ x, z, angle })   // remember where it is, for collisions
  return desk
}

// 17. ROWS OF DESKS IN CURVES
const myRow = 2        // which row your own desk is in (0 = closest to the rostrum, 5 = the back)
const myPlace = 5      // which desk in that row, counted from the left
let myDesk = null      // your own desk, filled in below

for (let row = 0; row < 6; row++) {
  const radius = 7 + row * 3.2                       // 3.2 between rows: room to walk
  const count = Math.floor(radius * 2.2 / 3.8) + 1   // about 3.8 per desk: gaps between desks

  for (let i = 0; i < count; i++) {
    const angle = -1.1 + (i / (count - 1)) * 2.2
    if (Math.abs(radius * Math.sin(angle)) < 2.6) continue   // leave the middle aisle empty

    const x = center.x + radius * Math.sin(angle)
    const z = center.z + radius * Math.cos(angle)
    const isMine = row === myRow && i === myPlace
    const desk = makeDesk(x, z, angle, isMine)
    if (isMine) myDesk = desk
  }
}

// YOUR SEAT - the placard, microphone and papers on your own desk
const placardCanvas = document.createElement('canvas')
placardCanvas.width = 1024
placardCanvas.height = 192
const placardTexture = new THREE.CanvasTexture(placardCanvas)
placardTexture.colorSpace = THREE.SRGBColorSpace
placardTexture.anisotropy = 8

// write a country's name on the placard: white letters on dark wood
function drawPlacard(name) {
  const ctx = placardCanvas.getContext('2d')
  ctx.fillStyle = '#3a2219'
  ctx.fillRect(0, 0, 1024, 192)
  ctx.strokeStyle = '#6d4534'
  ctx.lineWidth = 10
  ctx.strokeRect(5, 5, 1014, 182)
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let size = 124
  do {   // long names: make the letters smaller until they fit
    ctx.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`
    size -= 4
  } while (ctx.measureText(name).width > 930 && size > 30)
  ctx.fillText(name, 512, 102)
  placardTexture.needsUpdate = true
}

const placardWood = new THREE.MeshStandardMaterial({ color: '#3a2219' })
const placardFace = new THREE.MeshStandardMaterial({ map: placardTexture })
// a box has 6 sides: right, left, top, bottom, front, back. The name goes on the last two
const placard = new THREE.Mesh(
  new THREE.BoxGeometry(0.62, 0.116, 0.035),
  [placardWood, placardWood, placardWood, placardWood, placardFace, placardFace]
)
placard.position.set(-0.16, 0.868, -0.22)
myDesk.add(placard)

const paper = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.01, 0.2),
  new THREE.MeshStandardMaterial({ color: '#fbfaf4' })
)
paper.position.set(0, 0.818, 0.14)
myDesk.add(paper)

// the microphone: a thin bent stem with a dark tip and a red light
const micMaterial = new THREE.MeshStandardMaterial({ color: '#17181b' })
const micCurve = new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(-0.52, 0.81, -0.1),
  new THREE.Vector3(-0.5, 1.08, -0.08),
  new THREE.Vector3(-0.32, 1.13, 0.12)
)
myDesk.add(new THREE.Mesh(new THREE.TubeGeometry(micCurve, 20, 0.008, 8), micMaterial))
const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), micMaterial)
micTip.position.set(-0.32, 1.13, 0.12)
myDesk.add(micTip)
const micLight = new THREE.Mesh(
  new THREE.TorusGeometry(0.018, 0.006, 8, 20),
  new THREE.MeshBasicMaterial({ color: '#ff3b30' })
)
micLight.position.set(-0.336, 1.127, 0.1)
myDesk.add(micLight)

// turn a place at your desk into a place in the hall
// (side = left/right, up = height, back = how far behind the desk; minus = in front of it)
myDesk.updateMatrixWorld()
function atMyDesk(side, up, back) {
  return myDesk.localToWorld(new THREE.Vector3(side, up, back))
}

// a gold arrow and ring show where your seat is
const myChair = atMyDesk(0, 0, 0.7)     // your chair
const seatSpot = atMyDesk(0, 0, 1.95)   // where you stand when you get up
const goldMaterial = new THREE.MeshBasicMaterial({ color: '#ffc83d' })
const seatArrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 24), goldMaterial)
seatArrow.rotation.x = Math.PI   // point down
seatArrow.position.copy(atMyDesk(0, 2.1, 0.7))
scene.add(seatArrow)
const seatRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 32), goldMaterial)
seatRing.rotation.x = -Math.PI / 2
seatRing.position.set(seatSpot.x, floorHeight(seatSpot.x, seatSpot.z) + 0.03, seatSpot.z)
scene.add(seatRing)

// a soft light for photos of your character. It is off (0) the rest of the time
const photoLight = new THREE.PointLight('#fff3e0', 0, 8)
scene.add(photoLight)

// 18. CAN THE PLAYER STAND HERE?
function hitsSomething(x, z) {
  const playerBox = new THREE.Box3(
    new THREE.Vector3(x - 0.3, 0, z - 0.3),
    new THREE.Vector3(x + 0.3, 1.6, z + 0.3)
  )
  for (const obstacle of obstacles) {
    if (playerBox.intersectsBox(obstacle)) return true
  }

  // the desks are turned, so we "turn" the player's position into each desk's
  // own direction (sin and cos again!) and check against the desk's real size
  for (const desk of desks) {
    const dx = x - desk.x
    const dz = z - desk.z
    const along = dx * Math.cos(desk.angle) - dz * Math.sin(desk.angle)   // along the desk
    const across = dx * Math.sin(desk.angle) + dz * Math.cos(desk.angle)  // front to back
    if (Math.abs(along) < 1.45 && across > -0.55 && across < 1.3) return true
  }

  // the curved wall: are we too far from the hall's center?
  const dx = x - center.x
  const dz = z - center.z
  if (Math.sqrt(dx * dx + dz * dz) > hallRadius - 0.7) return true

  return false
}

// 19. WALKING STAFF - people who walk along paths by themselves
const guardMaterial = new THREE.MeshStandardMaterial({ color: '#15171c' })
const staffMaterial = new THREE.MeshStandardMaterial({ color: '#7fa7d9' })
const walkers = []

// points around part of a circle (sin and cos again!), for a curved path
function arcPath(radius, fromAngle, toAngle, steps) {
  const points = []
  for (let i = 0; i <= steps; i++) {
    const angle = fromAngle + (toAngle - fromAngle) * (i / steps)
    points.push({
      x: center.x + radius * Math.sin(angle),
      z: center.z + radius * Math.cos(angle)
    })
  }
  return points
}

function makeWalker(path, outfit, speed) {
  const person = makePerson(false, outfit)
  person.position.set(path[0].x, floorHeight(path[0].x, path[0].z), path[0].z)
  scene.add(person)
  // target = which point it's walking to; direction = 1 forwards, -1 backwards
  walkers.push({ person, path, target: 1, direction: 1, speed })
  return person
}

// security guards (with a cap) patrol the back of the hall
for (const start of [-1.5, 1.5]) {
  const guard = makeWalker(arcPath(26.5, start, -start, 16), guardMaterial, 0.025)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), guardMaterial)
  cap.position.y = 1.62
  guard.add(cap)
}

// staff walk down the middle aisle and in front of the rostrum
makeWalker([{ x: 0, z: 15 }, { x: 0, z: -8 }], staffMaterial, 0.03)
makeWalker(arcPath(5, -1.1, 1.1, 8), staffMaterial, 0.02)

// each frame: walk towards the target point; when it's reached, pick the next one
function updateWalkers(time) {
  for (const walker of walkers) {
    const person = walker.person
    const goal = walker.path[walker.target]
    const dx = goal.x - person.position.x
    const dz = goal.z - person.position.z
    const distance = Math.hypot(dx, dz)

    if (distance < 0.1) {
      // at the end of the path? turn around and walk back
      if (walker.target + walker.direction >= walker.path.length || walker.target + walker.direction < 0) {
        walker.direction = -walker.direction
      }
      walker.target += walker.direction
      continue
    }

    // a small step towards the goal, facing the way we go
    person.position.x += (dx / distance) * walker.speed
    person.position.z += (dz / distance) * walker.speed
    person.position.y = floorHeight(person.position.x, person.position.z)
    person.rotation.y = Math.atan2(dx, dz)

    // swing arms and legs, like the player
    const swing = Math.sin(time * 6 + walker.speed * 100) * 0.5
    const [leftArm, rightArm] = person.userData.arms
    const [leftLeg, rightLeg] = person.userData.legs
    leftLeg.rotation.x = swing
    rightLeg.rotation.x = -swing
    leftArm.rotation.x = -swing
    rightArm.rotation.x = swing
  }
}

// 20. INFO STATIONS - places where you can learn about the UN

// the info banners hang on the curved wall

// draw a board's title onto a picture (a "canvas") and turn it into a texture
function makeLabel(board) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = board.color
  ctx.fillRect(0, 0, 512, 320)

  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.font = 'bold 48px sans-serif'
  ctx.fillText(board.title.en, 256, 145, 470)
  ctx.font = '36px sans-serif'
  ctx.fillText(board.title.tr, 256, 215, 470)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeBoard(board) {
  const group = new THREE.Group()

  // the banner itself: a flat picture facing the middle of the hall
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.6),
    new THREE.MeshBasicMaterial({ map: makeLabel(board) })
  )
  banner.position.y = 3
  group.add(banner)

  // two thin cords it hangs from
  for (const side of [-1.8, 1.8]) {
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 7.7),
      new THREE.MeshBasicMaterial({ color: '#3a2a18' })
    )
    cord.position.set(side, 8.15, 0)
    group.add(cord)
  }

  // hang it on the curved wall, turned to face the middle
  group.position.set(
    center.x + (hallRadius - 0.2) * Math.sin(board.angle),
    0,
    center.z + (hallRadius - 0.2) * Math.cos(board.angle)
  )
  group.rotation.y = board.angle + Math.PI
  scene.add(group)

  // a station on the floor below the banner
  stations.push({
    x: center.x + (hallRadius - 3) * Math.sin(board.angle),
    z: center.z + (hallRadius - 3) * Math.cos(board.angle),
    color: board.color,
    title: board.title,
    text: board.text
  })
}

for (const board of boards) makeBoard(board)

// a glowing ring on the floor shows where each station is
for (const station of stations) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 0.8, 32),
    new THREE.MeshBasicMaterial({ color: station.color || '#4da3ff' })
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.set(station.x, floorHeight(station.x, station.z) + 0.02, station.z)
  scene.add(ring)
}

// 21. THE INFO PANEL
const prompt = document.querySelector('#prompt')
const panel = document.getElementById('panel')
const panelTitle = document.querySelector('#panel-title')
const panelText = document.querySelector('#panel-text')
const langButton = document.querySelector('#lang-button')
const closeButton = document.querySelector('#close-button')

let language = 'en'        // 'en' or 'tr'
let nearStation = null     // the station you are standing next to (or null)
let openStation = null     // the station whose panel is open (or null)

// is this a touch screen (phone or tablet)?
const isTouch = window.matchMedia('(pointer: coarse)').matches

const promptText = {
  en: isTouch ? 'Tap here to learn more' : 'Press E to learn more',
  tr: isTouch ? 'Daha fazlası için dokun' : 'Daha fazlası için E\'ye bas'
}

// which stations have you opened? A Set keeps each one only once
const visited = new Set()
const progress = document.querySelector('#progress')

function updateProgress() {
  const word = language === 'en' ? 'Discovered' : 'Keşfedilen'
  progress.textContent = `${word}: ${visited.size} / ${stations.length}`
}
updateProgress()

function showPanel(station) {
  openStation = station
  if (!visited.has(station)) playDing()   // only the first time you open it
  visited.add(station)
  updateProgress()
  panel.style.borderTopColor = station.color || '#3a75c4'
  panelTitle.textContent = station.title[language]
  panelText.textContent = station.text[language]
  panel.classList.remove('hidden')
}

function hidePanel() {
  openStation = null
  panel.classList.add('hidden')
}

window.addEventListener('keydown', (e) => {
  // Escape closes the character pop-up when you are only editing
  if (e.key === 'Escape' && playing && popupOpen()) {
    enterButton.click()
    return
  }
  if (popupOpen() || e.repeat) return
  if (seated) {
    if (e.key.toLowerCase() === 'e' || e.key === 'Escape') standUp()
    return
  }
  if (e.key.toLowerCase() === 'e') {
    if (nearSeat) sitDown()
    else if (nearStation) showPanel(nearStation)
  }
  if (e.key === 'Escape') hidePanel()
})
closeButton.addEventListener('click', hidePanel)
prompt.addEventListener('click', () => {
  if (nearSeat) sitDown()
  else if (nearStation) showPanel(nearStation)
})

langButton.addEventListener('click', () => {
  language = language === 'en' ? 'tr' : 'en'
  langButton.textContent = language === 'en' ? 'TR' : 'EN'
  if (openStation) showPanel(openStation)   // update the open panel too
  updateProgress()
  updateWelcome()   // update the welcome pop-up too
  updateSeatText()  // and the character pop-up, the placard and the photo buttons
  updateJumpButton()
  updateSoundButton()
})

// 22. PHONE JOYSTICK
const joystick = document.getElementById('joystick')
const knob = document.getElementById('joystick-knob')
const stick = { x: 0, y: 0 }   // how far the knob is pushed: -1 to 1 each way
let dragging = false

function moveKnob(e) {
  const rect = joystick.getBoundingClientRect()
  let dx = e.clientX - (rect.left + rect.width / 2)
  let dy = e.clientY - (rect.top + rect.height / 2)

  // keep the knob inside the circle
  const distance = Math.sqrt(dx * dx + dy * dy)
  const max = 45
  if (distance > max) {
    dx = dx / distance * max
    dy = dy / distance * max
  }

  knob.style.transform = `translate(${dx}px, ${dy}px)`
  stick.x = dx / max
  stick.y = dy / max
}

function releaseKnob() {
  dragging = false
  stick.x = 0
  stick.y = 0
  knob.style.transform = ''
}

joystick.addEventListener('pointerdown', (e) => {
  joystick.setPointerCapture(e.pointerId)
  dragging = true
  moveKnob(e)
})
joystick.addEventListener('pointermove', (e) => {
  if (dragging) moveKnob(e)
})
joystick.addEventListener('pointerup', releaseKnob)
joystick.addEventListener('pointercancel', releaseKnob)

// 23. JUMP - with the space bar or the jump button
const jumpPower = 0.13     // how fast you leave the floor: bigger = higher jump
const gravity = 0.007      // how strongly you're pulled back down each frame
let groundY = 0            // the height of the floor under the player
let jumpHeight = 0         // how far above the floor the player is
let jumpSpeed = 0          // moving up (+) or falling down (-)
let onGround = true

function jump() {
  if (!onGround || seated) return    // no jumping in mid-air or in your seat
  onGround = false
  jumpSpeed = jumpPower
  playTone(260, 520, 0.18, 0.15)   // a quick note going up
}

window.addEventListener('keydown', (e) => {
  if (e.key !== ' ' || popupOpen() || seated) return
  e.preventDefault()       // stop the space bar from also pressing a button on the page
  if (!e.repeat) jump()    // holding the key down counts as one jump
})

const jumpButton = document.getElementById('jump-button')
jumpButton.addEventListener('pointerdown', jump)

function updateJumpButton() {
  jumpButton.textContent = language === 'en' ? 'JUMP' : 'ZIPLA'
}
updateJumpButton()

// 24. LOOK AROUND - drag the screen with the mouse or a finger
let yaw = 0          // how far the camera has turned around the player
let lookUp = 2.8     // how high the camera looks: bigger = look up
let lookPointer = null
let lastX = 0
let lastY = 0
const canvas = renderer.domElement

canvas.addEventListener('pointerdown', (e) => {
  lookPointer = e.pointerId
  lastX = e.clientX
  lastY = e.clientY
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== lookPointer) return
  if (seated) {
    // in the photo view, dragging moves the camera a little to the left or right
    photoTurn = Math.max(-0.55, Math.min(0.55, photoTurn - (e.clientX - lastX) * 0.004))
  } else {
    yaw -= (e.clientX - lastX) * 0.005
    lookUp -= (e.clientY - lastY) * 0.04
    lookUp = Math.max(-2, Math.min(16, lookUp))
  }
  lastX = e.clientX
  lastY = e.clientY
})
canvas.addEventListener('pointerup', () => { lookPointer = null })
canvas.addEventListener('pointercancel', () => { lookPointer = null })

// 25. THE WELCOME POP-UP
const welcomeBox = document.getElementById('welcome')
const welcomeTitle = document.querySelector('#welcome-title')
const welcomeText = document.querySelector('#welcome-text')
const startButton = document.querySelector('#start-button')

function updateWelcome() {
  welcomeTitle.textContent = welcome.title[language]
  welcomeText.textContent = welcome.text[language]
  startButton.textContent = welcome.button[language]
}
updateWelcome()

startButton.addEventListener('click', () => {
  welcomeBox.classList.add('hidden')
  characterBox.classList.remove('hidden')   // next: choose your character
  drawPreview()
  startSound()   // browsers only allow sound after a click, and this is one
})

// CHOOSE YOUR CHARACTER - suit, skin, hair and country
const suitChoices = [
  { color: '#1f2a44', en: 'Navy', tr: 'Lacivert' },
  { color: '#1b1c20', en: 'Black', tr: 'Siyah' },
  { color: '#6b7078', en: 'Gray', tr: 'Gri' },
  { color: '#6e1f2b', en: 'Burgundy', tr: 'Bordo' },
  { color: '#23513a', en: 'Green', tr: 'Yeşil' },
  { color: '#2f66b5', en: 'Blue', tr: 'Mavi' },
  { color: '#6a3f86', en: 'Purple', tr: 'Mor' },
  { color: '#cdb891', en: 'Beige', tr: 'Bej' }
]
const skinChoices = [
  { color: '#f6d3b8', en: 'Very light', tr: 'Çok açık' },
  { color: '#e8b98f', en: 'Light', tr: 'Açık' },
  { color: '#c68a5e', en: 'Medium', tr: 'Orta' },
  { color: '#a56a40', en: 'Tan', tr: 'Bronz' },
  { color: '#7b4a2c', en: 'Dark', tr: 'Koyu' },
  { color: '#5f3a27', en: 'Very dark', tr: 'Çok koyu' }
]
const styleChoices = [
  { style: 'short', en: 'Short hair', tr: 'Kısa saç' },
  { style: 'long', en: 'Long hair', tr: 'Uzun saç' },
  { style: 'curly', en: 'Curly hair', tr: 'Kıvırcık saç' },
  { style: 'bun', en: 'Bun', tr: 'Topuz' },
  { style: 'scarf', en: 'Headscarf', tr: 'Başörtüsü' },
  { style: 'bald', en: 'No hair', tr: 'Saçsız' }
]
const hairChoices = [
  { color: '#121011', en: 'Black', tr: 'Siyah' },
  { color: '#2b1d14', en: 'Dark brown', tr: 'Koyu kahverengi' },
  { color: '#6b4226', en: 'Brown', tr: 'Kahverengi' },
  { color: '#94401f', en: 'Red', tr: 'Kızıl' },
  { color: '#d0a75c', en: 'Blonde', tr: 'Sarı' },
  { color: '#b9b7b3', en: 'Gray', tr: 'Gri' }
]
const scarfChoices = [
  { color: '#eee3d0', en: 'Cream', tr: 'Krem' },
  { color: '#17181c', en: 'Black', tr: 'Siyah' },
  { color: '#24386b', en: 'Navy', tr: 'Lacivert' },
  { color: '#c98f94', en: 'Dusty pink', tr: 'Gül kurusu' },
  { color: '#7a2335', en: 'Burgundy', tr: 'Bordo' },
  { color: '#4f7a63', en: 'Green', tr: 'Yeşil' }
]
let myHair = hairChoices[1]
let myScarf = scarfChoices[0]
let myCountry = countries.find((country) => country.en === 'Türkiye')   // chosen at the start

let playing = false   // false until you enter the hall for the first time
const characterBox = document.getElementById('character')
const suitButtons = document.getElementById('suit-buttons')
const countrySelect = /** @type {HTMLSelectElement} */ (document.getElementById('country-select'))
const enterButton = document.getElementById('enter-button')
const preview = /** @type {HTMLCanvasElement} */ (document.getElementById('preview'))
const message = document.getElementById('message')

function popupOpen() {
  return !welcomeBox.classList.contains('hidden') || !characterBox.classList.contains('hidden')
}

// the country's name in big letters, in the chosen language (Turkish has its own İ)
function bigName() {
  return myCountry[language].toLocaleUpperCase(language)
}

// a row of round color buttons; onPick runs when you click one
function makeColorButtons(row, choices, chosen, onPick) {
  row.replaceChildren(...choices.map((choice) => {
    const button = document.createElement('button')
    button.style.background = choice.color
    button.title = choice[language]
    button.setAttribute('aria-label', choice[language])
    button.setAttribute('aria-pressed', String(choice === chosen))
    button.addEventListener('click', () => {
      for (const other of row.children) other.setAttribute('aria-pressed', String(other === button))
      onPick(choice)
      drawPreview()
    })
    return button
  }))
}

let mySuit = suitChoices[0]
let mySkin = skinChoices[2]
const skinButtons = document.getElementById('skin-buttons')
const hairButtons = document.getElementById('hair-buttons')
const styleSelect = /** @type {HTMLSelectElement} */ (document.getElementById('style-select'))

function setSkin(choice) {
  mySkin = choice
  skinMaterial.color.set(choice.color)   // neck, ears and hands
  const oldFace = /** @type {THREE.MeshStandardMaterial} */ (head.material)
  head.material = makeFace(choice.color, 1024)
  oldFace.map.dispose()
  oldFace.dispose()
}

// the last row of colors is for the hair, or for the headscarf if you wear one
function updateHairColors() {
  const scarf = myStyle === 'scarf'
  const chosen = scarf ? myScarf : myHair
  hairMaterial.color.set(chosen.color)
  document.getElementById('hair-label').textContent = seatText.hairColor[language]
  document.getElementById('hair-row').classList.toggle('unused', myStyle === 'bald')
  makeColorButtons(hairButtons, scarf ? scarfChoices : hairChoices, chosen, (choice) => {
    if (scarf) myScarf = choice
    else myHair = choice
    hairMaterial.color.set(choice.color)
  })
}

styleSelect.addEventListener('change', () => {
  myStyle = styleSelect.value
  buildHair(myStyle)
  updateHairColors()
  drawPreview()
})

// (re)make all the choices, with their names in the chosen language
function updateChoices() {
  makeColorButtons(suitButtons, suitChoices, mySuit, (choice) => {
    mySuit = choice
    suitMaterial.color.set(choice.color)
  })
  makeColorButtons(skinButtons, skinChoices, mySkin, setSkin)
  styleSelect.replaceChildren(...styleChoices.map((choice) => {
    const option = new Option(choice[language], choice.style)
    option.selected = choice.style === myStyle
    return option
  }))
  updateHairColors()
}

// fill the list of countries, in alphabetical order for the chosen language
function fillCountries() {
  const sorted = [...countries].sort((a, b) => a[language].localeCompare(b[language], language))
  countrySelect.replaceChildren(...sorted.map((country) => {
    const option = new Option(country[language], country.en)
    option.selected = country === myCountry
    return option
  }))
}
countrySelect.addEventListener('change', () => {
  myCountry = countries.find((country) => country.en === countrySelect.value)
  updateCountry()
})

// put the country's name everywhere it is shown
function updateCountry() {
  drawPlacard(bigName())
  document.getElementById('preview-placard').textContent = bigName()
  document.getElementById('photo-caption').textContent = photoCaption()
}
function photoCaption() {
  return seatText.caption[language].replace('{country}', myCountry[language])
}

// all the words of the character pop-up and the photo view
function updateSeatText() {
  document.getElementById('character-title').textContent = seatText.title[language]
  document.getElementById('name-label').textContent = seatText.name[language]
  document.getElementById('name-input').setAttribute('placeholder', seatText.username[language])
  document.getElementById('suit-label').textContent = seatText.suit[language]
  document.getElementById('country-label').textContent = seatText.country[language]
  enterButton.textContent = seatText[playing ? 'done' : 'enter'][language]
  document.getElementById('edit-button').title = seatText.edit[language]
  document.getElementById('edit-button').setAttribute('aria-label', seatText.edit[language])
  document.getElementById('stand-button').textContent = seatText.stand[language]
  document.getElementById('photo-button').textContent = seatText.photo[language]
  document.getElementById('skin-label').textContent = seatText.skin[language]
  document.getElementById('style-label').textContent = seatText.style[language]
  updateChoices()
  message.classList.add('hidden')
  fillCountries()
  updateCountry()
}
updateSeatText()

// the small picture of your character: take one photo of them and copy it into the pop-up
function drawPreview() {
  // on tall phone screens the picture is cut from a narrower part, so zoom out to match
  const zoom = Math.atan(Math.tan(12.5 * Math.PI / 180) / Math.min(1, camera.aspect)) * 360 / Math.PI
  const lens = new THREE.PerspectiveCamera(zoom, camera.aspect, 0.1, 100)
  // for the photo, stand still at the back of the hall. Afterwards everything goes back
  const limbs = [leftArm, rightArm, leftLeg, rightLeg]
  const before = {
    position: player.position.clone(),
    turn: player.rotation.y,
    limbs: limbs.map((limb) => limb.rotation.x),
    tag: nameTag.visible
  }
  const floorY = floorHeight(0, 12)
  player.position.set(0, floorY, 12)
  player.rotation.y = Math.PI
  for (const limb of limbs) limb.rotation.x = 0
  lens.position.set(0.5, floorY + 1.58, 9.7)
  lens.lookAt(0, floorY + 1.4, 12)
  photoLight.position.set(-0.8, floorY + 2.2, 10)
  photoLight.intensity = 9
  nameTag.visible = false
  for (const walker of walkers) walker.person.visible = false   // nobody walks through the photo
  renderer.render(scene, lens)
  for (const walker of walkers) walker.person.visible = true
  photoLight.intensity = 0
  player.position.copy(before.position)
  player.rotation.y = before.turn
  limbs.forEach((limb, i) => { limb.rotation.x = before.limbs[i] })
  nameTag.visible = before.tag

  const from = renderer.domElement
  const size = Math.min(from.width, from.height)
  const pen = preview.getContext('2d')
  pen.drawImage(from, (from.width - size) / 2, (from.height - size) / 2, size, size, 0, 0, preview.width, preview.height)
}

// the username box: pressing Enter does the same as the button
const nameInput = /** @type {HTMLInputElement} */ (document.getElementById('name-input'))
nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) enterButton.click()
})

enterButton.addEventListener('click', () => {
  nameInput.blur()   // closes the keyboard on phones
  drawNameTag(nameInput.value.trim())
  placeNameTag(tagSizeWalking, 2.4)
  characterBox.classList.add('hidden')
  if (playing) return   // you were only editing: no need for the hint again

  playing = true
  enterButton.textContent = seatText.done[language]   // from now on the button says "Done"
  message.textContent = seatText.hint[language].replace('{country}', myCountry[language])
  message.classList.remove('hidden')
  setTimeout(() => message.classList.add('hidden'), 7000)
})

// the edit button, top right: open the character pop-up again
const editButton = document.getElementById('edit-button')
editButton.addEventListener('click', () => {
  for (const key in keys) keys[key] = false   // stop walking
  releaseKnob()
  hidePanel()
  message.classList.add('hidden')
  characterBox.classList.remove('hidden')
  drawPreview()
})

// SITTING DOWN - and the close-up view for photos
let nearSeat = false    // are you standing next to your chair?
let seated = false      // are you sitting in it?
let sitTime = 0         // when you sat down, for the camera's move
let photoTurn = 0       // how far you dragged the camera around the desk
const cameraFrom = { position: new THREE.Vector3(), turn: new THREE.Quaternion(), fov: 75 }

function sitDown() {
  seated = true
  sitTime = performance.now()
  photoTurn = 0
  hidePanel()
  prompt.classList.add('hidden')
  message.classList.add('hidden')
  document.body.classList.add('seated')   // style.css hides the other buttons
  for (const key in keys) keys[key] = false
  releaseKnob()
  onGround = true
  jumpHeight = 0

  // on the chair, facing the rostrum, hands on the desk and legs under it
  player.position.copy(atMyDesk(0, -0.2, 0.62))
  player.rotation.y = myDesk.rotation.y + Math.PI
  leftLeg.rotation.x = rightLeg.rotation.x = -Math.PI / 2
  leftArm.rotation.set(-0.98, 0, 0.22)
  rightArm.rotation.set(-0.98, 0, -0.22)
  placeNameTag(tagSizePhoto, 0.6)
  seatArrow.visible = false
  seatRing.visible = false

  cameraFrom.position.copy(camera.position)
  cameraFrom.turn.copy(camera.quaternion)
  photoLight.position.copy(atMyDesk(-1, 2, -1.7))
  photoLight.intensity = 9
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))   // extra sharp for the photo
}

function standUp() {
  seated = false
  document.body.classList.remove('seated')
  player.position.set(seatSpot.x, 0, seatSpot.z)
  groundY = floorHeight(seatSpot.x, seatSpot.z)
  leftArm.rotation.z = rightArm.rotation.z = 0
  placeNameTag(tagSizeWalking, 2.4)
  seatArrow.visible = true
  seatRing.visible = true
  photoLight.intensity = 0
  camera.fov = 75
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(1)
}

// each frame while you sit: glide to a spot in front of your desk and zoom in
const photoDistance = 2.3   // how far the camera is from you: smaller = closer
function updatePhotoView() {
  const angle = 0.3 + photoTurn
  camera.position.copy(atMyDesk(Math.sin(angle) * photoDistance, 1.42, 0.45 - Math.cos(angle) * photoDistance))

  // on tall phone screens, zoom out until the whole placard fits
  const halfHeight = Math.max(0.74, 0.92 / camera.aspect)
  // and look up a bit there, so the picture shows less of the table
  const lookHigher = (halfHeight - 0.74) * 0.43
  camera.lookAt(atMyDesk(camera.aspect < 1 ? -0.12 : -0.06, 1.15 + lookHigher, 0.3))
  const fov = 2 * Math.atan(halfHeight / photoDistance) * 180 / Math.PI

  const t = Math.min(1, (performance.now() - sitTime) / 1200)
  const glide = t * t * (3 - 2 * t)   // start slowly, end slowly
  camera.position.lerpVectors(cameraFrom.position, camera.position.clone(), glide)
  camera.quaternion.slerpQuaternions(cameraFrom.turn, camera.quaternion.clone(), glide)
  camera.fov = cameraFrom.fov + (fov - cameraFrom.fov) * glide
  camera.updateProjectionMatrix()
}

document.getElementById('stand-button').addEventListener('click', standUp)

// save the photo: copy the game picture, write the caption on it, then share or download it
document.getElementById('photo-button').addEventListener('click', () => {
  renderer.render(scene, camera)
  const photo = document.createElement('canvas')
  photo.width = canvas.width
  photo.height = canvas.height
  const pen = photo.getContext('2d')
  pen.drawImage(canvas, 0, 0)
  const unit = canvas.width / canvas.clientWidth
  pen.font = `bold ${16 * unit}px sans-serif`
  pen.fillStyle = 'white'
  pen.shadowColor = 'rgba(0, 0, 0, 0.8)'
  pen.shadowBlur = 5 * unit
  pen.textBaseline = 'top'
  pen.fillText(photoCaption(), 20 * unit, 20 * unit, photo.width - 40 * unit)   // the last number: never wider than this

  photo.toBlob(async (blob) => {
    const file = new File([blob], 'my-un-seat.png', { type: 'image/png' })
    if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })   // phones: opens the share menu
      } catch (error) {
        if (error.name !== 'AbortError') downloadPhoto(blob)   // AbortError = they closed the menu
      }
    } else downloadPhoto(blob)
  }, 'image/png')
})

function downloadPhoto(blob) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'my-un-seat.png'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}

// 26. SOUND - every sound is made by the browser itself, no sound files needed
let audio = null           // the browser's sound machine; browsers only allow it after a click
let volumeKnob = null      // every sound goes through this, so one knob can mute them all
let noise = null           // two seconds of random "shhh", used for footsteps and chatter
let muted = false
const soundButton = document.getElementById('sound-button')

function startSound() {
  if (audio) return
  audio = new AudioContext()
  volumeKnob = audio.createGain()
  volumeKnob.gain.value = muted ? 0 : 1
  volumeKnob.connect(audio.destination)

  // noise is just a long list of random numbers between -1 and 1
  noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  startChatter()
}

// play one note that slides from one pitch to another and fades out
function playTone(from, to, seconds, volume, delay = 0) {
  if (!audio) return
  const start = audio.currentTime + delay
  const note = audio.createOscillator()
  const fade = audio.createGain()
  note.frequency.setValueAtTime(from, start)
  note.frequency.exponentialRampToValueAtTime(to, start + seconds)
  fade.gain.setValueAtTime(0, start)
  fade.gain.linearRampToValueAtTime(volume, start + 0.01)
  fade.gain.exponentialRampToValueAtTime(0.001, start + seconds)
  note.connect(fade).connect(volumeKnob)
  note.start(start)
  note.stop(start + seconds)
}

// a soft thud: a very short piece of noise with the high sounds removed
function playStep(volume) {
  if (!audio) return
  const now = audio.currentTime
  const thud = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const fade = audio.createGain()
  thud.buffer = noise
  filter.type = 'lowpass'
  filter.frequency.value = 350 + Math.random() * 150   // each step sounds a little different
  fade.gain.setValueAtTime(volume, now)
  fade.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
  thud.connect(filter).connect(fade).connect(volumeKnob)
  thud.start(now, Math.random(), 0.15)
}

// the ding for a new station: two notes, the second one higher
function playDing() {
  playTone(880, 880, 0.5, 0.18)
  playTone(1319, 1319, 0.9, 0.18, 0.12)
}

// quiet chatter: six "voices", each a band of noise that gets louder and softer
function startChatter() {
  for (let i = 0; i < 6; i++) {
    const voice = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    const loudness = audio.createGain()
    const wobble = audio.createOscillator()
    const wobbleSize = audio.createGain()
    voice.buffer = noise
    voice.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = 250 + i * 130    // low voices to high voices
    filter.Q.value = 5
    loudness.gain.value = 0.03
    wobble.frequency.value = 1.3 + i * 0.6    // how fast this voice "talks"
    wobbleSize.gain.value = 0.025
    wobble.connect(wobbleSize).connect(loudness.gain)
    voice.connect(filter).connect(loudness).connect(volumeKnob)
    voice.start(0, i * 0.3)
    wobble.start()
  }
}

function updateSoundButton() {
  soundButton.textContent = muted ? '🔇' : '🔊'
  const labels = language === 'en' ? ['Sound off', 'Sound on'] : ['Sesi kapat', 'Sesi aç']
  soundButton.setAttribute('aria-label', labels[muted ? 1 : 0])
}
updateSoundButton()

soundButton.addEventListener('click', () => {
  muted = !muted
  if (volumeKnob) volumeKnob.gain.value = muted ? 0 : 1
  updateSoundButton()
})

// go quiet when the player switches to another tab or app
document.addEventListener('visibilitychange', () => {
  if (!audio) return
  if (document.hidden) audio.suspend()
  else audio.resume()
})

// 27. MINIMAP - the hall seen from above, with the rostrum at the top
const minimap = /** @type {HTMLCanvasElement} */ (document.getElementById('minimap'))
const mapPen = minimap.getContext('2d')
const mapScale = minimap.width / (hallRadius * 2 + 2)   // pixels for each step in the hall

// turn a place in the hall into a place on the map
function toMap(x, z) {
  return { x: minimap.width / 2 + x * mapScale, y: (z + 17.5) * mapScale }
}

function drawDot(x, z, size, color) {
  const spot = toMap(x, z)
  mapPen.fillStyle = color
  mapPen.beginPath()
  mapPen.arc(spot.x, spot.y, size, 0, Math.PI * 2)
  mapPen.fill()
}

// the parts that never move are drawn once, on a second hidden canvas
const mapBackground = document.createElement('canvas')
mapBackground.width = minimap.width
mapBackground.height = minimap.height
function drawMapBackground() {
  const pen = mapBackground.getContext('2d')
  const middle = toMap(center.x, center.z)
  const front = toMap(0, -16.5).y

  // the floor: a circle, cut off straight at the front wall
  pen.beginPath()
  pen.rect(0, front, minimap.width, minimap.height)
  pen.clip()
  pen.fillStyle = '#4a8a66'
  pen.beginPath()
  pen.arc(middle.x, middle.y, hallRadius * mapScale, 0, Math.PI * 2)
  pen.fill()

  // the rostrum
  const corner = toMap(-4.5, -15.75)
  pen.fillStyle = '#e9c463'
  pen.fillRect(corner.x, corner.y, 9 * mapScale, 4.5 * mapScale)

  // the desks, each one turned the same way as in the hall
  pen.fillStyle = '#c99a55'
  for (const desk of desks) {
    const spot = toMap(desk.x, desk.z)
    pen.save()
    pen.translate(spot.x, spot.y)
    pen.rotate(-desk.angle)
    pen.fillRect(-1.15 * mapScale, -0.4 * mapScale, 2.3 * mapScale, 0.8 * mapScale)
    pen.restore()
  }
}
drawMapBackground()

function updateMinimap() {
  mapPen.clearRect(0, 0, minimap.width, minimap.height)
  mapPen.drawImage(mapBackground, 0, 0)

  // stations: big and yellow until you discover them, then small and dark
  for (const station of stations) {
    if (visited.has(station)) drawDot(station.x, station.z, 4, '#1d3a2c')
    else drawDot(station.x, station.z, 7, '#ffe14d')
  }

  // your seat: orange with a white edge
  drawDot(myDesk.position.x, myDesk.position.z, 9, 'white')
  drawDot(myDesk.position.x, myDesk.position.z, 6.5, '#f07c1f')

  // the player: a white arrow pointing where the camera looks
  const spot = toMap(player.position.x, player.position.z)
  mapPen.save()
  mapPen.translate(spot.x, spot.y)
  mapPen.rotate(-yaw)
  mapPen.fillStyle = 'white'
  mapPen.strokeStyle = '#c1121f'
  mapPen.lineWidth = 3
  mapPen.beginPath()
  mapPen.moveTo(0, -13)
  mapPen.lineTo(9, 10)
  mapPen.lineTo(0, 5)
  mapPen.lineTo(-9, 10)
  mapPen.closePath()
  mapPen.fill()
  mapPen.stroke()
  mapPen.restore()
}

// 28. KEEP THE PICTURE CORRECT WHEN THE WINDOW CHANGES SIZE (RESIZE)
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// 29. ANIMATION LOOP - runs about 60 times per second
function movePlayer() {
  const speed = keys['shift'] ? 0.12 : 0.05

  // which way does the player want to go? (forward/back and left/right)
  let forward = 0
  let sideways = 0
  if (keys['w'] || keys['arrowup'])    forward += 1
  if (keys['s'] || keys['arrowdown'])  forward -= 1
  if (keys['a'] || keys['arrowleft'])  sideways -= 1
  if (keys['d'] || keys['arrowright']) sideways += 1

  // the joystick adds to it too
  forward -= stick.y
  sideways += stick.x

  // turn that into a direction in the hall, matching where the camera looks
  const moveX = (sideways * Math.cos(yaw) - forward * Math.sin(yaw)) * speed
  const moveZ = (-sideways * Math.sin(yaw) - forward * Math.cos(yaw)) * speed

  // try moving sideways, then forward/back - only if nothing is in the way
  const newX = player.position.x + moveX
  if (!hitsSomething(newX, player.position.z)) player.position.x = newX

  const newZ = player.position.z + moveZ
  if (!hitsSomething(player.position.x, newZ)) player.position.z = newZ

  // stand on the floor: smoothly step up or down to its height
  groundY += (floorHeight(player.position.x, player.position.z) - groundY) * 0.3

  // jumping: gravity slows the way up, then pulls the player back down
  if (!onGround) {
    jumpHeight += jumpSpeed
    jumpSpeed -= gravity
    if (jumpHeight <= 0) {   // landed
      jumpHeight = 0
      onGround = true
      playStep(0.6)
    }
  }
  player.position.y = groundY + jumpHeight

  // turn to face the way we walk, and swing arms and legs
  const moving = moveX !== 0 || moveZ !== 0
  if (moving) {
    player.rotation.y = Math.atan2(moveX, moveZ)
    const stepsBefore = Math.floor(walkTime / Math.PI)
    walkTime += speed * 3
    // the legs swap sides every Math.PI, so that's when a foot lands
    if (onGround && Math.floor(walkTime / Math.PI) > stepsBefore) playStep(0.35)
  }
  const swing = moving ? Math.sin(walkTime) * 0.6 : 0
  leftLeg.rotation.x = swing
  rightLeg.rotation.x = -swing
  leftArm.rotation.x = -swing
  rightArm.rotation.x = swing

  // in the air: arms up, legs apart
  if (!onGround) {
    leftArm.rotation.x = -2.6
    rightArm.rotation.x = -2.6
    leftLeg.rotation.x = -0.5
    rightLeg.rotation.x = 0.4
  }

    // are we near an info station?
  nearStation = null
  for (const station of stations) {
    const dx = player.position.x - station.x
    const dz = player.position.z - station.z
    if (Math.sqrt(dx * dx + dz * dz) < 1.5) nearStation = station
  }

  // walked away? close the panel
  if (openStation && openStation !== nearStation) hidePanel()

  // are you next to your own chair? (from any side of the desk)
  nearSeat = Math.hypot(player.position.x - myChair.x, player.position.z - myChair.z) < 2.4

  // show the hint only when near your seat or a station, and the panel is closed
  if (popupOpen()) prompt.classList.add('hidden')
  else if (nearSeat) {
    prompt.textContent = seatText.sit[isTouch ? 'touch' : 'key'][language]
    prompt.classList.remove('hidden')
  } else if (nearStation && !openStation) {
    prompt.textContent = promptText[language]
    prompt.classList.remove('hidden')
  } else {
    prompt.classList.add('hidden')
  }
  
  
  // camera: 5 behind the player (in the direction of yaw), looking ahead
  const px = player.position.x
  const pz = player.position.z
  const py = groundY   // follow the floor, not the jump, so the view stays steady
  camera.position.set(px + 5 * Math.sin(yaw), py + 5.8, pz + 5 * Math.cos(yaw))
  camera.position.z = Math.max(-15.7, camera.position.z)   
  
  // don't go behind the front wall
  camera.lookAt(px - 6 * Math.sin(yaw), py + lookUp, pz - 6 * Math.cos(yaw))

}

function animate() {
  if (seated) updatePhotoView()
  else movePlayer()

  // wave the flags: each point of the cloth moves on a sin wave,
  // more the further it is from the pole (x = 0 at the pole)
  const time = performance.now() / 1000
  for (const cloth of flags) {
    const points = cloth.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i)
      points.setZ(i, Math.sin(x * 3 - time * 3 + cloth.position.x) * 0.12 * x)
    }
    points.needsUpdate = true
  }

  // the arrow above your seat bobs up and down
  seatArrow.position.y = myDesk.position.y + 2.1 + Math.sin(time * 3) * 0.12

  // the staff and guards walk their paths
  updateWalkers(time)

  // the speaker turns their head a little, as if talking to the room
  speaker.rotation.y = Math.sin(time * 0.7) * 0.35

  updateMinimap()

  renderer.render(scene, camera)
}
renderer.setAnimationLoop(animate)
