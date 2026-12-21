# ImageUpscale

从 [ImageWA（www.imagewa.com）](https://www.imagewa.com/) 移植的浏览器超分实现。使用 UpscalerJS 和 ESRGAN Thick 的 2×、4× 模型，保留原实现的 64 像素分块和 8 像素填充。

## 运行

使用 Node.js 22.12+。

```sh
npm ci
npm run dev
```

打开终端显示的地址，选择 JPG、PNG 或 WebP 图片，选择倍率并下载 PNG。输入上限为 20 MB。输出上限为单边 4096 像素、总计 400 万像素。图片在浏览器内处理，模型文件由当前站点按需提供。

`npm run build` 生成静态目录 `dist/`，其中包含两个模型的权重。可以使用 `npm run preview` 预览构建产物。

`src/upscale.js` 中的 `upscaleImage(image, scale)` 接受已解码的 `HTMLImageElement` 和倍率 `2` 或 `4`，返回 PNG `Blob`。
