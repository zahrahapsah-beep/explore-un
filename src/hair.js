// HAIR - all the hairstyles and the headscarf
// Hair is made of many "locks": flat strands that get thinner and end in a point.
// x = left and right, y = up, z = to the front. The middle of the head is at y 1.6, its edge at 0.17
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// ---------- THINGS YOU CAN CHANGE ----------
const hairEnd = 1.02         // long hair: how low it reaches (1.4 = shoulders, 0.7 = waist)
const lockWidth = 0.05       // long hair: wider = smoother, thinner = more separate strands
const lockThickness = 0.013
const flickOut = 0.05        // short hair: how far the ends flick out
const curlSize = 0.03        // curly hair: how wide each curl is
const curlTurns = 4          // curly hair: how many times the longest curls go round
const bunSize = 1            // bun: 1.2 = bigger, 0.8 = smaller
const messy = 1              // men's hair: 0 = neat, 2 = very messy
const scarfFolds = 0.011     // headscarf: how deep the folds are
const scarfEnd = 1.13        // headscarf: how low it hangs in front

// ---------- TOOLS ----------
let parts = []       // the pieces of the hairstyle being made
let steps = 40       // high numbers are smoother, low numbers are faster to draw
let around = 12

// a number from 0 to 1 that looks random, but is the same every time
function random(i) {
  const n = Math.sin(i * 12.9898 + 4.1) * 43758.5453
  return n - Math.floor(n)
}

// give a piece its own shade (1 = normal, lower = darker), so you can see the separate strands
function addPart(shape, shade) {
  shape.deleteAttribute('uv')
  const count = shape.attributes.position.count
  shape.setAttribute('color', new THREE.Float32BufferAttribute(new Array(count * 3).fill(shade), 3))
  parts.push(shape)
}

// one lock of hair that follows a line of points
// tip: a low number gets thin early, a high number stays wide until the end
// axis: for curls, the [x, z] of the line that the curl goes round
function lock(points, width, thickness, { tip = 5, axis = null, detail = 1 } = {}) {
  const line = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const spots = []
  const triangles = []
  const count = Math.round(steps * detail)
  for (let i = 0; i <= count; i++) {
    const t = i / count
    const middle = line.getPoint(t)
    const along = line.getTangent(t)
    // "out" points away from the head, so the lock lies flat against it
    const out = axis
      ? new THREE.Vector3(middle.x - axis[0], 0, middle.z - axis[1])
      : new THREE.Vector3(middle.x, Math.max(0, middle.y - 1.6), middle.z)
    out.addScaledVector(along, -out.dot(along)).normalize()
    const across = new THREE.Vector3().crossVectors(along, out)
    const size = (0.55 + 0.45 * Math.min(1, t * 3)) * Math.pow(1 - Math.pow(t, tip), 0.8)
    for (let j = 0; j < around; j++) {
      const angle = (j / around) * Math.PI * 2
      const spot = middle.clone()
        .addScaledVector(across, Math.cos(angle) * width * size)
        .addScaledVector(out, Math.sin(angle) * thickness * (0.3 + 0.7 * size))
      spots.push(spot.x, spot.y, spot.z)
      if (i < count) {
        const a = i * around + j
        const b = i * around + (j + 1) % around
        triangles.push(a, b, a + around, b, b + around, a + around)
      }
    }
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3))
  shape.setIndex(triangles)
  shape.computeVertexNormals()
  addPart(shape, 0.75 + random(parts.length) * 0.6)
}

// the cap: a half ball under the locks, so you never see skin between them
function cap(tilt, shade = 0.6) {
  const shape = new THREE.SphereGeometry(0.18, steps, steps / 2, 0, Math.PI * 2, 0, Math.PI / 2)
  shape.rotateX(tilt)   // tip it back, so the face shows
  shape.translate(0, 1.62, 0)
  addPart(shape, shade)
}

// a direction from the middle of the head. turn: 0 = front, 90 = side, 180 = back. up: 90 = top
function direction(side, turn, up) {
  const a = turn * Math.PI / 180
  const b = up * Math.PI / 180
  return new THREE.Vector3(side * Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
}

// points that go over the head from one direction to another. puff = how much air is under the hair
function overHead(from, to, puff, size = 0.184, count = 5) {
  const points = []
  for (let k = 0; k <= count; k++) {
    const t = k / count
    const p = from.clone().lerp(to, t).normalize().multiplyScalar(size + puff * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.05)))
    points.push([p.x, 1.6 + p.y, p.z])
  }
  return points
}

// ---------- THE HAIRSTYLES ----------
function longHair() {
  cap(-0.95)
  for (const side of [-1, 1]) {
    // the back and sides: from the parting, over the head, and down behind the shoulders
    for (let i = 0; i < 9; i++) {
      const turn = (72 + i * 13) * Math.PI / 180       // 0 = front, 180 = straight back
      const layer = i % 2 ? 0.006 : 0                  // every other lock lies a bit higher
      const points = []
      const from = new THREE.Vector3(side * 0.03, 1, 0.35 - i * 0.1).normalize()
      const to = new THREE.Vector3(side * Math.sin(turn), -0.1, Math.cos(turn)).normalize()
      for (let k = 0; k <= 4; k++) {
        const p = from.clone().lerp(to, k / 4).normalize().multiplyScalar(0.186 + layer)
        points.push([p.x, 1.61 + p.y, p.z])
      }
      const x = side * Math.sin(turn)
      const z = Math.cos(turn) * 0.19
      const end = hairEnd + 0.09 * Math.sin(turn) + (i % 2) * 0.03
      points.push([x * 0.2, 1.48, Math.min(z, -0.05) - layer])
      points.push([x * 0.215, 1.38, Math.min(z, -0.175) - layer])
      points.push([x * 0.215, (1.38 + end) / 2, -0.185 - layer])
      points.push([x * 0.185, end, -0.175 - layer])
      lock(points, lockWidth, lockThickness)
    }
    // the front: swept to both sides of the face, one side longer than the other
    const longer = side < 0 ? 0.07 : 0
    const s = side
    // this one lies on the forehead and makes the hairline
    lock([[s * -0.004, 1.788, 0.03], [s * 0.03, 1.772, 0.087], [s * 0.078, 1.737, 0.112], [s * 0.128, 1.685, 0.108],
      [s * 0.166, 1.61, 0.075], [s * 0.183, 1.52, 0.05], [s * 0.18, 1.43, 0.02]], 0.04, 0.012)
    lock([[s * 0.004, 1.79, 0.05], [s * 0.05, 1.782, 0.095], [s * 0.115, 1.735, 0.115], [s * 0.168, 1.65, 0.095],
      [s * 0.19, 1.55, 0.085], [s * 0.185, 1.45, 0.125], [s * 0.165, 1.38 - longer / 2, 0.17], [s * 0.125, 1.32 - longer, 0.18]], 0.042, 0.016)
    lock([[s * 0.004, 1.795, 0.03], [s * 0.07, 1.785, 0.06], [s * 0.14, 1.73, 0.07], [s * 0.187, 1.64, 0.05],
      [s * 0.203, 1.54, 0.045], [s * 0.205, 1.46, 0.09], [s * 0.2, 1.39 - longer / 2, 0.165], [s * 0.175, 1.33 - longer, 0.18]], 0.045, 0.016)
    lock([[s * 0.004, 1.797, 0.0], [s * 0.08, 1.785, 0.02], [s * 0.15, 1.73, 0.03], [s * 0.196, 1.63, 0.01],
      [s * 0.212, 1.53, 0], [s * 0.215, 1.45, -0.01], [s * 0.2, 1.39, -0.02], [s * 0.19, 1.36, -0.02]], 0.075, 0.014)
  }
}

// shoulder length: a middle parting, and ends that flick out
function shoulderHair() {
  cap(-0.95)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const under = i % 2                              // every other lock lies underneath
      const turn = 66 + i * 6.6
      const from = new THREE.Vector3(side * 0.05, 1, 0.45 - i * 0.05).normalize()
      const points = overHead(from, direction(side, turn, -2), 0.014 - under * 0.008, 0.188)
      const x = side * Math.sin(turn * Math.PI / 180)
      const z = Math.cos(turn * Math.PI / 180)
      const end = 1.4 + random(i) * 0.035 - (turn > 140 ? 0.05 : 0)
      points.push([x * 0.2, 1.52, z * 0.2])
      points.push([x * 0.2, end + 0.05, z * 0.2])
      const flick = 0.215 + flickOut * (0.4 + random(i + 40) * 0.9)
      points.push([x * flick, end, z * flick])
      lock(points, 0.032, 0.012, { tip: 7 })
    }
    const s = side
    // the front: swoops away from the face, over the cheek
    lock([[s * 0.004, 1.79, 0.05], [s * 0.05, 1.79, 0.1], [s * 0.115, 1.745, 0.122], [s * 0.168, 1.665, 0.105],
      [s * 0.196, 1.58, 0.085], [s * 0.215, 1.52, 0.07], [s * (0.215 + flickOut), 1.495, 0.06]], 0.04, 0.016, { tip: 6 })
    lock([[s * 0.004, 1.797, 0.03], [s * 0.065, 1.795, 0.07], [s * 0.14, 1.745, 0.08], [s * 0.19, 1.65, 0.06],
      [s * 0.21, 1.56, 0.045], [s * 0.225, 1.5, 0.035], [s * (0.23 + flickOut), 1.475, 0.03]], 0.045, 0.016, { tip: 6 })
    lock([[s * -0.004, 1.788, 0.03], [s * 0.03, 1.772, 0.087], [s * 0.078, 1.737, 0.112], [s * 0.128, 1.685, 0.108],
      [s * 0.166, 1.61, 0.075], [s * 0.185, 1.52, 0.06], [s * 0.19, 1.44, 0.07]], 0.04, 0.012)
    // a thin strand next to the face
    lock([[s * 0.02, 1.78, 0.09], [s * 0.1, 1.73, 0.13], [s * 0.15, 1.64, 0.115], [s * 0.16, 1.55, 0.115],
      [s * 0.155, 1.48, 0.13], [s * 0.13, 1.44, 0.15]], 0.014, 0.008, { tip: 3 })
  }
}

// one curl: a ribbon that goes round and round while it hangs down
function curl(x, z, top, bottom, size, turns, start) {
  const points = []
  const count = Math.round(turns * 8)
  for (let k = 0; k <= count; k++) {
    const t = k / count
    const a = start + t * turns * Math.PI * 2
    const r = size * (0.75 + 0.35 * t)
    points.push([x + Math.cos(a) * r, top + (bottom - top) * t, z + Math.sin(a) * r])
  }
  lock(points, 0.021, 0.004, { tip: 12, axis: [x, z], detail: turns * 0.45 })
}

// long curls that hang down like springs
function curlyHair() {
  cap(-0.85)
  for (const side of [-1, 1]) {
    // smooth hair on top, from the parting to where the curls begin
    for (let i = 0; i < 9; i++) {
      const from = new THREE.Vector3(side * 0.04, 1, 0.5 - i * 0.09).normalize()
      lock(overHead(from, direction(side, 50 + i * 16, 0), 0.02, 0.186), 0.045, 0.014, { tip: 8 })
    }
    // hair over the ears and the neck, under the curls
    for (let i = 0; i < 7; i++) {
      lock(overHead(direction(side, 72 + i * 17, 50), direction(side, 72 + i * 17, -38), 0.004, 0.182), 0.045, 0.01, { tip: 14 })
    }
    // short curls all over the head
    for (let i = 0; i < 24; i++) {
      const turn = 50 + (i % 8) * 18 + (i > 7 && i < 16 ? 9 : 0)
      const up = [20, 46, 0][Math.floor(i / 8)]
      const p = direction(side, turn, up).multiplyScalar(0.215)
      curl(p.x, p.z, 1.625 + p.y, 1.5 + p.y + random(i) * 0.03, curlSize * 0.9, 1.7, i * 2)
    }
    // the long ones: over the chest, on the shoulders and down the back
    const long = [[0.16, 0.185, 1.6, 1.2], [0.215, 0.13, 1.62, 1.44], [0.235, 0.04, 1.63, 1.43], [0.235, -0.06, 1.63, 1.43],
      [0.21, -0.17, 1.62, 1.22], [0.15, -0.205, 1.6, 1.14], [0.09, -0.21, 1.6, 1.1], [0.03, -0.215, 1.6, 1.06],
      [0.205, 0.19, 1.55, 1.27], [0.18, -0.225, 1.5, 1.17], [0.12, -0.235, 1.5, 1.12], [0.06, -0.24, 1.5, 1.08]]
    long.forEach(([x, z, top, bottom], i) => {
      curl(side * x, z, top, bottom + random(i + 9) * 0.03, curlSize, curlTurns * (top - bottom) / 0.5, i * 1.7)
    })
    // darker hair behind the curls, so you can't look through them
    for (let i = 0; i < 4; i++) {
      const x = side * (0.03 + i * 0.05)
      lock([[x, 1.66, -0.17], [x, 1.5, -0.18], [x, 1.35, -0.185], [x, 1.18, -0.18]], 0.04, 0.008)
    }
  }
}

// hair combed up into a big loose bun, with bangs and two curly strands on each side
function bunHair() {
  cap(-0.62)
  const top = new THREE.Vector3(0, 0.93, -0.37)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {   // combed up from the neck and the sides
      const turn = 72 + i * 12
      lock(overHead(direction(side, turn, turn < 100 ? -2 : -32), top, 0.004, 0.184), 0.036, 0.01, { tip: 12 })
    }
    // the bangs: [turn, up, width] of where each one ends
    const bangs = [[7, 27, 0.02], [17, 21, 0.026], [29, 17, 0.028], [41, 11, 0.03], [53, 2, 0.032], [64, -10, 0.032]]
    bangs.forEach(([turn, up, width], i) => {
      const from = new THREE.Vector3(side * 0.05, 1, 0.12).normalize()
      lock(overHead(from, direction(side, turn, up), 0.022, 0.183), width, 0.01, { tip: 4 })
    })
    lock(overHead(new THREE.Vector3(side * 0.02, 1, 0.1).normalize(), direction(side, 46, 6), 0.03, 0.186), 0.03, 0.012, { tip: 3 })
    // the curly strands in front of the ears
    for (let i = 0; i < 2; i++) {
      const points = [[side * 0.13, 1.7, 0.1 - i * 0.05], [side * 0.18, 1.62, 0.09 - i * 0.05]]
      for (let k = 0; k <= 12; k++) {
        const t = k / 12
        const wave = Math.sin(t * Math.PI * 4 + i) * 0.018 * (0.5 + t)
        points.push([side * (0.19 + i * 0.02 + wave), 1.56 - t * (0.24 - i * 0.12), 0.09 + t * (0.09 - i * 0.05) - i * 0.03])
      }
      lock(points, 0.013, 0.007, { tip: 3, detail: 1.5 })
    }
  }
  // the bun itself: a ball with thick loops around it
  const y = 1.795
  const ball = new THREE.SphereGeometry(0.085 * bunSize, steps, steps / 2)
  ball.scale(1.25, 0.9, 1)
  ball.translate(0, y, -0.07)
  addPart(ball, 0.6)
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2
    const lean = 0.5 + random(i) * 0.5
    const points = []
    for (let k = 0; k <= 6; k++) {     // from the bottom edge, up over the ball
      const b = -0.5 + (k / 6) * (1.7 + lean * 0.5)
      const r = (0.093 + random(i + 20) * 0.014) * bunSize
      const twist = a + k * 0.16
      points.push([Math.cos(twist) * Math.cos(b) * r * 1.28, y + Math.sin(b) * r * 0.95, -0.07 + Math.sin(twist) * Math.cos(b) * r])
    }
    lock(points, 0.032 * bunSize, 0.012, { tip: 6 })
  }
  for (const [x, lift, s] of [[0.1, 0.04, 1], [-0.11, 0.02, -1], [0.05, 0.08, 1], [-0.05, 0.075, -1]]) {   // loops that stick out
    lock([[x * 0.6, y + lift * 0.6, -0.04], [x * 1.1, y + lift + 0.03, -0.03], [x + s * 0.05, y + lift + 0.01, -0.03],
      [x + s * 0.045, y + lift - 0.045, -0.03], [x * 0.95, y + lift - 0.06, -0.03]], 0.013, 0.006, { tip: 6 })
  }
}

// men: longer messy hair with a middle parting
function partedHair() {
  cap(-0.62)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const under = i % 2
      const turn = 46 + i * 5.3
      const from = new THREE.Vector3(side * 0.05, 1, 0.62 - i * 0.035).normalize()
      const back = Math.max(0, (turn - 100) / 80)
      const up = -4 - back * 30 + (under ? 0 : 20) + (random(i) - 0.5) * 16 * messy
      const points = overHead(from, direction(side, turn, up), 0.03 + (under ? 0 : 0.016), 0.188)
      const p = direction(side, turn + 5, up - 9).multiplyScalar(0.2 + 0.03 * messy * random(i + 30))
      points.push([p.x, 1.6 + p.y, p.z])
      lock(points, 0.036, 0.013, { tip: 3 })
    }
    // the curtain at the front
    for (const [turn, up, width] of [[20, 34, 0.026], [31, 26, 0.03], [42, 14, 0.032], [52, 0, 0.032], [58, -14, 0.026]]) {
      const from = new THREE.Vector3(side * 0.03, 1, 0.62).normalize()
      lock(overHead(from, direction(side, turn, up), 0.034, 0.183), width, 0.013, { tip: 3 })
    }
    flyaways(side, 5)
  }
}

// men: fluffy hair that falls forward over the forehead
function fringeHair() {
  cap(-0.6)
  const middle = new THREE.Vector3(0.1, 1, 0.25).normalize()   // all the hair starts here
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 26; i++) {
      const n = i + layer * 50
      const turn = i * 360 / 26 + layer * 7 - 180                 // -180 to 180, with 0 at the front
      const front = Math.abs(turn) < 62
      const low = front ? 19 : Math.abs(turn) < 105 ? -10 : -36   // forehead, sides, neck
      const up = low + layer * 22 + (random(n) - 0.5) * 16 * messy
      const sweep = (turn < 12 ? -1 : 1) * (front ? 20 : 8)       // away from the parting
      const points = overHead(middle, direction(1, turn + sweep * 0.4, up + 8), 0.026 + layer * 0.02, 0.186)
      const far = 0.192 + 0.035 * messy * random(n + 80) * (front ? 0.5 : 1)
      const p = direction(1, turn + sweep, up - (front ? 2 : 6)).multiplyScalar(far)
      points.push([p.x, 1.6 + p.y, p.z])
      lock(points, 0.03 + random(n + 7) * 0.016, 0.014, { tip: 2.6 })
    }
  }
  // two long pieces over the forehead, with a small gap between them
  lock([[0.03, 1.785, 0.05], [0.0, 1.79, 0.11], [-0.05, 1.755, 0.158], [-0.1, 1.7, 0.158], [-0.145, 1.645, 0.125]], 0.034, 0.013, { tip: 2.6 })
  lock([[0.03, 1.785, 0.05], [0.055, 1.788, 0.11], [0.1, 1.75, 0.142], [0.142, 1.695, 0.122], [0.175, 1.65, 0.085]], 0.034, 0.013, { tip: 2.6 })
  lock([[0.03, 1.78, 0.06], [0.03, 1.765, 0.142], [0.02, 1.715, 0.168], [-0.012, 1.67, 0.178]], 0.018, 0.009, { tip: 2.4 })
  flyaways(-1, 4)
  flyaways(1, 4)
}

// thin strands that stick out
function flyaways(side, count) {
  for (let i = 0; i < count; i++) {
    const turn = 60 + i * 28 + random(i + side) * 14
    const up = 48 - i * 9
    const points = overHead(new THREE.Vector3(side * 0.05, 1, 0.1).normalize(), direction(side, turn, up), 0.03, 0.2, 3)
    for (const [more, size] of [[14, 0.222], [27, 0.228 + 0.022 * messy]]) {   // lift away from the head
      const p = direction(side, turn + more, up - more * 0.7).multiplyScalar(size)
      points.push([p.x, 1.6 + p.y, p.z])
    }
    if (messy > 0) lock(points, 0.017, 0.007, { tip: 3 })
  }
}

// men: very short hair
function shortHair() {
  cap(-0.45, 1)
}

// men: short curls, made of lots of small balls
function shortCurls() {
  for (let i = 0; i < 90; i++) {
    const up = 1 - (i / 89) * 1.35
    const turn = i * 2.4   // turning by 2.4 each time spreads them evenly
    const wide = Math.sqrt(1 - up * up)
    const x = Math.cos(turn) * wide
    const z = Math.sin(turn) * wide
    if (z > 0.1 && up < 0.62) continue   // keep the face free
    if (up < 0.1 && z > -0.25) continue  // and the ears
    const ball = new THREE.SphereGeometry(0.052, Math.max(7, around), Math.max(5, around - 2))
    ball.translate(x * 0.175, 1.61 + up * 0.175, z * 0.175)
    addPart(ball, 0.8 + random(i) * 0.4)
  }
}

// ---------- THE HEADSCARF ----------
// a cloth: "place" tells where every spot goes. a runs around the cloth, t from one edge to the other
function cloth(across, down, place) {
  const spots = []
  const shades = []   // darker inside the folds
  const triangles = []
  for (let i = 0; i <= down; i++) {
    for (let j = 0; j < across; j++) {
      const [x, y, z, shade] = place((j / across) * Math.PI * 2, i / down)
      spots.push(x, y, z)
      shades.push(shade, shade, shade)
      if (i < down) {
        const a = i * across + j
        const b = i * across + (j + 1) % across
        triangles.push(a, b, a + across, b, b + across, a + across)
      }
    }
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3))
  shape.setIndex(triangles)
  shape.computeVertexNormals()
  addPart(shape, 1)
  shape.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3))
}

// a soft fold: rises slowly and drops quickly, like real fabric
function fold(n) {
  const f = n - Math.floor(n)
  return f < 0.75 ? Math.sin(f / 0.75 * Math.PI / 2) : Math.cos((f - 0.75) / 0.25 * Math.PI / 2)
}

function headscarf() {
  // around the head, with an oval opening for the face
  cloth(steps * 2, steps, (a, t) => {
    const x = Math.sin(a)
    const y = Math.cos(a)
    const opening = 0.84 - 0.1 * Math.max(0, y) - 0.04 * Math.max(0, -y)
    const away = opening + (Math.PI - opening) * Math.pow(t, 1.15)
    const edge = Math.max(0, 1 - t * 14)                                  // the edge curls in to the face
    const f = fold(t * 6 + 0.3 * x)
    const folds = scarfFolds * 0.6 * f * Math.min(1, t * 6) * (1 - t)
    const r = 0.196 - edge * edge * 0.022 + folds
    const back = Math.max(0, -Math.cos(away))
    return [x * Math.sin(away) * r, 1.6 + y * Math.sin(away) * r * 1.03 - back * 0.02, Math.cos(away) * r * (1 + back * 0.08), 0.92 + 0.1 * f * (1 - t)]
  })
  // around the neck, over the shoulders and down the chest
  cloth(steps * 2, steps * 2, (a, t) => {
    const s = Math.sin(a)
    const c = Math.cos(a)
    const square = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.55)       // the shoulders are square
    const over = Math.min(1, t / 0.55)                                     // first half: from the chin to the shoulders
    const hang = Math.max(0, (t - 0.55) / 0.45)                            // second half: hanging down
    const wide = Math.pow(over, 1.6)
    const length = Math.pow(Math.max(0, (Math.abs(c) - 0.45) / 0.55), 0.7) * (c > 0 ? 1.4 - scarfEnd + s * 0.07 : 0.15)
    const f = fold(t * 6 + 0.55 * s + 0.15 * Math.sin(a * 2 + 1))
    const folds = scarfFolds * f * Math.min(1, t * 5)
    const narrow = 1 - 0.3 * hang * hang                                   // rounder at the bottom
    const x = ((0.165 * s) * (1 - wide) + square(s) * 0.215 * wide) * narrow
    const z = (0.155 * c + 0.012) * (1 - wide) + square(c) * 0.18 * wide
    const top = 1.515 - 0.055 * Math.max(0, c)                             // lower at the chin
    const y = top + (1.403 - top) * Math.pow(over, 1.5) - hang * length
    return [x + s * folds, y + folds * (1 - hang) * 0.6, z + c * folds, 0.78 + 0.26 * f]
  })
}

// ---------- MAKING A HAIRSTYLE ----------
const styles = {
  long: longHair, shoulder: shoulderHair, ringlets: curlyHair, bun: bunHair, scarf: headscarf,
  parted: partedHair, fringe: fringeHair, curly: shortCurls, short: shortHair
}

// makes the whole hairstyle as one shape. "simple" is for the people in the hall: faster to draw
export function makeHair(style, simple = false) {
  parts = []
  steps = simple ? 9 : 40
  around = simple ? 4 : 12
  styles[style]()
  const hair = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return hair
}
