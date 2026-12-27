PMS Explore v1.20 – v1.22

只改前端文件，不需要更新 SQL 或 PHP。

v1.20  首页先找地点；今日开放列表；按钮层级恢复；外出篇折叠
v1.21  所有学生页面都有底部导航；新生指南折叠；搜索直接打开答案
v1.22  卡片照片改用小图；跳转准确落在标题；iPhone 点输入框不再放大；
       链接分享有预览图；报修页的 PDF 组件在下载时才载入

更换照片
- 原图放在 photos/，卡片显示 photos/small/ 里的同名 .webp 小图，点开仍是原图。
- 用新文件名上传照片：自动显示原图，不需要其他步骤。
- 用旧文件名覆盖照片：请同时删除 photos/small/ 里的同名 .webp，
  否则卡片会继续显示旧照片。
- 从管理后台上传的照片不受影响。

分享预览图：icons/share-preview.jpg。
如果网址改变，请更新 index.html、community.html、campus.html 里的 og:url 和 og:image。
