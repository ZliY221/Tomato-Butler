# Tomato Butler / 专注流

一个运行在浏览器中的番茄钟与任务管理应用。它将专注、休息、待办任务和当天专注统计放在同一个轻量页面中，数据只保存在用户本机浏览器，不需要账号、数据库或后端服务。

## 功能

- 三种计时模式：默认 25 分钟专注、5 分钟短休息、15 分钟长休息。
- 开始、暂停、重置与倒计时圆环进度展示。
- 专注结束后使用浏览器 Web Audio API 播放提示音，可单独关闭声音。
- 任务清单：添加、选择当前专注任务、标记完成和删除任务。
- 每完成一个专注周期，自动累计该任务的番茄数。
- 今日面板统计完成的番茄钟数量和专注总分钟数。
- 设置面板可调整三种时长，并选择专注结束后是否自动开始短休息。
- 使用 LocalStorage 自动保存任务、设置、专注记录和声音偏好；刷新页面不会丢失数据。

## 技术栈

| 技术 | 用途 |
| --- | --- |
| [React 19](https://react.dev/) | 组件化构建界面，并使用 Hooks 管理计时器、任务与设置状态。 |
| [Vite 8](https://vite.dev/) | 本地开发服务器、模块转换、热更新（HMR）与生产打包。 |
| JavaScript（ES Modules） | 应用逻辑、时间计算、LocalStorage 数据读写。 |
| CSS | 响应式布局、卡片视觉、圆形计时进度和交互动效。 |
| Web Audio API | 在不依赖音频文件的情况下生成倒计时完成提示音。 |
| Web Storage API | 通过 `localStorage` 在当前浏览器本地持久化应用数据。 |
| Oxlint | 静态代码检查。 |

## 项目结构

```text
Tomato-Butler/
├─ src/
│  ├─ main.jsx       # React 入口：把 App 渲染到页面
│  ├─ App.jsx        # 番茄钟、任务、统计和设置逻辑
│  ├─ App.css        # 组件页面样式
│  └─ index.css      # 全局样式与字体配置
├─ public/           # 静态资源
├─ index.html        # 浏览器页面模板
├─ package.json      # 脚本和依赖声明
└─ vite.config.js    # Vite 配置
```

## 快速开始

### 前置条件

- 安装 [Node.js](https://nodejs.org/) 20 或更高版本。
- 建议使用 [Visual Studio Code](https://code.visualstudio.com/) 编辑项目。

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/ZliY221/Tomato-Butler.git

# 进入项目目录
cd Tomato-Butler

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

终端将显示一个本地地址，通常为 `http://localhost:5173/`。将它复制到浏览器地址栏，或按住 Ctrl 点击终端中的链接即可打开应用。

在 VS Code 中修改 `src/App.jsx` 或 CSS 文件并保存后，Vite 会通过热更新自动让浏览器显示最新结果，无需手动刷新。

### 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务器。 |
| `npm run build` | 生成可部署的生产版本，输出到 `dist/`。 |
| `npm run preview` | 本地预览已构建的 `dist/` 文件。 |
| `npm run lint` | 执行 Oxlint 静态检查。 |

停止开发服务器：在运行 `npm run dev` 的终端中按 `Ctrl + C`。

## 工作原理

1. `npm run dev` 会根据 `package.json` 中的 `dev: vite` 脚本启动 Vite。
2. Vite 在本机创建一个开发服务器（默认使用 5173 端口），浏览器访问 `http://127.0.0.1:5173/` 时会加载这个项目。
3. `src/main.jsx` 将 React 的 `App` 组件挂载到 `index.html` 中的 `#root` 元素。
4. `App.jsx` 以 `setInterval` 每秒减少剩余时间；计时完成后写入专注记录、更新任务番茄数并播放提示音。
5. 每当任务、设置或记录变化时，React 的 `useEffect` 将数据序列化保存到 `localStorage`。数据只存在当前浏览器和当前设备中。

`127.0.0.1`（或 `localhost`）代表“当前电脑”。开发服务器不公开到互联网，关闭终端后该本地地址便不可访问。

## 生产构建与部署

运行：

```bash
npm run build
```

Vite 会生成 `dist/` 目录，其中是浏览器可直接部署的静态文件。可将该目录部署到 GitHub Pages、Vercel、Netlify 或任意静态网站托管服务。

## 数据与隐私

本项目没有后端，也不会上传数据。任务和专注历史保存在浏览器的 LocalStorage 中。清除浏览器站点数据、使用无痕窗口或换用其他浏览器后，数据不会自动迁移。

## 开发说明

项目使用函数组件与 React Hooks：

- `useState` 保存 UI 状态、计时模式、任务和设置。
- `useEffect` 管理定时器、页面标题和 LocalStorage 同步。
- `useRef` 保存 Web Audio 上下文和计时完成回调，避免不必要地重建计时效果。
- `crypto.randomUUID()` 为任务和专注记录生成唯一标识。

欢迎基于此项目继续扩展，例如增加周报图表、任务优先级、导入导出数据或多设备同步。

## License

本项目仅供学习与个人使用。
