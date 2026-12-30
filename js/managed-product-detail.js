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
  function splitTags(v){
    if(!v) return [];
    if(Array.isArray(v)) return v.map(clean).filter(Boolean);
    return String(v).split(/[,;|]+/).map(clean).filter(Boolean);
  }
  function short(v, max){
    v = clean(v);
    if(v.length <= max) return v;
    return v.slice(0, max - 1).trim() + '…';
  }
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
  function appLabel(p){return clean(p.applicationGroup || p.application || 'Custom Project');}
  function materialLabel(p){return clean(p.material || p.materialGroup || 'Custom Material');}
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
  function pill(label, href, icon){
    if(!label) return '';
    return '<a class="fused-pill" href="'+attr(href || '#')+'"><span>'+esc(icon || '•')+'</span>'+esc(label)+'</a>';
  }
  function specCard(title, value, icon){
    value = clean(value) || 'Custom available';
    return '<article class="fused-overview-card"><div class="fused-overview-icon">'+icon+'</div><div><h3>'+esc(title)+'</h3><p>'+esc(value)+'</p></div></article>';
  }
  function specRow(label, value){
    value = clean(value);
    if(!value) return '';
    return '<tr><th scope="row">'+esc(label)+'</th><td>'+esc(value)+'</td></tr>';
  }
  function benefit(title, text, icon){
    return '<article class="fused-benefit"><span>'+icon+'</span><div><strong>'+esc(title)+'</strong><p>'+esc(text)+'</p></div></article>';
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

  function renderOlaybagProduct(p, title, gallery, categoryHref, tierMarkup, specRows){
    var quoteHref = 'contact?product=' + encodeURIComponent(title) + '#design-brief';
    var contactHref = attr(whatsappUrl(title));
    var quoteButtons = '<div class="olaybag-actions">'
      + '<a class="olaybag-whatsapp" href="'+contactHref+'" target="_blank" rel="noopener">Get price on WhatsApp</a>'
      + '<a class="olaybag-quote-button" href="'+quoteHref+'">Request a quote</a>'
      + '</div>';
    var facts = [
      ['MOQ', p.moq],
      ['Size', p.size],
      ['Color', p.color],
      ['Sample', p.sampleLeadTime],
      ['Bulk lead time', p.productionLeadTime]
    ].filter(function(fact){return clean(fact[1]);});
    var logoOptions = clean(p.detailLogoOptions || p.logo);
    var customization = [
      ['Logo', logoOptions],
      ['Color', 'Match your brand colors across fabric, zipper, lining and trims.'],
      ['Size', 'Adjust dimensions to fit your products.'],
      ['Packaging', p.packaging]
    ];
    var questions = [
      ['What is the MOQ for this bag?', p.moq + '.'],
      ['Can I change the color and add my logo?', clean(p.color) + ' Logo options: ' + logoOptions],
      ['How long do samples and bulk orders take?', 'Samples take ' + p.sampleLeadTime + '. ' + p.productionLeadTime + ' Allow additional time for shipping.']
    ];

    return '<div class="olaybag-product"><div class="olaybag-wrap">'
      + '<nav class="olaybag-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="'+attr(categoryHref)+'">'+esc(typeLabel(p))+'</a><span aria-hidden="true">›</span><span aria-current="page">'+esc(title)+'</span></nav>'
      + '<section class="olaybag-hero" aria-labelledby="olaybag-product-title">'
      + '  <div class="olaybag-gallery">'
      + '    <button class="olaybag-main-image" type="button" data-lightbox="'+attr(gallery[0])+'" aria-label="Enlarge product photo"><img id="managedMainImg" src="'+attr(gallery[0])+'" alt="'+attr(title)+'" fetchpriority="high" decoding="async"></button>'
      + '    <div class="olaybag-thumbs">'
      + gallery.map(function(src, index){
          return '<button class="'+(index === 0 ? 'active' : '')+'" type="button" data-img="'+attr(src)+'" aria-pressed="'+(index === 0)+'" aria-label="Show product photo '+(index + 1)+'"><img src="'+attr(src)+'" alt="" loading="lazy" decoding="async"></button>';
        }).join('')
      + '    </div>'
      + '  </div>'
      + '  <div class="olaybag-info">'
      + '    <p class="olaybag-category">'+esc(p.detailCategory)+'</p>'
      + '    <h1 id="olaybag-product-title">'+esc(p.detailTitle || title)+'</h1>'
      + '    <p class="olaybag-lead">'+esc(overviewOf(p))+'</p>'
      + '    <div class="olaybag-pricing"><span>Unit price (USD)</span>'+tierMarkup+'</div>'
      + '    <dl class="olaybag-facts">'+facts.map(function(fact){
          return '<div><dt>'+esc(fact[0])+'</dt><dd>'+esc(fact[1])+'</dd></div>';
        }).join('')+'</dl>'
      + quoteButtons
      + '  </div>'
      + '</section>'
      + '<section class="olaybag-section" id="procurement">'
      + '  <h2 id="purchasing-information-title">Procurement Information</h2>'
      + '  <table class="olaybag-spec" aria-labelledby="purchasing-information-title"><tbody>'+specRows
      + specRow('Closure Type', 'Zipper')
      + specRow('Application', p.application)
      + '  </tbody></table>'
      + '</section>'
      + '<section class="olaybag-section"><h2>Customization</h2><dl class="olaybag-custom">'
      + customization.map(function(option){return '<div><dt>'+esc(option[0])+'</dt><dd>'+esc(option[1])+'</dd></div>';}).join('')
      + '</dl></section>'
      + '<section class="olaybag-section olaybag-faq"><h2>FAQ</h2>'
      + questions.map(function(question, index){
          return '<details'+(index === 0 ? ' open' : '')+'><summary>'+esc(question[0])+'</summary><p>'+esc(question[1])+'</p></details>';
        }).join('')
      + '</section>'
      + '<section class="olaybag-section"><h2>More Quilted Makeup Bags</h2><div class="olaybag-related">'
      + p.relatedProducts.map(function(product){
          return '<article class="olaybag-card"><a href="/product-managed?slug='+encodeURIComponent(product.slug)+'"><img src="'+attr(product.image)+'" alt="" loading="lazy" decoding="async"><h3>'+esc(product.title)+'</h3></a></article>';
        }).join('')
      + '</div></section>'
      + '<section class="olaybag-quote"><h2>Quote This Bag</h2><p>Send your quantity, preferred size, logo requirements and delivery destination.</p>'
      + quoteButtons + '</section>'
      + '</div></div>'
      + lightboxMarkup;
  }

  function renderProduct(p, slug, listing = {}){
    var title = titleOf(p);
    var olaybagLayout = p.detailLayout === 'olaybag';
    var detailTitle = clean(p.detailTitle);
    var subtitle = subtitleOf(p);
    var overview = overviewOf(p);
    var type = typeLabel(p);
    var material = materialLabel(p);
    var app = appLabel(p);
    var gallery = (Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.mainImage]).map(image).filter(Boolean);
    var main = image(p.mainImage || gallery[0]);
    gallery = [main].concat(gallery.filter(function(g){return g !== main;})).slice(0,8);

    var detailPhotos = gallery.length > 1 ? gallery : [main];
    var categoryHref = (categories.get(type) || 'product-types?type=' + encodeURIComponent(type)) + '#products';
    var materialHref = 'materials?material=' + encodeURIComponent(material) + '#products';
    var appHref = 'applications?application=' + encodeURIComponent(app) + '#products';
    var pending = 'To be confirmed';
    var logoText = clean(p.detailLogoOptions) || clean(listing.logo) || clean(p.logo) || pending;
    var moqText = (olaybagLayout && clean(p.moq)) || clean(listing.moq) || clean(p.moq) || pending;
    var sizeText = clean(listing.size) || clean(p.size) || pending;
    var price = clean(listing.price);
    var tiers = Array.isArray(p.priceTiers) ? p.priceTiers.filter(function(tier){
      return tier && clean(tier.price) && clean(tier.quantity);
    }) : [];
    var tierMarkup = tiers.length ? '<ul class="fused-price-tiers" aria-label="Unit prices by order quantity">'+tiers.map(function(tier){
      return '<li><strong>'+esc(tier.price)+'</strong><span>'+esc(tier.quantity)+'</span></li>';
    }).join('')+'</ul>' : '';
    var priceMarkup = !tierMarkup && price ? '<p class="fused-summary-text fused-product-price"><strong>'+esc(price)+'</strong><br><small>Alibaba reference price. Price varies by order quantity.</small></p>' : '';
    var inspectionStandard = clean(p.qualityInspection) || 'Pre-shipment inspection reference covers dimensions, workmanship, closure function, branding and packaging. AQL sampling under ISO 2859-1 and acceptance limits can be agreed per order.';
    var inspectionResult = clean(p.inspectionResult);
    var inspection = inspectionStandard + (inspectionResult ? ' Reported result is ' + inspectionResult + '.' : ' Inspection results are to be confirmed for each order.');
    var itemNo = clean(p.itemNo || p.sku || slug.toUpperCase());
    var sampleChecks = Array.isArray(p.sampleChecks) ? p.sampleChecks.map(clean).filter(Boolean) : [];
    var specHeading = sampleChecks.length ? 'Approve the ' + title + ' Sample' : 'Build This Bag Around Your Brand';
    var specIntro = sampleChecks.length ? 'Review these points with your actual products before approving sample ' + itemNo + ' for bulk production.' : 'Review the available materials, branding methods and order specifications before requesting a sample or quotation.';
    var specChecklist = sampleChecks.length ? sampleChecks : [
      'Material, lining, zipper, puller and structure can be adjusted.',
      'Logo position and logo method can be confirmed before sampling.',
      'Retail packing, sample details and export carton requirements can be discussed with sales.'
    ];
    var specRows = ''
      + specRow('Product Name', detailTitle || title)
      + specRow('Model Number', clean(listing.model) || clean(p.alibabaSupplierModel) || clean(p.modelNumber) || pending)
      + specRow('Material', clean(listing.material) || clean(p.material) || pending)
      + specRow('Dimensions', sizeText)
      + specRow('MOQ', moqText)
      + specRow('Logo Options', logoText)
      + specRow('Sample Lead Time', clean(listing.sampleLeadTime) || clean(p.sampleLeadTime) || pending)
      + specRow('Production Lead Time', clean(listing.productionLeadTime) || clean(p.productionLeadTime) || pending)
      + specRow('Bulk Price Range', price ? price + (tierMarkup ? '' : ' · Price varies by order quantity.') : 'Request a quote')
      + specRow('Packaging', clean(listing.packaging) || clean(p.packaging) || pending)
      + specRow('Quality Inspection', inspection)
      + specRow('Shipping Terms', clean(listing.shippingTerms) || clean(p.shippingTerms) || pending);

    if(olaybagLayout) return renderOlaybagProduct(p, title, gallery, categoryHref, tierMarkup, specRows);

    return ''
      + '<div class="container fused-breadcrumb"><a href="/">Home</a><span>›</span><a href="product-types">By Type</a><span>›</span><a href="'+attr(categoryHref)+'">'+esc(type)+'</a><span>›</span><strong>'+esc(title)+'</strong></div>'
      + '<section class="container fused-product-shell">'
      + '  <div class="fused-product-media">'
      + '    <button class="fused-zoom" type="button" data-lightbox="'+attr(main)+'" aria-label="View large product image">⌕</button>'
      + '    <div class="fused-main-image"><img id="managedMainImg" src="'+attr(main)+'" alt="'+attr(title)+'" decoding="async" fetchpriority="high"></div>'
      + '    <div class="fused-thumbs-wrap"><button class="fused-thumb-arrow" type="button" aria-label="Previous thumbnails">‹</button><div class="fused-thumbs">'
      + gallery.map(function(g,i){return '<button class="'+(i===0?'active':'')+'" type="button" data-img="'+attr(g)+'"><img src="'+attr(g)+'" alt="'+attr(title)+' image '+(i+1)+'" loading="lazy" decoding="async"></button>';}).join('')
      + '    </div><button class="fused-thumb-arrow" type="button" aria-label="Next thumbnails">›</button></div>'
      + '  </div>'
      + '  <div class="fused-product-summary">'
      + '    <p class="fused-kicker">OEM / ODM Custom Bag</p>'
      + '    <h1'+(detailTitle ? ' class="fused-compact-product-title"' : '')+'>'+esc(detailTitle || title)+'</h1>'
      + '    <p class="fused-subtitle">'+esc(subtitle)+'</p>'
      + tierMarkup
      + '    <div class="fused-pills">'
      +        pill(clean(p.productType || type), categoryHref, '▣')
      +        pill(short(material, 36), materialHref, '◇')
      +        pill(short(app, 34), appHref, '◉')
      + '    </div>'
      + '    <p class="fused-summary-text">'+esc(overview)+'</p>'
      + priceMarkup
      + '    <div class="fused-cta-row"><a class="fused-btn fused-btn-primary" href="contact?product='+encodeURIComponent(title)+'#design-brief">✉ Get A Quote</a><a class="fused-btn fused-btn-outline" target="_blank" rel="noopener" href="'+attr(whatsappUrl(title))+'">☏ WhatsApp</a></div>'
      + '    <div class="fused-service-row">'
      +        benefit('OEM/ODM','Custom Service','▢')
      +        benefit('Low MOQ','Flexible Order','◎')
      +        benefit('Global Shipping','On-time Delivery','▱')
      +        benefit('Quality Assurance','Strict QC','◇')
      + '    </div>'
      + '  </div>'
      + '</section>'
      + '<section class="container fused-overview-section">'
      + '  <div class="fused-section-head"><h2>Product Overview</h2><p>We combine premium materials and factory craftsmanship to help brands create practical, retail-ready custom bag products.</p></div>'
      + '  <div class="fused-overview-grid">'
      +      specCard('Material', material, '▰')
      +      specCard('Use Case', app, '▣')
      +      specCard('Logo', logoText, '◇')
      +      specCard('MOQ', moqText, '▧')
      + '  </div>'
      + '</section>'
      + '<section class="container fused-spec-section">'
      + '  <div class="fused-spec-intro">'
      + '    <p class="fused-mini-kicker">Customization Support</p>'
      + '    <h2>'+esc(specHeading)+'</h2>'
      + '    <p>'+esc(specIntro)+'</p>'
      + '    <ul class="fused-spec-list">'+specChecklist.map(function(check){return '<li>'+esc(check)+'</li>';}).join('')+'</ul>'
      + '    <div class="fused-spec-cta"><a href="contact?product='+encodeURIComponent(title)+'#design-brief">Send Custom Request</a><a class="secondary" href="'+attr(whatsappUrl(title))+'" target="_blank" rel="noopener">Ask On WhatsApp</a></div>'
      + '  </div>'
      + '  <div class="fused-spec-table-card"><h3 id="purchasing-information-title">Purchasing Information</h3><table class="fused-spec-table" aria-labelledby="purchasing-information-title"><tbody>'+ specRows +'</tbody></table></div>'
      + '</section>'
      + '<section class="container fused-photo-section">'
      + '  <div class="fused-section-head fused-photo-head"><div><h2>Product Detail Photos</h2><p>Review material texture, inner structure, zipper details, logo position and practical use scenarios.</p></div><a href="contact?product='+encodeURIComponent(title)+'#design-brief">View More Details →</a></div>'
      + '  <div class="fused-photo-grid">'
      + detailPhotos.slice(0,4).map(function(g,i){return '<button type="button" class="fused-detail-photo" data-lightbox="'+attr(g)+'"><img src="'+attr(g)+'" alt="'+attr(title)+' detail photo '+(i+1)+'" loading="lazy" decoding="async"></button>';}).join('')
      + '  </div>'
      + '</section>'
      + '<section class="container fused-support-strip">'
      +      benefit('Premium Materials','Selected fabrics for target markets and price levels.','✓')
      +      benefit('Custom Branding','Logo methods and placements can match your brand identity.','✎')
      +      benefit('Flexible Customization','Size, structure, color, lining and packing can be adjusted.','⌁')
      +      benefit('Reliable Quality','Export QC helps every pouch meet order requirements.','◆')
      + '</section>'
      + lightboxMarkup;
  }

  function bindGallery(mount){
    var buttons = mount.querySelectorAll('button[data-img]');
    var mainImg = mount.querySelector('#managedMainImg');
    var zoom = mount.querySelector('.fused-zoom, .olaybag-main-image');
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
  if(mount.querySelector('.fused-product-shell, .olaybag-product')){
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
    fetch('data/alibaba-product-offers.json', {cache:'no-store'})
      .then(function(r){ return r.ok ? r.json() : null; })
      .catch(function(){ return null; })
  ])
    .then(function([product, offers]){
      var offer = offers && offers.currency === 'USD' && offers.products && offers.products[slug];
      var listing = offer && image(offer.siteImage) === image(product.mainImage) ? offer : undefined;
      var meta = productMeta(product, slug);
      document.title = meta.title;
      document.querySelector('meta[name="description"]').content = meta.description;
      var canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = meta.canonical;
      document.head.appendChild(canonical);
      mount.innerHTML = renderProduct(product, slug, listing);
      bindGallery(mount);
    })
    .catch(function(){
      mount.innerHTML = '<div class="container"><div class="managed-empty"><h2>Product not found</h2><p>This product page is currently unavailable. Please return to the catalog or contact us for assistance.</p><a class="btn primary" href="product-types">Back To Products</a></div></div>';
    });
})();
