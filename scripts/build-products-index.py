#!/usr/bin/env python3
"""Build Olaytech's product index, sitemap and category cards."""
from pathlib import Path
import json
import re
from datetime import date
from html import escape as html_escape
from urllib.parse import quote
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
PRODUCT_DIR = ROOT / "data" / "products"
INDEX_FILE = ROOT / "data" / "products-index.json"
SITEMAP_FILE = ROOT / "sitemap-products-generated.xml"
ALIBABA_FILE = ROOT / "data" / "alibaba-product-offers.json"
CATEGORY_PAGES = {
    "Cosmetic Bags": (ROOT / "cosmetic-bags.html", "cosmetic-catalog"),
    "Shopping Bags": (ROOT / "shopping-bags.html", "shopping-catalog"),
}
DOMAIN = "https://olaytech.com"

summary_fields = [
    "title", "cardTitle", "cardSubtitle", "slug", "status", "sourcePage", "pageUrl",
    "itemNo", "category", "productType", "typeGroup", "typeTags", "application",
    "applicationGroup", "applicationTags", "material", "materialGroup", "materialTags",
    "mainImage", "logo", "moq", "updatedAt", "seoDescription"
]
listing_fields = (
    "price", "size", "moq", "model", "material", "logo", "title",
    "sampleLeadTime", "productionLeadTime", "packaging", "shippingTerms",
)


def text(value):
    if isinstance(value, dict):
        value = list(value.values())
    if isinstance(value, list):
        return " ".join(filter(None, map(text, value)))
    return str(value if value is not None else "").strip()


def matches_category(product, category):
    tags = product.get("typeTags")
    if not isinstance(tags, list):
        tags = re.split(r"[,;|]", text(tags))
    return text(product.get("typeGroup")) == category or category in map(text, tags)


def render_card(product, main_image, listing):
    title = text(product.get("cardTitle")) or text(product.get("title")) or "Custom Bag"
    material = text(product.get("material")) or text(product.get("materialGroup"))
    application = text(product.get("applicationGroup")) or "OEM / ODM"
    details = " · ".join(filter(None, (material, listing.get("moq") or text(product.get("moq")))))
    subtitle = text(product.get("cardSubtitle")) or text(product.get("seoDescription"))
    price = listing.get("price")
    price_html = (
        f'<strong class="catalog-product-price">{html_escape(price)}</strong>'
        '<small>Price varies by order quantity.</small>' if price else ""
    )
    return (
        f'        <a class="catalog-product-card" href="product-managed?slug={quote(product["slug"], safe="")}">\n'
        f'          <img src="{html_escape(main_image)}" alt="{html_escape(title)}" loading="lazy" decoding="async">\n'
        f'          <div><span>{html_escape(application)}</span><strong>{html_escape(title)}</strong>'
        f'<small>{html_escape(details)}</small>{price_html}<p>{html_escape(subtitle)}</p></div>\n'
        '        </a>'
    )


def render_category_page(page, marker, cards):
    before = f"<!-- {marker} -->"
    after = f"<!-- /{marker} -->"
    source = page.read_text(encoding="utf-8")
    prefix, start, remainder = source.partition(before)
    _, end, suffix = remainder.partition(after)
    if not start or not end:
        raise ValueError(f"Missing {marker} markers in {page.name}")
    card_html = "\n".join(markup for _, markup in sorted(cards, key=lambda card: card[0], reverse=True))
    if not card_html:
        card_html = '        <p>No photographed styles are available. Request a quote for a custom project.</p>'
    updated = f'{prefix}{start}\n      <div class="catalog-product-grid">\n{card_html}\n      </div>\n      {end}{suffix}'
    if source != updated:
        page.write_text(updated, encoding="utf-8")


alibaba = json.loads(ALIBABA_FILE.read_text(encoding="utf-8")) if ALIBABA_FILE.is_file() else {}
alibaba_products = alibaba.get("products", {}) if alibaba.get("currency") == "USD" else {}
supplier_shipping_terms = text(alibaba.get("supplierShippingTerms"))
products = []
category_cards = {category: [] for category in CATEGORY_PAGES}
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
    offer = alibaba_products.get(data["slug"], {})
    listing = {}
    if text(offer.get("siteImage")).lstrip("/") == main_image:
        listing = {key: text(offer[key]) for key in listing_fields if text(offer.get(key))}
    summary = {field: data.get(field, "") for field in summary_fields}
    if supplier_shipping_terms:
        summary["supplierShippingTerms"] = supplier_shipping_terms
    if listing:
        summary["alibabaListing"] = listing
        if listing.get("moq"):
            summary["moq"] = listing["moq"]
    products.append(summary)
    for category, cards in category_cards.items():
        if matches_category(data, category):
            cards.append((text(data.get("updatedAt")), render_card(data, main_image, listing)))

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
for category, (page, marker) in CATEGORY_PAGES.items():
    cards = category_cards[category]
    render_category_page(page, marker, cards)
    print(f"Rendered {len(cards)} {category} cards -> {page}")
