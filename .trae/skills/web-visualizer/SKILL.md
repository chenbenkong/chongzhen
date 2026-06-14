---
name: web-visualizer
description: "网站视觉分析技能：让AI能够截取网站截图、分析页面内容、检测UI问题、提供视觉优化建议。使用Playwright进行浏览器自动化和截图。"
---

# Web Visualizer - 网站视觉分析技能

这个技能让 AI 能够直接"看到"和分析网站，截取截图，检测 UI 问题，并提供视觉优化建议。

## 核心能力

当你需要以下任务时，使用这个技能：

1. **网站截图**：截取任意 URL 的全屏或局部截图
2. **视觉分析**：检测 UI 问题、布局错位、响应式问题
3. **交互测试**：模拟用户操作（点击、输入、滚动）
4. **多设备测试**：在手机、平板、桌面不同尺寸下测试
5. **网站对比**：对比两个页面的视觉差异
6. **视觉回归测试**：检测 UI 更新是否引入视觉错误

## 使用方法

### 1. 基本截图

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('https://example.com')
    page.screenshot(path='/tmp/screenshot.png', full_page=True)
    browser.close()
```

### 2. 多设备响应式测试

```python
viewports = {
    'desktop': {'width': 1920, 'height': 1080},
    'tablet': {'width': 768, 'height': 1024},
    'mobile': {'width': 375, 'height': 667},
}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for device, size in viewports.items():
        page = browser.new_page(viewport_size=size)
        page.goto('https://example.com')
        page.screenshot(path=f'/tmp/{device}.png', full_page=True)
    browser.close()
```

### 3. 检测 UI 问题

```python
def analyze_visual_issues(page):
    issues = []
    
    # 检测元素溢出
    overflow_elements = page.evaluate('''
        () => {
            const elements = document.querySelectorAll('*');
            const overflows = [];
            elements.forEach(el => {
                const style = window.getComputedStyle(el);
                if (style.overflow === 'hidden' || style.overflow === 'scroll') {
                    if (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight) {
                        overflows.push(el.tagName + ':' + el.className);
                    }
                }
            });
            return overflows;
        }
    ''')
    
    if overflow_elements:
        issues.append(f"发现 {len(overflow_elements)} 个溢出元素")
    
    # 检测缺失的 alt 文本
    images_without_alt = page.evaluate('''
        () => Array.from(document.images).filter(img => !img.alt).length
    ''')
    if images_without_alt > 0:
        issues.append(f"发现 {images_without_alt} 个图片缺少 alt 文本")
    
    # 检测对比度问题
    low_contrast = page.evaluate('''
        () => {
            const elements = document.querySelectorAll('*');
            let count = 0;
            elements.forEach(el => {
                const color = window.getComputedStyle(el).color;
                const bg = window.getComputedStyle(el.parentElement || el).backgroundColor;
                // 简化的对比度检测
                if (color === bg) count++;
            });
            return count;
        }
    ''')
    
    return issues
```

### 4. 截取特定元素

```python
# 截取特定元素
element = page.locator('.header')
element.screenshot(path='/tmp/header.png')

# 截取整个页面
page.screenshot(path='/tmp/full-page.png', full_page=True)

# 截取可见区域
page.screenshot(path='/tmp/viewport.png')
```

### 5. 等待内容加载后截图

```python
# 等待特定元素出现后截图
page.goto('https://example.com')
page.wait_for_selector('.content', timeout=5000)
page.screenshot(path='/tmp/after-load.png')

# 等待网络空闲
page.goto('https://example.com')
page.wait_for_load_state('networkidle')
page.screenshot(path='/tmp/after-networkidle.png')
```

### 6. 与页面交互

```python
# 点击按钮
page.click('#submit-button')

# 填写表单
page.fill('input[name="email"]', 'test@example.com')
page.fill('textarea[name="message"]', 'Hello World')

# 滚动页面
page.evaluate('window.scrollTo(0, document.body.scrollHeight)')

# 悬停
page.hover('.dropdown-menu')
```

## 常用脚本模板

### 模板 1: 完整视觉审计

```python
from playwright.sync_api import sync_playwright
import os

def visual_audit(url, output_dir='/tmp/audit'):
    os.makedirs(output_dir, exist_ok=True)
    
    issues = []
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        
        # 桌面视图
        desktop = browser.new_page(viewport={'width': 1920, 'height': 1080})
        desktop.goto(url)
        desktop.wait_for_load_state('networkidle')
        desktop.screenshot(path=f'{output_dir}/desktop.png', full_page=True)
        
        # 平板视图
        tablet = browser.new_page(viewport={'width': 768, 'height': 1024})
        tablet.goto(url)
        tablet.wait_for_load_state('networkidle')
        tablet.screenshot(path=f'{output_dir}/tablet.png', full_page=True)
        
        # 手机视图
        mobile = browser.new_page(viewport={'width': 375, 'height': 667})
        mobile.goto(url)
        mobile.wait_for_load_state('networkidle')
        mobile.screenshot(path=f'{output_dir}/mobile.png', full_page=True)
        
        browser.close()
    
    return f"审计完成，截图保存在 {output_dir}"
```

### 模板 2: 检测布局错位

```python
def check_layout_issues(page):
    issues = []
    
    # 检测未对齐的元素
    misaligned = page.evaluate('''
        () => {
            const elements = Array.from(document.querySelectorAll('*'));
            const issues = [];
            
            elements.forEach((el, i) => {
                const rect = el.getBoundingClientRect();
                if (rect.left % 1 !== 0 || rect.top % 1 !== 0) {
                    issues.push({
                        tag: el.tagName,
                        class: el.className,
                        x: rect.left,
                        y: rect.top
                    });
                }
            });
            
            return issues;
        }
    ''')
    
    if misaligned:
        issues.append(f"发现 {len(misaligned)} 个像素级错位元素")
    
    return issues
```

## 工作流程

1. **确定目标 URL**
   - 询问用户要分析的具体页面 URL
   - 确认是否需要特定区域或功能

2. **选择截图策略**
   - 全页截图：获取完整页面
   - 视口截图：仅获取可见区域
   - 多视图：桌面、平板、手机

3. **执行截图和分析**
   - 启动 Playwright 浏览器
   - 设置合适的 viewport
   - 等待页面加载完成
   - 执行截图
   - 关闭浏览器

4. **分析结果**
   - 检测 UI 问题
   - 检查响应式布局
   - 验证交互元素
   - 生成报告

## 注意事项

- **隐私**：不要截取包含敏感信息的页面
- **性能**：批量截图时添加延迟，避免被限流
- **等待**：使用适当的等待策略，确保内容加载完成
- **清理**：截图完成后清理临时文件
- **错误处理**：URL 无效或页面加载失败时要有容错机制

## 常见问题

**Q: 页面截图是空白的怎么办？**
A: 添加 `wait_for_load_state('networkidle')` 或等待特定元素出现

**Q: 如何截取动态加载的内容？**
A: 使用 `page.evaluate('window.scrollTo(0, document.body.scrollHeight)')` 滚动触发懒加载

**Q: 截取的字体模糊？**
A: 设置更高的 `device_scale_factor`，如 `page.set_viewport_size({'width': 1920, 'height': 1080, 'device_scale_factor': 2})`

**Q: 如何处理登录保护的页面？**
A: 可以使用 `page.fill()` 预先填充表单，或使用已保存的 cookies
