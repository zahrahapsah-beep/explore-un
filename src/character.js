// CHARACTER - the hand-drawn faces, female and male (the hair is in hair.js)
import * as THREE from 'three'

// ---------- THE FACE ----------
// 0, 0 is the middle of the face and 100 is the edge of the head.
// Bigger x = further from the nose, bigger y = lower down.
const irisColor = '#8a7c6e'
const pupilColor = '#40332f'
const browColor = '#4a2c16'
const mouthColor = '#5a2c1c'
const blushColor = '235, 110, 115'   // red, green, blue
const blushStrength = 0.27           // 0 = no blush, 1 = very strong
const faceSize = 0.9                 // 1 = as big as in the drawing
const faceUp = 3                     // moves the whole face up

// only for the male face
const maleEyeSize = 0.92             // how wide the eyes are, compared to the female face
const maleEyeHeight = 0.78           // smaller = narrower, more serious eyes
const maleBrowThickness = 6.5

// gender is 'female' or 'male', size is how sharp the picture is
export function drawFace(skinColor, gender, size = 1024) {
  const male = gender === 'male'
  // on dark skin the eyebrows are darker and the mouth is lighter, so you can see them
  const dark = new THREE.Color(skinColor).getHSL({ h: 0, s: 0, l: 0 }).l < 0.12
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.scale(size / 1024, size / 1024)   // so every size uses the same numbers below
  ctx.translate(512, 512 - faceUp * 5.12)
  ctx.scale(5.12 * faceSize, 5.12 * faceSize)
  ctx.lineCap = ctx.lineJoin = 'round'

  // draw one half of the face, then the same thing mirrored
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    const brow = dark ? '#120a06' : browColor
    if (male) {
      ctx.save()
      ctx.translate(44, 0)                       // make the eye smaller around its own middle
      ctx.scale(maleEyeSize, maleEyeHeight)
      ctx.translate(-44, 0)
      drawEye(ctx, false)
      ctx.restore()
      drawMaleEyebrow(ctx, brow)
    } else {
      drawBlush(ctx)
      drawEye(ctx, true)
      drawEyebrow(ctx, brow)
    }
    ctx.restore()
  }

  ctx.strokeStyle = dark ? '#1c0e08' : '#6b3f2a'   // nose
  ctx.lineWidth = 1.7
  ctx.beginPath()
  if (male) {   // a bit wider and longer
    ctx.lineWidth = 2
    ctx.moveTo(-5, 27)
    ctx.bezierCurveTo(-3, 31.5, 3, 31.5, 5, 27)
  } else {
    ctx.moveTo(-2.8, 28)
    ctx.bezierCurveTo(-2.6, 20.5, 2.6, 20.5, 2.8, 28)
  }
  ctx.stroke()

  ctx.strokeStyle = dark ? '#c98574' : mouthColor  // the little sideways smile
  ctx.lineWidth = male ? 2.6 : 2
  ctx.beginPath()
  if (male) {
    ctx.moveTo(-20, 54)
    ctx.bezierCurveTo(-8, 56, 6, 56, 27, 48)
  } else {
    ctx.moveTo(-15, 55)
    ctx.bezierCurveTo(-5, 57, 4, 57, 27, 47)
  }
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

// the face picture is see-through, and lies on the front half of the head like a mask
// (detail: a high number is rounder, a low number is faster)
export function makeFaceShape(detail) {
  const shape = new THREE.SphereGeometry(0.1708, detail, detail * 0.75, 0, Math.PI)
  const spots = shape.attributes.position
  for (let i = 0; i < spots.count; i++) {
    shape.attributes.uv.setXY(i, 0.5 + spots.getX(i) / 0.3416, 0.5 + spots.getY(i) / 0.3416)
  }
  return shape
}

function drawBlush(ctx) {
  ctx.save()
  ctx.translate(53, 32)
  ctx.scale(1, 0.5)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 34)
  glow.addColorStop(0, `rgba(${blushColor}, ${blushStrength})`)
  glow.addColorStop(0.5, `rgba(${blushColor}, ${blushStrength * 0.75})`)
  glow.addColorStop(1, `rgba(${blushColor}, 0)`)
  ctx.fillStyle = glow
  ctx.fillRect(-34, -34, 68, 68)
  ctx.restore()
}

function eyeShape(ctx) {
  ctx.beginPath()
  ctx.moveTo(19, -2)                                // the corner near the nose
  ctx.bezierCurveTo(29, -13, 42, -18, 53, -17)      // upper eyelid
  ctx.bezierCurveTo(64, -16, 70, -10, 70, -2)
  ctx.bezierCurveTo(70, 12, 58, 20, 46, 20)         // lower eyelid
  ctx.bezierCurveTo(33, 20, 24, 10, 19, -2)
}

function drawLashes(ctx) {
  // eyelashes: x and y where it starts, x and y where it ends
  ctx.strokeStyle = 'rgba(25, 16, 12, 0.7)'
  ctx.lineWidth = 0.8
  for (let i = 0; i <= 13; i++) {
    const t = i / 13
    const x = 40 + t * 28
    const y = -17 + 9 * t * t * t
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 1 + t * 2, y - 4, x + 2 + t * 6, y - 5.5 - Math.sin(i * 2) * 0.8)
    ctx.stroke()
  }
  ctx.lineWidth = 0.55
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    ctx.beginPath()
    ctx.moveTo(48 + t * 19, 20 - 10 * t * t)
    ctx.lineTo(49.5 + t * 22, 23.5 - 10 * t * t)
    ctx.stroke()
  }
}

function drawEye(ctx, lashes) {
  if (lashes) drawLashes(ctx)

  ctx.save()
  eyeShape(ctx)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.clip()                                        // stay inside the eye from here
  ctx.beginPath()                                   // the big colored part
  ctx.ellipse(41, -5, 19.5, 17, 0, 0, Math.PI * 2)
  ctx.fillStyle = irisColor
  ctx.fill()
  const pupil = ctx.createRadialGradient(41, -4, 3, 41, -4, 13)
  pupil.addColorStop(0, pupilColor)
  pupil.addColorStop(0.65, pupilColor)
  pupil.addColorStop(1, 'rgba(64, 51, 47, 0)')
  ctx.fillStyle = pupil
  ctx.fillRect(20, -25, 42, 42)
  ctx.beginPath()
  ctx.ellipse(41, -5, 19.5, 17, 0, 0, Math.PI * 2)
  ctx.strokeStyle = '#15100e'
  ctx.lineWidth = 1.8
  ctx.stroke()
  const shade = ctx.createLinearGradient(0, -18, 0, -6)   // soft shadow under the eyelid
  shade.addColorStop(0, 'rgba(20, 12, 8, 0.45)')
  shade.addColorStop(1, 'rgba(20, 12, 8, 0)')
  ctx.fillStyle = shade
  ctx.fillRect(15, -20, 60, 16)
  ctx.restore()

  ctx.fillStyle = '#ffffff'                         // two shiny dots
  ctx.beginPath()
  ctx.arc(32.5, -3.5, 4.6, 0, Math.PI * 2)
  ctx.arc(41, -9, 2.8, 0, Math.PI * 2)
  ctx.fill()

  eyeShape(ctx)                                     // outline
  ctx.strokeStyle = '#15100e'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.beginPath()                                   // the upper eyelid is thicker
  ctx.moveTo(19, -2)
  ctx.bezierCurveTo(29, -13, 42, -18, 53, -17)
  ctx.bezierCurveTo(64, -16, 70, -10, 70, -2)
  ctx.lineWidth = 2.6
  ctx.stroke()
}

function drawEyebrow(ctx, color) {
  ctx.fillStyle = color
  ctx.globalAlpha = 0.8
  ctx.beginPath()
  ctx.moveTo(18, -21)
  ctx.bezierCurveTo(30, -29, 52, -36, 71, -21)      // top edge
  ctx.bezierCurveTo(54, -30, 36, -26, 19.5, -16.5)  // bottom edge
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = color                           // little hairs
  ctx.lineWidth = 0.6
  for (let i = 0; i < 26; i++) {
    const t = i / 26
    const x = 18 + t * 46
    const y = -18 - Math.sin(t * 2.6) * 10.5
    ctx.beginPath()
    ctx.moveTo(x, y + 2.2 * (1 - t))
    ctx.lineTo(x + 5, y - 3.6 + t * 2.6)
    ctx.stroke()
  }
}

// straighter, thicker and closer to the eye
function drawMaleEyebrow(ctx, color) {
  const thick = maleBrowThickness
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(16, -18)
  ctx.quadraticCurveTo(17, -18 - thick * 0.7, 21, -19 - thick * 0.6)
  ctx.bezierCurveTo(36, -23 - thick * 0.8, 54, -24 - thick * 0.8, 72, -17)   // top edge
  ctx.bezierCurveTo(56, -23, 38, -21, 16, -15)                             // bottom edge
  ctx.fill()
}
