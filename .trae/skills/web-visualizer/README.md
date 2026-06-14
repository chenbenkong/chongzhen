# Web Visualizer - 网站视觉分析技能

## 简介

**Web Visualizer** 是一个让 AI 能够"看到"和分析网站的技能。它基于 Playwright，提供：

- 🌐 **网站截图**：全屏、视口、特定元素
- 📱 **响应式测试**：桌面、平板、手机多尺寸测试
- 🔍 **视觉分析**：检测 UI 问题、布局错位、对比度问题
- 🎯 **交互测试**：模拟用户操作、填写表单、点击按钮
- 📊 **视觉审计**：完整的网站视觉质量报告

## 安装

### 1. 安装 Playwright

```bash
# 安装 playwright
pip install playwright

# 安装浏览器
playwright install chromium
```

### 2. 验证安装

```bash
# 测试截图功能
python c:\Users\moli\Desktop\Trae\.trae\skills\web-visualizer\scripts\screenshot.py https://example.com
```

## 使用方法

### 基本截图

```bash
python screenshot.py <url>
python screenshot.py https://example.com
```

### 多设备测试

```bash
python screenshot.py https://example.com -m
```

这会在 `/tmp/screenshots/` 目录下生成：
- `desktop.png` (1920x1080)
- `tablet.png` (768x1024)
- `mobile.png` (375x667)

### 指定设备

```bash
python screenshot.py https://example.com -v mobile
python screenshot.py https://example.com -v tablet
```

### 页面分析

```bash
python screenshot.py https://example.com -a
```

将输出：
- 页面标题
- 图片数量（缺少 alt 的数量）
- 链接数量
- 表单数量
- Viewport 设置

### 自定义输出

```bash
# 指定输出路径
python screenshot.py https://example.com -o /tmp/my-screenshot.png

# 仅截取视口区域
python screenshot.py https://example.com --no-full-page
```

## 可用视口尺寸

| 名称 | 宽度 | 高度 | 设备 |
|------|------|------|------|
| desktop | 1920 | 1080 | 桌面电脑 |
| tablet | 768 | 1024 | 平板竖屏 |
| tablet-landscape | 1024 | 768 | 平板横屏 |
| mobile | 375 | 667 | 手机 |
| iphone12 | 390 | 844 | iPhone 12 |
| iphone-se | 375 | 667 | iPhone SE |
| ipad-pro | 1024 | 1366 | iPad Pro |

## AI 使用场景

当用户需要以下帮助时，AI 会自动使用这个技能：

1. **"帮我看看这个网站在手机上显示怎么样"**
   - AI 使用 `-m` 进行多设备截图

2. **"检测一下这个页面的 UI 问题"**
   - AI 使用 `-a` 进行快速分析

3. **"截取这个页面的完整截图"**
   - AI 使用默认设置进行全页截图

4. **"对比一下两个页面的差异"**
   - AI 分别截取两个页面进行对比

5. **"帮我测试一下登录功能"**
   - AI 使用脚本中的交互功能

## 技能触发关键词

以下关键词会触发这个技能：

- "截屏" / "截图"
- "看看这个网站" / "网站长什么样"
- "手机显示" / "响应式"
- "UI 问题" / "视觉分析"
- "测试页面"
- "截图给我看"
- "网站预览"

## 文件结构

```
web-visualizer/
├── SKILL.md              # 技能说明文档（AI 读取）
├── README.md             # 使用说明（用户阅读）
└── scripts/
    └── screenshot.py     # 截图脚本工具
```

## 技术细节

- **浏览器引擎**: Chromium (via Playwright)
- **截图格式**: PNG
- **等待策略**: networkidle（等待网络空闲）
- **超时设置**: 30 秒

## 常见问题

**Q: 截图是空白的怎么办？**
A: 添加 `--delay 2` 等待 2 秒后再截图

**Q: 页面加载太慢？**
A: 将 `wait_until='networkidle'` 改为 `wait_until='domcontentloaded'`

**Q: 如何处理需要登录的页面？**
A: AI 可以先截取登录页，然后使用 `page.fill()` 填写凭据

## 示例输出

### 多设备截图
```
正在多视口截图 https://example.com...
正在截取 https://example.com (desktop: 1920x1080)...
✓ 截图已保存到: /tmp/screenshots/desktop.png
正在截取 https://example.com (tablet: 768x1024)...
✓ 截图已保存到: /tmp/screenshots/tablet.png
正在截取 https://example.com (mobile: 375x667)...
✓ 截图已保存到: /tmp/screenshots/mobile.png

截图结果:
  ✓ desktop: /tmp/screenshots/desktop.png
  ✓ tablet: /tmp/screenshots/tablet.png
  ✓ mobile: /tmp/screenshots/mobile.png
```

### 页面分析
```
正在分析 https://example.com...

分析结果:
  标题: Example Domain
  图片: 1 张 (缺少 alt: 0)
  链接: 1 个
  表单: 0 个
  Viewport: width=device-width, initial-scale=1
```

## 下一步

- 尝试截取你自己的网站
- 使用 `-a` 分析页面结构
- 使用 `-m` 测试响应式设计

---

**享受网站视觉分析！** 🚀
