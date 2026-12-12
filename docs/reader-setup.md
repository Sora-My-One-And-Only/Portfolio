# Portfolio 互动与统计配置

## 先在本机试用

- 执行 `npm run preview:local`，双击 `build/reader/index.html`。保留同目录的所有资源。这个版本强制关闭两项外部数据服务，页脚的「閲覧データ / 本机统计」可以查看本机记录。它复制的作品和文章链接指向公开站点，部署新版后才能在公开站点直接打开详情。
- 开发时运行 `npm run dev`。访问 [作品集](http://localhost:3000/) 或 [统计面板](http://localhost:3000/?insights)。端口以终端输出为准。
- 浏览器、端口、文件打开方式不同，记录可能分开保存。清理站点数据会移除本地收藏和进度。浏览器限制存储时，操作仅在当前页面生效。
- 本机记录不会自动上传。仅接入 Cloudflare 时也不会上传点赞。两个服务可以独立启用。
- 运行 `npm run test:reader` 检查三语渲染、去重、收藏、续读、反馈撤销和请求失败处理。

## Supabase 收集匿名反馈与阅读数据

1. 在 [Supabase](https://supabase.com/dashboard) 新建一个独立的 Free 项目，保持 Data API 启用。保管好数据库密码，前端无需填写。
2. 打开 SQL Editor → New query，复制 [portfolio.sql](../supabase/portfolio.sql) 的全部内容，执行 Run。脚本创建独立的私有表、写入函数和管理员汇总函数。保留默认的 public API schema，不要公开 portfolio_private。
3. 打开 Authentication → Users → Add user，为自己创建一个已确认、可用邮箱和密码登录的用户，复制 User UID。这里的用户属于刚创建的项目。访客点赞无需登录。
4. 新建一条 SQL 查询，把占位符替换成上一步的 UID 并执行。只有加入该表的用户才能读取汇总。

```sql
insert into portfolio_private.owners (id)
values ('替换为你的用户UUID'::uuid)
on conflict do nothing;
```

5. 在项目的 Connect 窗口复制 Project URL 和 Publishable key。将以下两行追加到仓库根目录的 `.env.local`，保留原有游戏履历配置。不要提交此文件。

```dotenv
VITE_SUPABASE_URL=https://你的项目编号.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_替换为实际值
```

6. 重启 `npm run dev`。在[星际拓荒文章](http://localhost:3000/?analysis=outer-wilds&lang=zh)末尾点一次赞。应显示「反馈已更新」。打开[本机统计面板](http://localhost:3000/?insights)，使用第 3 步的用户登录，检查相应的统计行。再次点赞可以撤销，重新登录查看变化。连上 Supabase 后，开发版的测试也会计入该项目。

## Cloudflare Web Analytics 统计访问量

1. 在 [Cloudflare 控制台](https://dash.cloudflare.com/) 找到 Web Analytics → Add a site。选择手动添加 JavaScript，保留 GitHub Pages 托管和现有 DNS。
2. Hostname 填 `sora-my-one-and-only.github.io`。不带协议、端口或 `/Portfolio/`。
3. 在 Manage site 的 JavaScript 片段中找到 `data-cf-beacon`，只复制其中的 `token` 值。把它填入下文的 GitHub 变量。不要重复粘贴脚本。这个值和账号 API Token 用途不同。
4. 公开版构建时自动加载统计脚本。访问部署后的站点，再回 Web Analytics 检查访问量。开发模式和双击版均不会加载此脚本。浏览器拦截脚本、启用 Do Not Track 时可能不计数。

## GitHub Pages 上线

在 [仓库 Actions Variables](https://github.com/Sora-My-One-And-Only/Portfolio/settings/variables/actions) 点击 New repository variable，按启用的服务逐条添加。

| 变量名 | 填写内容 |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase Publishable key |
| `VITE_CF_BEACON_TOKEN` | Cloudflare Web Analytics 站点 token |

所有 `VITE_` 值都能被访客查看。严禁填入数据库密码、管理员密码、`service_role`、`sb_secret_` 或 Cloudflare 账号 API Token。

先将包含这些改动的代码合并到 main。后续只改变量时，在 [Actions](https://github.com/Sora-My-One-And-Only/Portfolio/actions) 选择 Deploy Portfolio to GitHub Pages → Run workflow → main，重新构建。线上静态页面不包含管理面板，查看汇总时在本机连接同一个 Supabase 项目。

## 如何理解数据

- Supabase 的作品和文章浏览按内容、标签页会话去重。文章到达末尾与企划书最后一页可见都只是阅读进度信号。企划书需要在阅读器内显示至少 0.7 秒才计入，外部 PDF 阅读不计入。
- 匿名反馈按内容分配随机标识，可在同一浏览器撤销。它无法阻止清空数据或更换浏览器后的重复投票。公开前应考虑限流与数据保留期。
- 只在本机保存收藏、最近浏览和续读位置。公开站点不显示总票数。Cloudflare 的站点访问数据和 Supabase 的单篇阅读数据采用不同统计口径。
- [Supabase 密钥](https://supabase.com/docs/guides/api/api-keys) · [Cloudflare 接入指南](https://developers.cloudflare.com/web-analytics/get-started/) · [GitHub Actions 变量](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)
