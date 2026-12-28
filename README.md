# PMS 校园探索 · PMS Campus Explorer

马来西亚 Politeknik Muadzam Shah（PMS）的新生校园指南。学生制作，三种语言，手机优先。

*A student-made campus guide for Politeknik Muadzam Shah: map, opening times, new-student guide and forum, in English, Bahasa Melayu and Chinese.*

*Panduan kampus buatan pelajar untuk Politeknik Muadzam Shah: peta, waktu buka, panduan pelajar baharu dan forum, dalam Bahasa Inggeris, Bahasa Melayu dan Bahasa Cina.*

**[打开网站](https://liaoyanyi659-hue.github.io/PMS-Campus_Guide/)**　|　**[3D 校园地图](https://liaoyanyi659-hue.github.io/map-pms-3d/)**

![网站画面：开场的 logo 与环形楼、夜晚的校园、校园地图、校园风景](docs/preview.webp)

> 学生项目，不是 PMS 官方网站。营业时间和地点位置请以现场公告为准。

## 有什么功能

- **校园地图**：搜索地点和服务，可以切换平面图、卫星图和 3D；每个地点都能在 3D 地图里看位置和路线
- **全站搜索**：输入 wifi、停车、失物这类常用词，直接带到答案
- **现在开着**：按时间表显示哪些地方在营业、几点关门，快关门时会提醒
- **新生指南**：报到准备、宿舍、网络与系统、学会，以及遇到问题找谁
- **校园生活**：食堂、购物、洗衣、运动、包裹，以及校外去处
- **论坛和失物招领**：登录后发帖、留言
- **校园资讯与活动**：公告和学会活动
- **设施报修**：填写后可以下载 PDF

开场画面会跟着马来西亚时间变成清晨、中午、傍晚或夜晚。

## 页面

| 文件 | 内容 |
| --- | --- |
| `index.html` | 首页：校园地图、新生指南、校园生活、认识 PMS |
| `community.html` | 论坛、失物招领 |
| `campus.html` | 校园资讯与活动 |
| `complaints.html` | 设施报修（需要登录） |
| `login.html`、`profile.html` | 登录、个人资料 |
| `admin.html` | 管理后台（只限管理员） |

## 在自己的电脑上打开

不需要安装或编译。在项目文件夹里执行：

```bash
python3 -m http.server 8000
```

然后用浏览器打开 `http://localhost:8000`。

登录、论坛、资讯、报修和管理后台要连接另外的后台服务，它的代码不在这个仓库，所以在自己的电脑上这些功能可能用不了。后台地址写在 `forum-config.js`。

## 想改内容，改哪里

| 想改什么 | 文件 |
| --- | --- |
| 地点名称、说明和位置 | `app.js` 的 `places` |
| 地图上的短名字 | `map-ui.js` 的 `mapNames` |
| 商店和服务的资料 | `life-data.js` |
| “现在开着”的时间表 | `enhancements.js` |
| 搜索的常用词 | `site-tools.js` 的 `topics` |
| 三种语言的文字 | `ui-copy.js`，每行顺序是英文、马来文、中文 |
| 颜色、字体、间距 | `look.css`，颜色在开头的 `:root` |
| 开场和光线切换的时间 | `campus-light.js`、`campus-opening.js` |
| 照片 | 原图在 `photos/`，卡片用的小图在 `photos/small/`，列表用的方形小图在 `photos/thumb/`，风景和开场在 `photos/scene/` |
| logo 和图标 | `icons/` |

改了 `.js` 或 `.css` 之后，请把页面里那个文件的 `?v=` 数字加大，访客才会看到新版。

## 发布

`main` 分支更新后，GitHub Pages 会自动发布，通常要等几分钟。

各版本改了什么，看 `README-v*.txt`，最新的是 [v1.28](README-v1.28.txt)。`Navigation-Only/` 是旧版文件，现在的网站没有用到。

## 使用的字体和工具

- 站酷小薇、Noto Sans：SIL Open Font License，授权文件在 `fonts/` 和 `vendor/`
- [pdf-lib](https://pdf-lib.js.org/)：MIT License，用来生成报修 PDF
- 开场画面和平面图来自 [PMS 3D 校园地图](https://liaoyanyi659-hue.github.io/map-pms-3d/)
