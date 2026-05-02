# Supabase Migrations

按时间顺序命名的 SQL 迁移文件。首次迁移 `0001_init.sql` 将在 S3 落地
（v0.1.0 = 骨架 + Content + Taxonomy；S2 已交付 Taxonomy 领域层），
内容包含：

- `contents` 表（Article + MediaEmbed 共用，type 字段区分）
- `categories` / `tags` / `content_tags` 表
- `podcast_shows` 表（订阅墙数据源）
- `profiles` 表（singleton，id=1）
- 基础 RLS 策略
