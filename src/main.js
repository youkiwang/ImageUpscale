import { upscaleImage, withinBudget } from './upscale.js'
import './style.css'

const controls = document.querySelector('#controls')
const fileInput = document.querySelector('#file')
const scales = document.querySelector('#scales')
const run = document.querySelector('#run')
const source = document.querySelector('#source')
const output = document.querySelector('#output')
const sourceSize = document.querySelector('#source-size')
const outputSize = document.querySelector('#output-size')
const download = document.querySelector('#download')
const status = document.querySelector('#status')
const error = document.querySelector('#error')

let sourceUrl
let outputUrl
let file
let busy = false

function getScale() {
  return Number(scales.querySelector('input:checked').value)
}

function setError(message = '') {
  error.textContent = message
  error.hidden = !message
}

function resetOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl)
  outputUrl = undefined
  output.hidden = true
  output.removeAttribute('src')
  download.hidden = true
  download.removeAttribute('href')
  status.textContent = ''
  setError()
}

function updateControls() {
  const scale = getScale()
  const { naturalWidth: width, naturalHeight: height } = source
  const valid = file && withinBudget(width, height, scale)
  sourceSize.textContent = file ? `${width} × ${height} px` : ''
  outputSize.textContent = file ? `${width * scale} × ${height * scale} px` : ''
  if (file && !valid) setError('输出最长边须在 4096 像素以内，总像素须在 400 万以内。')
  fileInput.disabled = busy
  scales.disabled = busy
  run.disabled = busy || !valid
}

fileInput.addEventListener('change', async () => {
  const selected = fileInput.files[0]
  if (!selected || busy) return

  resetOutput()
  if (sourceUrl) URL.revokeObjectURL(sourceUrl)
  sourceUrl = undefined
  source.hidden = true
  source.removeAttribute('src')
  file = undefined
  if (selected.size > 20 * 1024 * 1024) {
    setError('请选择 20 MB 以内的图片。')
    updateControls()
    return
  }

  busy = true
  updateControls()
  try {
    const signature = new Uint8Array(await selected.slice(0, 12).arrayBuffer())
    const header = new TextDecoder().decode(signature)
    const isJpeg = signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff
    const isPng = signature[0] === 0x89 && header.slice(1, 4) === 'PNG'
    const isWebp = header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP'
    if (!isJpeg && !isPng && !isWebp) throw new Error('不支持的格式')

    sourceUrl = URL.createObjectURL(selected)
    source.src = sourceUrl
    await source.decode()
    source.hidden = false
    file = selected
  } catch {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl)
    sourceUrl = undefined
    source.removeAttribute('src')
    setError('无法读取图片。请选择有效的 JPG、PNG 或 WebP 文件。')
  } finally {
    busy = false
    updateControls()
  }
})

scales.addEventListener('change', () => {
  if (busy) return
  resetOutput()
  updateControls()
})

controls.addEventListener('submit', async event => {
  event.preventDefault()
  if (!file || busy || run.disabled) return

  const scale = getScale()
  resetOutput()
  busy = true
  updateControls()
  status.textContent = '正在加载模型…'
  try {
    const png = await upscaleImage(source, scale, () => {
      status.textContent = '正在放大图片…'
    })
    outputUrl = URL.createObjectURL(png)
    output.src = outputUrl
    output.hidden = false
    download.href = outputUrl
    download.download = `${file.name.replace(/\.[^.]+$/, '')}-${scale}x.png`
    download.hidden = false
    status.textContent = '放大完成'
  } catch (cause) {
    console.error(cause)
    status.textContent = ''
    setError('放大失败。请重试，或选择更小的图片。')
  } finally {
    busy = false
    updateControls()
  }
})
