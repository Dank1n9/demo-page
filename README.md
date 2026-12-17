# demo-page

一个用于验证 **GitHub → Cloudflare Pages** 发布链路的小测试页。

- 预览：https://demo.pages.dev
- 自定义域名：https://demo.shiorko.dpdns.org

## 结构

| 文件 | 作用 |
|---|---|
| `index.html` | 页面结构（标题、状态卡片、交互测试台） |
| `style.css` | 深色玻璃质感样式 + 极光背景动画 |
| `app.js` | 实时时钟、浏览器环境探测、RTT 延迟检测、计数/复制/烟花交互 |

纯静态、零依赖、无外部请求（除了对自身的延迟探测）。
