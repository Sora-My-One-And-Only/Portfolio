# Portfolio 互动与统计配置

## 先在本机试用

- 执行 `npm run preview:local`，双击 `build/reader/index.html`。保留同目录的所有资源。这个版本强制关闭两项外部数据服务，页脚的「閲覧データ / 本机统计」可以查看本机记录。它复制的作品和文章链接指向公开站点，部署新版后才能在公开站点直接打开详情。
- 开发时运行 `npm run dev`。访问 [作品集](http://localhost:3000/) 或 [统计面板](http://localhost:3000/?insights)。端口以终端输出为准。
- 浏览器、端口、文件打开方式不同，记录可能分开保存。清理站点数据会移除本地阅读进度。浏览器限制存储时，操作仅在当前页面生效。
- 本机记录不会自动上传。仅接入 Cloudflare 时也不会上传点赞。两个服务可以独立启用。
- 运行 `npm run test:reader` 检查三语渲染、去重、续读、反馈撤销和请求失败处理。

## Supabase 收集匿名点赞与阅读数据

1. 在 [Supabase](https://supabase.com/dashboard) 新建一个独立的 Free 项目，保持 Data API 启用。保管好数据库密码，前端无需填写。
2. 打开 SQL Editor → New query，复制 [portfolio.sql](../supabase/portfolio.sql) 的全部内容，执行 Run。脚本创建独立的私有表、写入函数和管理员汇总函数。保留默认的 public API schema，不要公开 portfolio_private。
3. 执行 [admin.sql](../supabase/admin.sql)。在 SQL Editor 单独设置管理员邮箱，可选填 Cloudflare 的 Web Analytics 页面地址。此配置仅保存在私有表中。重新部署时检查管理员设置，避免覆盖现有记录。

```sql
insert into portfolio_private.admin_access (email, traffic_url)
values ('你的管理员邮箱', null)
on conflict (singleton) do nothing;
```

4. 在 Authentication → URL Configuration → Redirect URLs 中加入站点的完整地址 `https://sora-my-one-and-only.github.io/Portfolio/`。保留邮件模板中的确认链接。仅允许验证过邮箱且与私有表中记录一致的账号读取汇总。使用默认邮件服务时，收件人须为项目团队成员。
5. 在项目的 Connect 窗口复制 Project URL 和 Publishable key。将以下两行追加到仓库根目录的 `.env.local`，保留原有游戏履历配置。不要提交此文件。

```dotenv
VITE_SUPABASE_URL=https://你的项目编号.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_替换为实际值
```

6. 部署后打开[管理员页面](https://sora-my-one-and-only.github.io/Portfolio/?admin)，输入管理员邮箱。在同一浏览器打开最新登录邮件中的链接。会话只保留在当前页面内，使用后台的「刷新」更新数据。访问凭证到期、刷新网页或关闭页面后需要再次登录。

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

先将包含这些改动的代码合并到 main。后续只改变量时，在 [Actions](https://github.com/Sora-My-One-And-Only/Portfolio/actions) 选择 Deploy Portfolio to GitHub Pages → Run workflow → main，重新构建。后台入口不展示在公开导航中，统计接口在数据库内校验访问权限。

## 如何理解数据

- 后台按东京时间展示近 7、30 或 90 天的数据。全站访问按标签页会话统计，来源只保存类别，可用 `?utm_source=qr` 标记名片扫码。地区取自网关提供的国家代码，缺失时显示未知。管理页不计入访问。

- Supabase 的作品和文章浏览按内容、标签页会话去重。文章到达末尾与企划书最后一页可见都只是阅读进度信号。企划书需要在阅读器内显示至少 0.7 秒才计入，外部 PDF 阅读不计入。
- 匿名点赞按内容分配随机标识，可在同一浏览器撤销。它无法阻止清空数据或更换浏览器后的重复投票。公开前应考虑限流与数据保留期。
- 只在本机保存最近浏览和续读位置。公开站点不显示总票数。Cloudflare 的站点访问数据和 Supabase 的单篇阅读数据采用不同统计口径。
- [Supabase 密钥](https://supabase.com/docs/guides/api/api-keys) · [Cloudflare 接入指南](https://developers.cloudflare.com/web-analytics/get-started/) · [GitHub Actions 变量](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)
