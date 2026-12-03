# Project EPS

Private encrypted project hosted via GitHub Pages (`/project_eps/`).

## 认证与加密机制

本项目复用 `jonathanzhuxh.github.io/private/` 的统一私人领域会话与公钥信封加密（`envelope.js`）：

1. 在私人领域 **Profile**（`/private/settings/`）点击 **Project EPS 密钥**，下载 `eps-key.json` 并上传到本仓库根目录。
2. 在私有仓库 `backup_obsidian` 配置 `PROJECT_EPS_TOKEN` Secret（需对本仓库有 `contents: write` 权限），并运行 **Sync Project EPS encrypted archive** 工作流，将加密密文发布为 `eps-data.enc.json`。
3. 打开 `/project_eps/` 时，浏览器验证同源私人领域会话后在本地解密并渲染内容。
