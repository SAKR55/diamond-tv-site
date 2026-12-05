# -*- coding: utf-8 -*-
"""Regenerate sitemap.xml from self-canonical, indexable HTML pages.

Existing lastmod values are retained; newly discovered or intentionally refreshed
hub pages receive today's date. The script is safe to run after every site build.
"""
import datetime
import html
import os
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://diamond-tv.shop"
SITEMAP = ROOT / "sitemap.xml"
TODAY = datetime.date.today().isoformat()
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)


def read(path):
    return path.read_text(encoding="utf-8", errors="ignore")


def current_canonical(source):
    """Return canonical URL for a public, indexable HTML file or None."""
    rel = source.relative_to(ROOT).as_posix()
    if rel.startswith((".git/", "node_modules/", "scripts/", "admin/", "account/",
                       "supabase/", "apk/", "distributor/", "mugharrid-app/",
                       "voice-extension/", "android/")):
        return None
    text = read(source)
    if re.search(r'<meta\b[^>]*\bname=["\']robots["\'][^>]*\bcontent=["\'][^"\']*noindex', text, re.I):
        return None
    if re.search(r'<meta\b[^>]*\bcontent=["\'][^"\']*noindex[^"\']*["\'][^>]*\bname=["\']robots', text, re.I):
        return None
    match = re.search(r'<link\b[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)', text, re.I)
    if not match:
        return None
    url = html.unescape(match.group(1)).strip()
    if not url.startswith(BASE + "/") and url != BASE:
        return None
    if "#" in url or "?" in url:
        return None
    return url


old_dates = {}
old_order = []
old_priorities = {}
if SITEMAP.exists():
    try:
        previous = ET.parse(SITEMAP).getroot()
        for item in previous.findall(f"{{{NS}}}url"):
            loc = item.findtext(f"{{{NS}}}loc")
            lastmod = item.findtext(f"{{{NS}}}lastmod")
            if loc and lastmod:
                old_dates[loc] = lastmod.strip()
            if loc:
                old_order.append(loc)
                priority = item.findtext(f"{{{NS}}}priority")
                if priority:
                    old_priorities[loc] = priority.strip()
    except ET.ParseError:
        old_dates = {}

urls = set()
for source in ROOT.rglob("*.html"):
    url = current_canonical(source)
    if url:
        urls.add(url)

# These pages are rebuilt during a site build and their sitemap dates should move
# with the generated content, even when their canonical URL already existed.
refreshed = {
    BASE + "/",
    BASE + "/map/",
    BASE + "/site-index/",
    BASE + "/business/tools/saudi-marketplace-pricing/",
    BASE + "/articles/guide-saudi-marketplace-pricing/",
    BASE + "/business/tools/channel-profitability-sheet/",
    BASE + "/business/tools/returns-policy-builder/",
    BASE + "/business/tools/returns-reason-analyzer/",
}

ordered_urls = [url for url in old_order if url in urls]
ordered_urls += sorted(urls - set(ordered_urls))
lines = ['<?xml version="1.0" encoding="UTF-8"?>',
         f'<urlset xmlns="{NS}">']
for url in ordered_urls:
    lastmod = TODAY if url in refreshed or url not in old_dates else old_dates[url]
    parts = [f"<loc>{html.escape(url, quote=False)}</loc>"]
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", lastmod):
        parts.append(f"<lastmod>{lastmod}</lastmod>")
    if url in old_priorities:
        parts.append(f"<priority>{html.escape(old_priorities[url])}</priority>")
    lines.append("  <url>" + "".join(parts) + "</url>")
lines.append("</urlset>")
SITEMAP.write_text("\n".join(lines) + "\n", encoding="utf-8")
print("sitemap pages:", len(urls), "removed:", len(old_dates.keys() - urls))
