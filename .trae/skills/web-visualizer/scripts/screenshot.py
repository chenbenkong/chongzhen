#!/usr/bin/env python3
"""
网站截图工具 - Web Visualizer Skill 的配套脚本
用于截取网站截图并提供基础分析

用法:
  python screenshot.py <url> [options]

示例:
  python screenshot.py https://example.com
  python screenshot.py https://example.com --viewport desktop
  python screenshot.py https://example.com --output /tmp/screenshot.png
"""

import argparse
import os
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("错误: 需要安装 playwright")
    print("运行: pip install playwright && playwright install")
    sys.exit(1)

# 预定义视口尺寸
VIEWPORTS = {
    'desktop': {'width': 1920, 'height': 1080},
    'tablet': {'width': 768, 'height': 1024},
    'mobile': {'width': 375, 'height': 667},
    'tablet-landscape': {'width': 1024, 'height': 768},
    'iphone12': {'width': 390, 'height': 844},
    'iphone-se': {'width': 375, 'height': 667},
    'ipad-pro': {'width': 1024, 'height': 1366},
}


def take_screenshot(url: str, output: str = None, viewport: str = 'desktop',
                   full_page: bool = True, delay: int = 0) -> str:
    """截取网站截图"""
    
    if viewport not in VIEWPORTS:
        print(f"警告: 未知视口 '{viewport}'，使用 desktop")
        viewport_name = 'desktop'
    else:
        viewport_name = viewport
    
    size = VIEWPORTS[viewport_name]
    
    if output is None:
        filename = f"{url.replace('://', '_').replace('/', '_').replace('.', '_')[:50]}_{viewport_name}.png"
        output = filename
    
    print(f"正在截取 {url} ({viewport_name}: {size['width']}x{size['height']})...")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport_size=size)
        
        try:
            page.goto(url, wait_until='networkidle', timeout=30000)
            
            if delay > 0:
                import time
                time.sleep(delay)
            
            page.screenshot(path=output, full_page=full_page)
            print(f"✓ 截图已保存到: {output}")
            
            # 获取基本信息
            title = page.title()
            print(f"✓ 页面标题: {title}")
            
        except Exception as e:
            print(f"✗ 错误: {e}")
            sys.exit(1)
        finally:
            browser.close()
    
    return output


def multi_viewport_screenshot(url: str, output_dir: str = '/tmp/screenshots',
                              viewports: list = None) -> dict:
    """多视口截图"""
    
    if viewports is None:
        viewports = ['desktop', 'tablet', 'mobile']
    
    os.makedirs(output_dir, exist_ok=True)
    
    results = {}
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        
        for viewport_name in viewports:
            if viewport_name not in VIEWPORTS:
                continue
                
            size = VIEWPORTS[viewport_name]
            filename = f"{viewport_name}.png"
            filepath = os.path.join(output_dir, filename)
            
            print(f"正在截取 {url} ({viewport_name}: {size['width']}x{size['height']})...")
            
            page = browser.new_page(viewport_size=size)
            
            try:
                page.goto(url, wait_until='networkidle', timeout=30000)
                page.screenshot(path=filepath, full_page=True)
                results[viewport_name] = filepath
                print(f"✓ 截图已保存到: {filepath}")
            except Exception as e:
                print(f"✗ {viewport_name} 截图失败: {e}")
                results[viewport_name] = None
            finally:
                page.close()
        
        browser.close()
    
    return results


def quick_analysis(url: str) -> dict:
    """快速分析网页"""
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1920, 'height': 1080})
        
        try:
            page.goto(url, wait_until='networkidle', timeout=30000)
            
            # 获取基本信息
            analysis = {
                'title': page.title(),
                'url': url,
                'viewport': '1920x1080',
            }
            
            # 检测图片 alt 属性
            images = page.evaluate('''
                () => {
                    const imgs = Array.from(document.images);
                    return {
                        total: imgs.length,
                        withoutAlt: imgs.filter(img => !img.alt).length
                    };
                }
            ''')
            analysis['images'] = images
            
            # 检测链接
            links = page.evaluate('''
                () => {
                    const as = document.querySelectorAll('a');
                    return {
                        total: as.length,
                        withHref: Array.from(as).filter(a => a.href).length
                    };
                }
            ''')
            analysis['links'] = links
            
            # 检测表单
            forms = page.evaluate('''
                () => {
                    const forms = Array.from(document.forms);
                    return {
                        total: forms.length,
                        inputs: forms.reduce((sum, f) => sum + f.querySelectorAll('input').length, 0)
                    };
                }
            ''')
            analysis['forms'] = forms
            
            # 检测视口元标签
            viewport_meta = page.evaluate('''
                () => {
                    const meta = document.querySelector('meta[name="viewport"]');
                    return meta ? meta.content : '未设置';
                }
            ''')
            analysis['viewport_meta'] = viewport_meta
            
            browser.close()
            return analysis
            
        except Exception as e:
            print(f"✗ 分析失败: {e}")
            browser.close()
            return {}


def main():
    parser = argparse.ArgumentParser(description='网站截图工具')
    parser.add_argument('url', help='目标 URL')
    parser.add_argument('-o', '--output', help='输出文件路径')
    parser.add_argument('-v', '--viewport', 
                       choices=list(VIEWPORTS.keys()),
                       default='desktop',
                       help='视口尺寸 (默认: desktop)')
    parser.add_argument('--no-full-page', action='store_true',
                       help='仅截取视口区域，不截取整个页面')
    parser.add_argument('-m', '--multi', action='store_true',
                       help='多视口截图 (desktop, tablet, mobile)')
    parser.add_argument('-d', '--dir', default='/tmp/screenshots',
                       help='多视口截图输出目录 (默认: /tmp/screenshots)')
    parser.add_argument('--delay', type=int, default=0,
                       help='截图前延迟秒数')
    parser.add_argument('-a', '--analyze', action='store_true',
                       help='快速分析页面')
    
    args = parser.parse_args()
    
    # 验证 URL
    url = args.url
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url
        print(f"自动添加 https:// -> {url}")
    
    if args.analyze:
        print(f"正在分析 {url}...")
        result = quick_analysis(url)
        print("\n分析结果:")
        print(f"  标题: {result.get('title', 'N/A')}")
        print(f"  图片: {result.get('images', {}).get('total', 0)} 张 (缺少 alt: {result.get('images', {}).get('withoutAlt', 0)})")
        print(f"  链接: {result.get('links', {}).get('total', 0)} 个")
        print(f"  表单: {result.get('forms', {}).get('total', 0)} 个")
        print(f"  Viewport: {result.get('viewport_meta', '未设置')}")
        
    elif args.multi:
        print(f"正在多视口截图 {url}...")
        results = multi_viewport_screenshot(url, args.dir)
        print("\n截图结果:")
        for viewport, path in results.items():
            status = "✓" if path else "✗"
            print(f"  {status} {viewport}: {path or '失败'}")
            
    else:
        output = args.output
        full_page = not args.no_full_page
        take_screenshot(url, output, args.viewport, full_page, args.delay)


if __name__ == '__main__':
    main()
