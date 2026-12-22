# 星愿工坊 · Starwish

用一张图做一份会亮灯的节日祝福。财神、雪人、招财猫，也可以换成你的照片。选择圣诞树、爱心、花环，或者在 7 × 7 格子里画出自己的图案。

![星愿工坊的桌面编辑界面](./preview.jpg)

**打开 `index.html` 即可使用。** 网页不需要安装、登录、密钥或后端。所有动画、图形和铃声均在本地生成。手机上建议打开部署后的网页。

[发布到 GitHub Pages](./DEPLOY.md) · [贡献指南](./CONTRIBUTING.md) · [MIT 许可证](./LICENSE)

## 做一份祝福

1. 选角色或上传一张不超过 16 MB 的 PNG、JPEG、WebP。透明背景图适合保留原轮廓，照片可勾选圆形裁切。图片会压到最长边 900 像素，居中取景。
2. 选形状和配色。点“自绘”可切换格子，点“只留中心”可从一个点重新画。点亮的格子按行从左到右出现。图案可替换为任意格子排列，暂不自动识别轮廓图。
3. 输入两行文字。主标题最多 20 个 UTF-16 单位，副标题最多 36 个，部分 emoji 会占多个单位。长文字会横向压缩，建议主标题控制在 12 个汉字内。
4. 编辑时预览停在点灯后的第 5 秒。点击画面或播放键从头看，回转箭头可重播，拖动进度条可定位。点击喇叭打开原创铃声，默认静音。
5. 按目的选择下列输出方式。刷新页面前保存配置，编辑器没有云端备份。

| 想做什么 | 操作 | 输出 |
| --- | --- | --- |
| 以后继续编辑 | 保存配置，再用导入配置恢复 | JSON，含当前选用的图片和声音开关 |
| 发给朋友单独观看 | 生成贺卡 | 独立 HTML，用浏览器打开。默认静音播放，有声卡可点击有声重播 |
| 发静态图 | 导出作品 → 保存点灯海报 | PNG，1080 × 1440 |
| 直接保存动画 | 导出作品 → 保存视频，保持标签页在前台 | 根据浏览器显示 MP4 或 WebM |
| 需要固定帧率 MP4 | 使用下方可选脚本 | 30 fps，364 帧，H.264，按配置添加 AAC |

**例子**　导入仓库中的 `snow-heart.json` 可看到“雪人 × 冰蓝爱心”。切换成招财猫、花环和莓红，改成“新年大吉”，可以复用同一份动画。

## 保存固定帧率 MP4（可选）

网页和 GitHub Pages 都无需安装 Python。仅离线渲染脚本使用 Python、Playwright 自带的 Chromium，以及带 libx264 的 FFmpeg。实测环境为 Windows、Python 3.13 和 Playwright 1.55。系统需有可显示中文的字体，跨系统字形会有差别。

先确保 `ffmpeg -version` 可用。Windows 可先运行 `winget install --id Gyan.FFmpeg -e`，安装完成后重新打开 PowerShell。在项目文件夹内运行以下命令。将自己保存的配置放到上一级目录，命名为 `my-card.json`。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe render.py --config ..\my-card.json --output ..\my-card.mp4
```

macOS 或 Linux 已装好 FFmpeg 后可用以下命令。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m playwright install chromium
.venv/bin/python render.py --config ../my-card.json --output ../my-card.mp4
```

省略 `--config` 会输出带铃声的默认财神树。指定配置时遵循配置的 `sound` 开关。加 `--mute` 可强制静音。文件已存在时换一个输出名。脚本逐帧处理，需要等待，安装完成后渲染阶段无需网络。

## 实现和二次开发

| 文件 | 用途 |
| --- | --- |
| `index.html`、`style.css` | 控件、弹窗、桌面和移动布局 |
| `art.js` | 3 个内置角色的 SVG 源码 |
| `scene.js` | 720 × 960 逻辑坐标、4 种形状、布灯、入场、星光和文案 |
| `music.js` | 原创铃声及播放控制 |
| `app.js` | 编辑、播放、上传、校验和配置序列化 |
| `export.js`、`webm.js` | 单文件贺卡、PNG、实时录制和可用时的 WebCodecs 逐帧 WebM 编码 |
| `render.py` | 可选的本地 MP4 生成器 |

从 0 起算，树形 11 个角色的入场帧为 `12, 21, 28, 42, 50, 57, 72, 76, 87, 101, 116`。第 129 帧统一点灯，最后一帧为 363。其他数量的排列在同一入场时间段内均匀分布。修改入场时间时同步调整 `music.js` 的铃音时间。若改总时长，还要修改进度条、播放器、贺卡和两种编码器。

实时录制的时长和帧率受浏览器、设备负载影响。WebM 模式优先尝试逐帧编码，失败则回退实时录制。导出按钮不可用时可下载配置后运行脚本。部分聊天应用会拦截 HTML 附件，分享视频或 PNG 兼容性更好。分享编辑器地址只会打开默认作品。

## 来源与使用范围

制作灵感来自抖音「心想事成。」的《财神专属圣诞树》（作品号 7710126920357237747）。用 [rea-video](https://github.com/JuneYaooo/rea-video) 辅助分析时间线。此仓库独立实现网页和动画，只包含本项目绘制的角色与合成的铃声，未打包原视频、原图、平台尾卡或原配乐。rea-video 仅用于前期分析，运行本项目无需安装它。

项目代码、内置绘图和铃声按 [MIT](./LICENSE) 发布。外部工具遵循各自的许可。请自行确认你上传、导出和分享的内容有相应使用权限。编辑器不把照片传给服务器，导出的贺卡、JSON 和媒体可能包含私人内容，发布仓库前务必检查。
