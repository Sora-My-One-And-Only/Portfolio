# Portfolio 互动与统计配置

## 先在本机试用

Windows 上双击项目根目录的 `测试入口.cmd` 即可启动并打开[测试目录](http://127.0.0.1:3000/test.html)。它优先复用本机 3000 端口上的项目服务。也可以运行 `npm run dev` 后访问 [测试目录](http://localhost:3000/test.html)，直接选择[表页面](http://localhost:3000/omote.html)、[里页面的宇宙入口](http://localhost:3000/ura.html)或任意主题页。可收藏[最后生还者](http://localhost:3000/?entry=ura&world=last)和[怪物猎人：荒野](http://localhost:3000/?entry=ura&world=wilds)。刷新会保留当前入口。

运行 `npm run preview:local` 后，可以双击 `build/reader` 下的 `test.html`、`omote.html` 或 `ura.html`。请保留整个 `build/reader` 目录，离线版会按需读取贴图和模型旁边的 `.js` 文件。用开发服务器测试可以直接看到源码改动。[逐页检查记录](world-qa.md) 包含全部主题的快捷入口和复测步骤。测试入口独立保存谜题、阅读等记录，不改变普通入口的解谜进度。公开站点不生成这三个文件，也不识别测试参数。

- 执行 `npm run preview:local`，双击 `build/reader/index.html`。保留同目录的所有资源。这个版本强制关闭两项外部数据服务，页脚的「閲覧データ / 本机统计」可以查看本机记录。它复制的作品和文章链接指向公开站点，部署新版后才能在公开站点直接打开详情。
- 开发时运行 `npm run dev`。访问 [作品集](http://localhost:3000/) 或 [统计面板](http://localhost:3000/?insights)。端口以终端输出为准。
- 浏览器、端口、文件打开方式不同，记录可能分开保存。清理站点数据会移除本地阅读进度。浏览器限制存储时，操作仅在当前页面生效。
- 开发服务器和离线预览都关闭生产数据库连接。本机记录不会自动上传。仅接入 Cloudflare 时也不会上传点赞。两个服务可以独立启用。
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

4. 在 Authentication → Users 预先创建并验证自己的管理员账号，确保邮箱与私有表一致。关闭公开注册和匿名登录，保留邮箱确认。在 Authentication → URL Configuration 的 Site URL 和 Redirect URLs 中设置站点的完整地址 `https://sora-my-one-and-only.github.io/Portfolio/`。保留邮件模板中的确认链接。仅允许验证过邮箱且与私有表中记录一致的账号读取汇总。使用默认邮件服务时，收件人须为项目团队成员。
5. 在项目的 Connect 窗口复制 Project URL 和 Publishable key。将以下两行追加到仓库根目录的 `.env.local`，保留原有游戏履历配置。不要提交此文件。

```dotenv
VITE_SUPABASE_URL=https://你的项目编号.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_替换为实际值
```

6. 执行下方的安全加固步骤。部署后打开[管理员页面](https://sora-my-one-and-only.github.io/Portfolio/?admin)，输入管理员邮箱。在同一浏览器打开最新登录邮件中的链接。会话只保留在当前页面内，使用后台的「刷新」更新数据。访问凭证到期、刷新网页或关闭页面后需要再次登录。

## 查看来访者留下的名字和公司

表站开头，兔子会询问访客的名字和公司。访客自愿填写的内容会写入私有表 `portfolio_private.guests`，只有登录后台的管理员能查看。

1. 确认已执行过 portfolio.sql、admin.sql、hardening.sql 和 maintenance.sql。
2. 打开 SQL Editor → New query，复制 [guests.sql](../supabase/guests.sql) 的全部内容，执行 Run。重复执行不会清除已有记录。
3. 部署网站后，打开[管理员页面](https://sora-my-one-and-only.github.io/Portfolio/?admin)登录，在「来访者」中查看。

- 先执行 SQL，再部署网站。顺序相反时，这段时间内填写的内容不会被记录。
- 输入框下方会告知访客：内容会发送给网站作者、用途以及一年后删除。修改用途或保存时间时，请同时修改 `src/content/omote/visitor.ts` 的 `note.sent` 和 guests.sql 里的定时任务。
- 名字和公司由访客自己填写，无法核实真假。开发服务器和离线预览不会上传。
- 有人要求删除自己的记录时，在 SQL Editor 执行 `delete from portfolio_private.guests where name = '对方的名字';`。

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

## 生产环境加固与恢复

1. 确认已验证的管理员账号存在，按顺序执行 [hardening.sql](../supabase/hardening.sql) 和 [maintenance.sql](../supabase/maintenance.sql)。脚本会将管理员账号 ID 固定在私有表中，并验证当前登录会话。旧报表接口已撤销授权。若重建账号，需由项目所有者重新核对并绑定 ID。
2. Cloudflare Turnstile 只允许作品集所在的 GitHub Pages 主机名。发布工作流中的 `VITE_TURNSTILE_SITE_KEY` 是公开站点标识，若更换站点需要同步更新。部署并确认控件正常后，在 Supabase Authentication → Attack Protection 选择 Turnstile 并填写配套私钥。私钥不得进入仓库、日志或前端环境变量。
3. 匿名写入会检查来源及每 5 分钟的计数，每个网络地址允许 24 次点赞或撤销、30 次访问、120 次内容阅读事件。IPv6 按 /64 聚合，全站合计上限为 1200 次。共享网络可能共用额度。使用按时间窗口变化的加盐摘要，每 15 分钟清理过期计数。来源和 IP 只作辅助防滥用信号，不能证明访客身份。
4. 每天东京时间 03:15 保存互动和访问表的同库副本，仅保留最近 7 个自然日。检查 `cron.job_run_details` 中失败的记录。源表合计超过 32 MiB 或单份未压缩快照超过 12 MiB 时会中止新副本，需评估空间。副本无法应对整个数据库丢失，建议另外保存加密的离线导出。
5. 恢复前先导出当前数据。通过下方只读查询核对日期和数量，使用 `jsonb_populate_recordset` 在隔离表中验证后再按需恢复。避免把已撤销的赞一并恢复。

```sql
select day, captured_at, jsonb_array_length(events) as events,
  jsonb_array_length(visits) as visits
from portfolio_private.reader_snapshots order by day desc;
```
