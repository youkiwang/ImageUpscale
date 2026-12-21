const loadModels = {
  2: () => import('@upscalerjs/esrgan-thick/2x'),
  4: () => import('@upscalerjs/esrgan-thick/4x'),
}

export function withinBudget(width, height, scale) {
  return Math.max(width, height) * scale <= 4096
    && width * height * scale ** 2 <= 4_000_000
}

export async function upscaleImage(image, scale, onModelReady) {
  if (scale !== 2 && scale !== 4) {
    throw new RangeError('放大倍率须为 2× 或 4×。')
  }
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error('请先解码原图。')
  }
  if (!withinBudget(image.naturalWidth, image.naturalHeight, scale)) {
    throw new RangeError('输出最长边须在 4096 像素以内，总像素须在 400 万以内。')
  }

  const [{ default: Upscaler }, { default: model }] = await Promise.all([
    import('upscaler'),
    loadModels[scale](),
  ])
  const path = new URL(`${import.meta.env.BASE_URL}models/x${scale}/model.json`, document.baseURI).href
  const upscaler = new Upscaler({ model: { ...model, path } })
  try {
    await upscaler.ready
    onModelReady?.()
    const dataUrl = await upscaler.upscale(image.currentSrc, { patchSize: 64, padding: 8 })
    const response = await fetch(dataUrl)
    return await response.blob()
  } finally {
    await upscaler.dispose().catch(() => {})
  }
}
