#!/usr/bin/env python3
"""Build Olaytech product index and managed product sitemap from data/products/*.json."""
from pathlib import Path
import json
from datetime import date
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
PRODUCT_DIR = ROOT / "data" / "products"
INDEX_FILE = ROOT / "data" / "products-index.json"
SITEMAP_FILE = ROOT / "sitemap-products-generated.xml"
DOMAIN = "https://olaytech.com"

summary_fields = [
    "title", "cardTitle", "cardSubtitle", "slug", "status", "sourcePage", "pageUrl",
    "itemNo", "category", "productType", "typeGroup", "typeTags", "application",
    "applicationGroup", "applicationTags", "material", "materialGroup", "materialTags",
    "mainImage", "logo", "updatedAt", "seoDescription"
]
products = []
for path in sorted(PRODUCT_DIR.glob("*.json")):
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"Skip invalid JSON {path}: {exc}")
        continue
    # The filename is the stable public slug and must match the JSON fetch path.
    data["slug"] = path.stem
    if data.get("status", "published") == "draft":
        continue
    main_image = str(data.get("mainImage", "")).strip().lstrip("/")
    # Only publish products backed by a real photo uploaded through the CMS.
    if not main_image.startswith("assets/uploads/") or not (ROOT / main_image).is_file():
        print(f"Skip product without uploaded real photo: {path.name}")
        continue
    products.append({field: data.get(field, "") for field in summary_fields})

INDEX_FILE.parent.mkdir(parents=True, exist_ok=True)
INDEX_FILE.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

xml = ["<?xml version=\"1.0\" encoding=\"UTF-8\"?>", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for product in products:
    url = f"{DOMAIN}/product-managed?slug={product['slug']}"
    xml.append("  <url>")
    xml.append(f"    <loc>{escape(url)}</loc>")
    updated_at = str(product.get("updatedAt") or "").strip()
    try:
        lastmod = date.fromisoformat(updated_at[:10]).isoformat()
    except ValueError:
        lastmod = None
    if lastmod:
        xml.append(f"    <lastmod>{lastmod}</lastmod>")
    xml.append("    <changefreq>weekly</changefreq>")
    xml.append("    <priority>0.70</priority>")
    xml.append("  </url>")
xml.append("</urlset>")
SITEMAP_FILE.write_text("\n".join(xml) + "\n", encoding="utf-8")
print(f"Built {len(products)} products -> {INDEX_FILE}")
print(f"Built sitemap -> {SITEMAP_FILE}")
