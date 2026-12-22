# 从零发布星愿工坊到 GitHub Pages

本指南用公开项目仓库 `starwish` 举例。预期网页地址为 `https://你的用户名.github.io/starwish/`。仓库名和账户名都要换成实际值，最终地址以 GitHub 的 Pages 设置页为准。

## 1　先在本机确认文件

解压源码 ZIP，进入能直接看到 `index.html` 的目录。双击它，在浏览器试一次“雪人 → 爱心 → 播放 → 保存配置”。也可以在这个目录运行 `python -m http.server 8000 --bind 127.0.0.1`，然后访问 `http://127.0.0.1:8000/`，结束时按 Ctrl+C。

网站运行文件共 8 个，分别为 `index.html`、`style.css`、`art.js`、`scene.js`、`music.js`、`app.js`、`webm.js`、`export.js`。发布开源项目时把 README、LICENSE、预览图、示例和其他配套文件也一并提交。

只上传源码目录内的文件。不要上传 ZIP 本身、拆解报告、抖音源片、个人配置、照片、登录信息或密钥。GitHub 网页拖拽不会帮你执行本地的忽略规则。

## 2　创建空仓库

1. 登录 GitHub，打开 [创建仓库](https://github.com/new)。
2. Owner 选自己的账户，Repository name 填 `starwish`。
3. Description 可填“用一张图片生成圣诞树、爱心或自绘节日动画，可导出视频与离线贺卡”。
4. 选 **Public**，这样其他人可直接查看、下载并 Fork。源码已带说明、忽略规则和 MIT 许可，不要再初始化 README、.gitignore 或 License。
5. 点击 **Create repository**。接下来在 3A 和 3B 中任选一种。

## 3A　浏览器上传，适合第一次发布

1. 在空仓库页面点 **uploading an existing file**。若已有初始提交，使用 **Add file → Upload files**。
2. 打开本地源码文件夹，选中里面的文件并拖入网页。确认列表里是 `index.html`，没有额外的 `starwish/` 目录层级。若系统隐藏了 `.gitignore` 和 `.nojekyll`，可显示隐藏文件后补传。它们不参与页面绘制。
3. 提交说明填 `Release Starwish v1.0.0`，提交到主分支，点 **Commit changes**。记录实际主分支名，常见为 `main`。
4. 回到 Code 页，确认能直接看到入口、README 预览图和 LICENSE，然后跳到第 4 节。

## 3B　用 Git 推送，方便长期维护

在能看到 `index.html` 的目录打开终端。先运行 `git --version` 确认 Git 可用。把下方地址中的 `YOUR_NAME` 换为账户名，仓库名也要和网页上完全一致。

```powershell
git init -b main
git add .
git status --short
git commit -m "Release Starwish v1.0.0"
git remote add origin https://github.com/YOUR_NAME/starwish.git
git remote -v
git push -u origin main
```

- 执行提交前检查 `git status --short`。如误加私密文件，先运行 `git rm --cached -- 文件名` 将其移出暂存区，确认列表干净再继续。
- 首次提交若提示身份未知，可用 `git config user.name "你的署名"` 和 `git config user.email "你的提交邮箱"` 设置本仓库身份。邮箱可用 GitHub 的 Emails 页面给出的 noreply 地址。
- 按终端或浏览器提示完成 GitHub 授权。不要把令牌放进远程地址或源码。若提示 origin 已存在，先核对 `git remote -v`，地址错误时使用 `git remote set-url origin 正确地址`。
- 本机若出现连接本地代理失败，可先走 3A。也可先用 `git config --show-origin --get http.proxy` 在本机检查代理来源。仅在确定网络允许直连的情况下，单次运行 `git -c http.proxy= push -u origin main`，无需改写全局设置。
- 若远端已经有别的提交，先检出远程仓库，再将项目文件复制进去、审阅差异并提交。不要强制推送覆盖他人的修改。

## 4　开启 Pages

1. 在仓库页面打开 **Settings → Pages**。需要仓库的管理或维护权限。
2. 在 **Build and deployment** 下将 **Source** 设为 **Deploy from a branch**。
3. **Branch** 选刚才提交的分支（例 `main`），目录选 **/(root)**，点 **Save**。本项目不需要 npm、Actions 配置文件或额外服务器。
4. 打开仓库的 **Actions** 页检查 Pages 部署任务。任务通过后回到 **Settings → Pages**，点击 **Visit site**。不要把 Code 页地址当成编辑器地址。
5. 在仓库主页的 **About** 区域点齿轮，把网页地址填入 Website。可加 `christmas`、`canvas`、`github-pages` 和 `animation` 等主题。也可在 README 的标题下补上真实的在线体验链接。

## 5　上线验收

- 用无痕窗口打开 Pages 地址，再用手机浏览器打开。确认出现插画、铃声和导出控件，未登录用户也能访问。
- 播放到第 4.30 秒，确认灯带和祝福出现。点喇叭后从头听，切换角色和形状。
- 导入 `snow-heart.json`，生成 HTML 贺卡，断网后用浏览器打开。尝试导出 PNG 和视频。若设备不支持视频录制，可保存配置，在电脑上按 README 导出 MP4。
- 404 时检查 Pages 发布分支、目录、仓库名大小写与 Actions 部署结果。显示 README 时检查入口是否误放在二级目录。丢样式时核对 8 个运行文件及相对路径，避免把 `./style.css` 写成 `/style.css`。
- 修改未生效时确认新部署已成功，再用 Ctrl+F5 或无痕窗口检查。手机内嵌浏览器不支持下载时，改用系统浏览器。

## 6　更新、回退和发版本

网页上传者可以在仓库里编辑文件并提交。命令行用户可在修改、实测后执行以下操作，文件名按实际变更替换。

```powershell
git status --short
git add app.js scene.js
git commit -m "Update the festive scene"
git push
```

推送到发布分支后，Pages 会重新部署。需要撤销一条已发布的普通提交时，先用 `git log --oneline -5` 找到目标，再执行 `git revert 提交编号` 和 `git push`。首次上线验收通过后，可在 **Releases → Draft a new release** 选主分支，新建 `v1.0.0` 标签，写明支持的导出格式和已知限制，再发布。

维护者分享两个地址即可。Pages 地址供普通用户制作祝福，GitHub 仓库地址供开发者 Fork 和提交改动。若想公开一张特定贺卡，可把确认可公开的独立 HTML 命名为 `wish.html` 放到仓库根目录，部署后分享站点下的 `wish.html`。页面源码会包含所选照片，私人内容请直接发送给收件人。

## 官方参考

- [创建仓库](https://docs.github.com/en/repositories/creating-and-managing-repositories/quickstart-for-repositories)
- [推送现有本地项目](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
- [配置 GitHub Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
