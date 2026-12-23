# GitHub Pages 部署指南

## 步骤 1：注册 GitHub 账号
1. 打开 https://github.com/signup
2. 填写用户名、邮箱、密码完成注册

## 步骤 2：创建新仓库
1. 登录后打开 https://github.com/new
2. Repository name 输入：`smart-civil-defense`
3. Visibility 选择：**Public**（公开，免费）
4. **不要勾选** "Add a README file"（我们会手动推送）
5. 点击 **Create repository**

## 步骤 3：获取 GitHub Token
1. 打开 https://github.com/settings/tokens/new
2. Note 填写：`deploy-token`
3. Expiration 选择：`No expiration`（永久有效）
4. 勾选权限：`repo` (完整的仓库访问权限)
5. 点击 **Generate token**
6. **复制生成的 Token**（只显示一次！）

## 步骤 4：运行部署脚本
在 PowerShell 终端中执行：

```powershell
cd "d:\项目跟进\2026人防演战平台项目\三系统综合解决方案\设计稿原型\react-app"
.\deploy-to-github.ps1 -Username "您的GitHub用户名" -Token "您的GitHub Token"
```

## 步骤 5：启用 GitHub Pages
1. 打开您的仓库页面：https://github.com/您的用户名/smart-civil-defense
2. 点击 **Settings** → **Pages**
3. Source 选择：**Deploy from a branch**
4. Branch 选择：`main`，文件夹选择：`/ (root)`
5. 点击 **Save**
6. 等待 1-2 分钟，页面会显示部署成功

## 步骤 6：获得永久地址
部署成功后，您的外网地址为：
```
https://您的用户名.github.io/smart-civil-defense/
```

---

## 一键部署脚本说明

运行 `deploy-to-github.ps1` 会自动：
1. 将 dist 目录初始化为 git 仓库
2. 添加所有文件并提交
3. 配置远程仓库地址
4. 推送到 GitHub
5. 提示您启用 GitHub Pages

如果推送失败，请检查：
- 用户名和 Token 是否正确
- 仓库是否已创建
- 网络连接是否正常