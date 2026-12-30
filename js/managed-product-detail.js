(function(){
  function clean(v){
    if(v === null || v === undefined) return '';
    if(Array.isArray(v)) return v.map(clean).filter(Boolean).join(' / ');
    if(typeof v === 'object') return Object.values(v).map(clean).filter(Boolean).join(' / ');
    return String(v).trim().replace(/\s+/g,' ');
  }
  function esc(s){
    return clean(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c];});
  }
  function attr(s){return esc(s).replace(/`/g,'&#096;');}
  function image(src){return clean(src) || 'assets/products/category-custom-oem-bags.jpg';}
  function slugLike(v){v=clean(v);return !!v && v===v.toLowerCase() && v.indexOf('-')!==-1;}
  function titleOf(p){var card=clean(p.cardTitle);return slugLike(card)?clean(p.title||card):clean(card||p.title||'Custom Bag Product');}
  function subtitleOf(p){
    var card=clean(p.cardSubtitle); return clean((card&&!slugLike(card)?card:'') || p.shortSubtitle || [p.productType, p.material, p.application].filter(Boolean).join(' · ') || 'Custom OEM / ODM bag for brand projects.');
  }
  function overviewOf(p){
    return clean(p.longDescription || p.description || p.seoDescription || 'Custom OEM bag product developed for brand, retail and promotional projects. Contact us for materials, sizes, logo methods and packaging options.');
  }
  function typeLabel(p){
    var t = clean(p.typeGroup || p.type || '');
    var pt = clean(p.productType || '');
    var cat = clean(p.category || '');
    if(t) return t;
    if(/cosmetic|beauty/i.test(cat + ' ' + pt)) return 'Cosmetic Bags';
    if(/toiletry|wash/i.test(cat + ' ' + pt)) return 'Toiletry Bags';
    if(/shopping|tote/i.test(cat + ' ' + pt)) return 'Shopping Bags';
    if(/cooler|lunch|food/i.test(cat + ' ' + pt)) return 'Cooler Bags';
    if(/sports|gym/i.test(cat + ' ' + pt)) return 'Sports Bags';
    if(/drawstring/i.test(cat + ' ' + pt)) return 'Drawstring Bags';
    if(/travel|organizer/i.test(cat + ' ' + pt)) return 'Travel Organizers';
    if(/card|binder|document/i.test(cat + ' ' + pt)) return 'Card Binder Cases';
    return pt || cat || 'Custom OEM Bags';
  }
  function productMeta(p, slug){
    var title = clean(p.seoTitle) || titleOf(p);
    var main = image(p.mainImage);
    return {
      title: title + (title.toLowerCase().indexOf('olaytech') === -1 ? ' | Olaytech' : ''),
      description: clean(p.seoDescription || p.description) || subtitleOf(p),
      canonical: 'https://olaytech.com/product-managed?slug=' + encodeURIComponent(slug),
      image: main.indexOf('http') === 0 ? main : 'https://olaytech.com/' + main.replace(/^\//,'')
    };
  }
  function specRow(label, value){
    value = clean(value);
    if(!value) return '';
    return '<tr><th scope="row">'+esc(label)+'</th><td>'+esc(value)+'</td></tr>';
  }
  function whatsappUrl(title){
    return 'https://wa.me/8613957952677?text=' + encodeURIComponent('Hello Olaytech, I am interested in ' + title + '. Please send quotation details.');
  }
  var categories = new Map([
    ['Cosmetic Bags', 'cosmetic-bags'],
    ['Toiletry Bags', 'toiletry-bags'],
    ['Shopping Bags', 'shopping-bags'],
    ['Cooler Bags', 'cooler-bags'],
    ['Sports Bags', 'sports-bags'],
    ['Drawstring Bags', 'drawstring-bags'],
    ['Travel Organizers', 'travel-organizers'],
    ['Card Binder Cases', 'card-binder'],
    ['Custom OEM Bags', 'custom-oem-bags']
  ]);

  var lightboxMarkup = '<div class="fused-lightbox" aria-hidden="true"><button type="button" class="fused-lightbox-close" aria-label="Close image">×</button><img alt="Large product image"></div>';

  function relatedProducts(p, slug, catalog, type){
    if(Array.isArray(p.relatedProducts)){
      var curated = p.relatedProducts.filter(function(product){
        return product && product.slug && product.slug !== slug
          && (!catalog.length || catalog.some(function(item){return item.slug === product.slug;}));
      });
      if(curated.length) return curated.slice(0,4);
    }

    var material = clean(p.materialGroup);
    var productType = clean(p.productType);
    var category = catalog.filter(function(item){
      return item.slug !== slug && item.mainImage && typeLabel(item) === type;
    });
    var sameMaterial = category.filter(function(item){
      return material && clean(item.materialGroup) === material;
    });
    var sameType = sameMaterial.filter(function(item){
      return productType && clean(item.productType) === productType;
    });
    return Array.from(new Set(sameType.concat(sameMaterial, category))).slice(0,4).map(function(item){
      return { slug: item.slug, title: titleOf(item), image: item.mainImage };
    });
  }

  function mentionsValue(text, value){
    var words = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(?:^|\\W)' + words + '(?:$|\\W)', 'i').test(text);
  }

  function confirmedFact(value){
    var fact = clean(value);
    var placeholder = /^(?:n\/a|tbd|on request|material details by quote|custom (?:logo|artwork) options by quote|confirm artwork options when requesting a quote|custom sizes? (?:available|based on buyer requirements)|custom colors? available)\.?$/i;
    return placeholder.test(fact) || /\bto be confirmed\b/i.test(fact) ? '' : fact;
  }

  function renderProduct(p, slug, listing = {}, catalog = [], supplierShippingTerms = ''){
    var title = titleOf(p);
    var type = typeLabel(p);
    var categoryLabel = clean(p.detailCategory) || type;
    var categoryHref = (categories.get(type) || 'product-types?type=' + encodeURIComponent(type)) + '#products';
    var gallery = Array.isArray(p.gallery) ? p.gallery.map(clean).filter(Boolean) : [];
    var main = image(p.mainImage || gallery[0]);
    gallery = Array.from(new Set([main].concat(gallery))).slice(0,8);

    var moq = confirmedFact(p.detailMoq) || confirmedFact(listing.moq) || confirmedFact(p.moq);
    var overview = overviewOf(p);
    if(moq){
      overview = overview.replace(/\bThe (?:(?:supplier listing|supplied listing|listing) starts at|listed (?:opening order|minimum order|minimum) is) [\d,]+ pieces\.\s*/gi, '').trim();
    }

    var material = confirmedFact(listing.material) || confirmedFact(p.material);
    var price = clean(listing.price);
    var tiers = Array.isArray(p.priceTiers) ? p.priceTiers.filter(function(tier){
      return tier && clean(tier.price) && clean(tier.quantity);
    }) : [];
    var priceMarkup = tiers.length ? '<ul class="fused-price-tiers" aria-label="Unit prices by order quantity">'+tiers.map(function(tier){
      return '<li><strong>'+esc(tier.price)+'</strong><span>'+esc(tier.quantity)+'</span></li>';
    }).join('')+'</ul>' : '';
    if(!priceMarkup && price){
      priceMarkup = '<ul class="fused-price-tiers olaybag-price-range" aria-label="Listed unit price range"><li><strong>'+esc(price)+'</strong></li></ul>';
    }

    var model = confirmedFact(listing.model) || confirmedFact(p.alibabaSupplierModel) || confirmedFact(p.modelNumber);
    var inspectionStandard = confirmedFact(p.qualityInspection) || 'Suggested pre-shipment checks cover dimensions, workmanship, closure function, branding and packaging. Agree on the AQL sampling plan and acceptance limits before production.';
    var inspectionResult = confirmedFact(p.inspectionResult);
    var inspection = inspectionStandard + (inspectionResult ? ' Reported result is ' + inspectionResult + '.' : '');
    var specRows = ''
      + specRow('Model Number', model)
      + specRow('Material', material && !mentionsValue(overview, material) ? material : '')
      + specRow('Logo Options', confirmedFact(p.detailLogoOptions) || confirmedFact(listing.logo) || confirmedFact(p.logo))
      + specRow('Packaging', confirmedFact(listing.packaging) || confirmedFact(p.packaging))
      + specRow('Quality Inspection', inspection)
      + specRow('Shipping Terms', confirmedFact(listing.shippingTerms) || confirmedFact(supplierShippingTerms) || confirmedFact(p.shippingTerms));
    var related = relatedProducts(p, slug, catalog, type);
    var quoteHref = 'contact?product=' + encodeURIComponent(title) + '#design-brief';
    var contactHref = attr(whatsappUrl(title));
    var quoteButtons = '<div class="olaybag-actions">'
      + '<a class="olaybag-whatsapp" href="'+contactHref+'" target="_blank" rel="noopener">Get price on WhatsApp</a>'
      + '<a class="olaybag-quote-button" href="'+quoteHref+'">Request a quote</a>'
      + '</div>';
    var bulkLeadTime = confirmedFact(listing.productionLeadTime) || confirmedFact(p.productionLeadTime);
    var scheduleInquiry = !bulkLeadTime && p.productionScheduleInquiry;
    var facts = [
      ['MOQ', moq],
      ['Size', confirmedFact(listing.size) || confirmedFact(p.size)],
      ['Color', confirmedFact(p.color)],
      ['Sample', confirmedFact(listing.sampleLeadTime) || confirmedFact(p.sampleLeadTime)],
      ['Bulk lead time', scheduleInquiry ? 'Request a production schedule' : bulkLeadTime, scheduleInquiry ? quoteHref : '']
    ].filter(function(fact){return fact[1];});
    var colorMoq = confirmedFact(p.colorCustomizationMoq);
    var customization = [
      ['Color Matching', colorMoq ? 'Custom color orders start at ' + colorMoq + '.' : 'Match your brand colors across fabric, zipper, lining and trims.'],
      ['Custom Sizing', 'Adjust dimensions to fit your products.']
    ];

    return '<div class="olaybag-product"><div class="olaybag-wrap">'
      + '<nav class="olaybag-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="'+attr(categoryHref)+'">'+esc(typeLabel(p))+'</a><span aria-hidden="true">›</span><span aria-current="page">'+esc(title)+'</span></nav>'
      + '<section class="olaybag-hero" aria-labelledby="olaybag-product-title">'
      + '  <div class="olaybag-gallery">'
      + '    <button class="olaybag-main-image" type="button" data-lightbox="'+attr(gallery[0])+'" aria-label="Enlarge product photo"><img id="managedMainImg" src="'+attr(gallery[0])+'" alt="'+attr(title)+'" fetchpriority="high" decoding="async"></button>'
      + (gallery.length > 1 ? '    <div class="olaybag-thumbs">'+gallery.map(function(src, index){
          return '<button class="'+(index === 0 ? 'active' : '')+'" type="button" data-img="'+attr(src)+'" aria-pressed="'+(index === 0)+'" aria-label="Show product photo '+(index + 1)+'"><img src="'+attr(src)+'" alt="" loading="lazy" decoding="async"></button>';
        }).join('')+'    </div>' : '')
      + '  </div>'
      + '  <div class="olaybag-info">'
      + '    <p class="olaybag-category">'+esc(categoryLabel)+'</p>'
      + '    <h1 id="olaybag-product-title">'+esc(p.detailTitle || listing.title || title)+'</h1>'
      + '    <p class="olaybag-lead">'+esc(overview || subtitleOf(p))+'</p>'
      + (priceMarkup ? '    <div class="olaybag-pricing"><span>Unit price (USD)</span>'+priceMarkup+'</div>' : '')
      + (facts.length ? '    <dl class="olaybag-facts">'+facts.map(function(fact){
          var value = fact[2] ? '<a class="olaybag-fact-link" href="'+attr(fact[2])+'">'+esc(fact[1])+'</a>' : esc(fact[1]);
          return '<div><dt>'+esc(fact[0])+'</dt><dd>'+value+'</dd></div>';
        }).join('')+'</dl>' : '')
      + quoteButtons
      + '  </div>'
      + '</section>'
      + '<section class="olaybag-section" id="procurement">'
      + '  <h2 id="purchasing-information-title">Procurement Information</h2>'
      + '  <table class="olaybag-spec" aria-labelledby="purchasing-information-title"><tbody>'+specRows+'</tbody></table>'
      + '</section>'
      + '<section class="olaybag-section"><h2>Customization</h2><dl class="olaybag-custom">'
      + customization.map(function(option){return '<div><dt>'+esc(option[0])+'</dt><dd>'+esc(option[1])+'</dd></div>';}).join('')
      + '</dl></section>'
      + (related.length ? '<section class="olaybag-section"><h2>More '+esc(categoryLabel)+'</h2><div class="olaybag-related">'
      + related.map(function(product){
          return '<article class="olaybag-card"><a href="/product-managed?slug='+encodeURIComponent(product.slug)+'"><img src="'+attr(product.image)+'" alt="" loading="lazy" decoding="async"><h3>'+esc(product.title)+'</h3></a></article>';
        }).join('')
      + '</div></section>' : '')
      + '<section class="olaybag-quote"><h2>Quote This Bag</h2><p>Send your quantity, preferred size, logo requirements and delivery destination.</p>'
      + quoteButtons + '</section>'
      + '</div></div>'
      + lightboxMarkup;
  }

  function bindGallery(mount){
    var buttons = mount.querySelectorAll('button[data-img]');
    var mainImg = mount.querySelector('#managedMainImg');
    var zoom = mount.querySelector('.olaybag-main-image');
    buttons.forEach(function(button){
      button.addEventListener('click', function(){
        var source = button.getAttribute('data-img');
        if(mainImg) mainImg.src = source;
        if(zoom) zoom.setAttribute('data-lightbox', source);
        buttons.forEach(function(thumb){
          var selected = thumb === button;
          thumb.classList.toggle('active', selected);
          if(thumb.hasAttribute('aria-pressed')) thumb.setAttribute('aria-pressed', String(selected));
        });
      });
    });

    var lightbox = mount.querySelector('.fused-lightbox');
    var lightImg = lightbox && lightbox.querySelector('img');
    function openLightbox(src){
      if(!lightbox || !lightImg || !src) return;
      lightImg.src = src;
      lightbox.setAttribute('aria-hidden','false');
      document.body.classList.add('fused-lightbox-open');
    }
    function closeLightbox(){
      if(!lightbox) return;
      lightbox.setAttribute('aria-hidden','true');
      document.body.classList.remove('fused-lightbox-open');
    }
    mount.querySelectorAll('[data-lightbox]').forEach(function(btn){
      btn.addEventListener('click', function(){openLightbox(this.getAttribute('data-lightbox'));});
    });
    if(lightbox){
      lightbox.addEventListener('click', function(e){ if(e.target === lightbox) closeLightbox(); });
      var closeBtn = lightbox.querySelector('.fused-lightbox-close');
      if(closeBtn) closeBtn.addEventListener('click', closeLightbox);
    }
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeLightbox(); });
  }

  if(typeof module === 'object' && module.exports){
    module.exports = { productMeta: productMeta, renderProduct: renderProduct, escapeHtml: esc };
    return;
  }

  var mount = document.getElementById('managedProductDetail');
  if(!mount) return;
  if(mount.querySelector('.olaybag-product')){
    bindGallery(mount);
    return;
  }

  var slug = new URLSearchParams(window.location.search).get('slug') || '';
  if(!slug){
    mount.innerHTML = '<div class="container"><div class="managed-empty">Missing product slug. Please open this product from the catalog page.</div></div>';
    return;
  }

  Promise.all([
    fetch('data/products/' + encodeURIComponent(slug) + '.json', {cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('not found'); return r.json(); }),
    fetch('data/products-index.json', {cache:'no-store'})
      .then(function(r){ return r.ok ? r.json() : []; })
      .catch(function(){ return []; })
  ])
    .then(function([product, index]){
      var catalog = Array.isArray(index) ? index : [];
      var summary = catalog.find(function(item){return item.slug === slug;});
      var listing = summary && image(summary.mainImage) === image(product.mainImage) ? summary.alibabaListing : undefined;
      var meta = productMeta(product, slug);
      document.title = meta.title;
      document.querySelector('meta[name="description"]').content = meta.description;
      var canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = meta.canonical;
      document.head.appendChild(canonical);
      mount.innerHTML = renderProduct(product, slug, listing, catalog, summary && summary.supplierShippingTerms);
      bindGallery(mount);
    })
    .catch(function(){
      mount.innerHTML = '<div class="container"><div class="managed-empty"><h2>Product not found</h2><p>This product page is currently unavailable. Please return to the catalog or contact us for assistance.</p><a class="btn primary" href="product-types">Back To Products</a></div></div>';
    });
})();
