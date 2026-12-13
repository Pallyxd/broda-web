/**
 * BRODA — Aplicación Principal v2.0
 * Manejo de catálogo unificado (Polera / Polo / Imagen de Diseño),
 * filtros dinámicos por serie, tallas S-L + XL (Consultar) y pedidos por WhatsApp.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const config = window.BRODA_CONFIG || {};
  let allProducts = [];
  let currentActiveSerie = 'TODOS';

  // Referencias al DOM
  const filterContainer = document.getElementById('seriesFilters');
  const productsContainer = document.getElementById('productsGrid');
  const modalOverlay = document.getElementById('zoomModal');
  const modalImg = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalViewTabs = document.getElementById('modalViewTabs');
  const modalClose = document.getElementById('modalClose');
  const heroWhatsAppBtn = document.getElementById('heroWhatsAppBtn');
  const customQuoteBtn = document.getElementById('customQuoteBtn');
  const floatingWhatsApp = document.getElementById('floatingWhatsApp');
  const socialInstagramBtn = document.getElementById('socialInstagramBtn');
  const socialTikTokBtn = document.getElementById('socialTikTokBtn');
  const heroMarquee = document.getElementById('heroMarquee');

  /**
   * Aplica la configuración opcional de config.js sobre las variables CSS del Marquee
   * (La animación en sí es 100% CSS puro con @keyframes)
   */
  if (heroMarquee && config.heroMarquee) {
    const mq = config.heroMarquee;
    if (typeof mq.durationSeconds === 'number' && mq.durationSeconds > 0) {
      heroMarquee.style.setProperty('--marquee-duration', `${mq.durationSeconds}s`);
    }
    if (mq.direction) {
      const dir = String(mq.direction).toLowerCase();
      const cssDir = (dir === 'ltr' || dir === 'reverse') ? 'reverse' : 'normal';
      heroMarquee.style.setProperty('--marquee-direction', cssDir);
    }
    if (typeof mq.pauseOnHover === 'boolean') {
      heroMarquee.style.setProperty('--marquee-hover-state', mq.pauseOnHover ? 'paused' : 'running');
    }
    if (mq.gap) {
      heroMarquee.style.setProperty('--marquee-gap', String(mq.gap));
    }
    if (mq.edgeFade !== undefined && mq.edgeFade !== null) {
      heroMarquee.style.setProperty('--marquee-fade-width', String(mq.edgeFade));
    }
  }

  /**
   * Mapeo de nombres de colores en español a códigos HEX
   */
  const COLOR_HEX_MAP = {
    'negro': '#111111',
    'blanco': '#FFFFFF',
    'celeste': '#A7C7E7',
    'plomo': '#8E8E93',
    'gris': '#8E8E93',
    'azul': '#0C0ED6',
    'azul marino': '#080E45',
    'beige': '#E6DDC4',
    'crema': '#F3ECD8',
    'rojo': '#C91818',
    'verde': '#2D6A4F',
    'lila': '#C8B6FF',
    'rosado': '#FFB5A7'
  };

  function getColorHex(colorName) {
    const clean = colorName.toLowerCase().trim();
    return COLOR_HEX_MAP[clean] || '#CCCCCC';
  }

  /**
   * Escapa caracteres especiales HTML para prevenir inyección XSS en plantillas
   */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Valida URLs de imagen permitiendo solo https:// o rutas relativas locales seguras
   */
  function sanitizeImageUrl(url) {
    const raw = String(url ?? '').trim();
    if (!raw) return '';
    if (/[\s"'<>`]/.test(raw)) return '';
    if (raw.startsWith('//')) return '';
    if (raw.startsWith('assets/') || raw.startsWith('./assets/') || raw.startsWith('/assets/')) {
      return raw;
    }
    try {
      const parsed = new URL(raw);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  /**
   * Construye el enlace para WhatsApp
   */
  function createWhatsAppLink(message) {
    const phone = (config.whatsappPhone || '51983532252').replace(/[^0-9]/g, '');
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  // Configurar botones fijos de WhatsApp
  if (heroWhatsAppBtn && config.messages) {
    heroWhatsAppBtn.href = createWhatsAppLink(config.messages.general());
  }
  if (customQuoteBtn && config.messages) {
    customQuoteBtn.href = createWhatsAppLink(config.messages.customEmbroidery());
  }
  if (floatingWhatsApp && config.messages) {
    floatingWhatsApp.href = createWhatsAppLink(config.messages.general());
  }

  // Configurar enlaces a redes sociales desde config.js
  if (socialInstagramBtn && config.socials && config.socials.instagram) {
    socialInstagramBtn.href = config.socials.instagram;
  }
  if (socialTikTokBtn && config.socials && config.socials.tiktok) {
    socialTikTokBtn.href = config.socials.tiktok;
  }

  /**
   * Cambiar pestañas en la Guía de Tallas (Polera vs Polo)
   */
  window.switchSizeGuide = function (type) {
    const tablePolera = document.getElementById('sizeTablePolera');
    const tablePolo = document.getElementById('sizeTablePolo');
    const tabPolera = document.getElementById('tabSizePolera');
    const tabPolo = document.getElementById('tabSizePolo');

    if (type === 'polo') {
      if (tablePolera) tablePolera.style.display = 'none';
      if (tablePolo) tablePolo.style.display = 'block';
      if (tabPolera) tabPolera.classList.remove('active');
      if (tabPolo) tabPolo.classList.add('active');
    } else {
      if (tablePolera) tablePolera.style.display = 'block';
      if (tablePolo) tablePolo.style.display = 'none';
      if (tabPolera) tabPolera.classList.add('active');
      if (tabPolo) tabPolo.classList.remove('active');
    }
  };

  // Eventos CSP-safe para pestañas de Guía de Tallas (sin onclick inline en HTML)
  const tabSizePoleraBtn = document.getElementById('tabSizePolera');
  const tabSizePoloBtn = document.getElementById('tabSizePolo');
  if (tabSizePoleraBtn) tabSizePoleraBtn.addEventListener('click', () => window.switchSizeGuide('polera'));
  if (tabSizePoloBtn) tabSizePoloBtn.addEventListener('click', () => window.switchSizeGuide('polo'));

  /**
   * Modal de Zoom con soporte para alternar entre Polera, Polo y Solo Diseño
   */
  window.openZoom = function (imgUrl, title) {
    if (!modalOverlay || !modalImg) return;
    const safeUrl = sanitizeImageUrl(imgUrl);
    if (!safeUrl) return;
    modalImg.src = safeUrl;
    modalImg.alt = title;
    if (modalTitle) modalTitle.textContent = title;
    if (modalViewTabs) modalViewTabs.style.display = 'none';
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.openProductModal = function (product, activeView) {
    if (!modalOverlay || !modalImg) return;
    const currency = config.currency || 'S/.';
    const pPolera = Number(product.precioPolera) || 0;
    const pPolo = Number(product.precioPolo) || 0;
    const imgPolera = sanitizeImageUrl(product.imagenPolera);
    const imgPolo = sanitizeImageUrl(product.imagenPolo);
    const imgDiseno = sanitizeImageUrl(product.imagenDiseno);

    const views = [];
    if (pPolera > 0 && imgPolera) {
      views.push({ key: 'polera', label: `🧥 Polera (${currency} ${pPolera})`, url: imgPolera });
    }
    if (pPolo > 0 && imgPolo) {
      views.push({ key: 'polo', label: `👕 Polo (${currency} ${pPolo})`, url: imgPolo });
    }
    if (imgDiseno) {
      views.push({ key: 'diseno', label: `🔍 Solo Diseño Bordado`, url: imgDiseno });
    }
    if (views.length === 0) return;

    function setModalView(vKey) {
      const target = views.find(v => v.key === vKey) || views[0];
      if (!target) return;
      modalImg.src = target.url;
      modalImg.alt = `${product.nombre} - ${target.label}`;
      if (modalTitle) modalTitle.textContent = `${product.nombre}`;
      if (modalSubtitle) {
        modalSubtitle.textContent = vKey === 'diseno'
          ? 'Vista exclusiva de la matriz de bordado en alta densidad'
          : `${target.label} • Tallas S, M, L y XL (Consultar)`;
      }
      if (modalViewTabs) {
        modalViewTabs.querySelectorAll('.modal-tab-btn').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-view') === target.key);
        });
      }
    }

    if (modalViewTabs && views.length > 1) {
      modalViewTabs.style.display = 'flex';
      modalViewTabs.innerHTML = '';
      views.forEach(v => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'modal-tab-btn';
        b.setAttribute('data-view', v.key);
        b.textContent = v.label;
        b.addEventListener('click', () => setModalView(v.key));
        modalViewTabs.appendChild(b);
      });
    } else if (modalViewTabs) {
      modalViewTabs.style.display = 'none';
    }

    setModalView(activeView || 'polera');
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  function closeZoom() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeZoom);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeZoom();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeZoom();
  });

  /**
   * Renderizar pestañas dinámicas de series
   */
  function renderSeriesTabs() {
    if (!filterContainer) return;
    filterContainer.innerHTML = '';

    const seriesSet = new Set();
    allProducts.forEach(p => {
      if (p.serie && p.serie.trim()) seriesSet.add(p.serie.trim());
    });

    const seriesList = ['TODOS', ...Array.from(seriesSet)];

    seriesList.forEach(serie => {
      const chip = document.createElement('button');
      chip.className = `filter-chip ${serie === currentActiveSerie ? 'active' : ''}`;
      chip.textContent = serie;
      chip.setAttribute('type', 'button');

      chip.addEventListener('click', () => {
        currentActiveSerie = serie;
        document.querySelectorAll('#seriesFilters .filter-chip').forEach(el => el.classList.remove('active'));
        chip.classList.add('active');
        renderProducts();
      });

      filterContainer.appendChild(chip);
    });
  }

  /**
   * Renderizar catálogo de productos filtrado con selector Polera / Polo / Solo Diseño
   */
  function renderProducts() {
    if (!productsContainer) return;
    productsContainer.innerHTML = '';

    const currency = config.currency || 'S/.';
    const filtered = currentActiveSerie === 'TODOS'
      ? allProducts
      : allProducts.filter(p => p.serie.trim().toUpperCase() === currentActiveSerie.toUpperCase());

    if (filtered.length === 0) {
      productsContainer.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem;">
          <p style="font-family: var(--font-mono); color: var(--color-gray-500); font-size: 1.1rem;">
            No hay diseños disponibles en esta serie por el momento.
          </p>
        </div>
      `;
      return;
    }

    filtered.forEach(product => {
      const pPolera = Number(product.precioPolera) || 0;
      const pPolo = Number(product.precioPolo) || 0;
      const imgPolera = sanitizeImageUrl(product.imagenPolera);
      const imgPolo = sanitizeImageUrl(product.imagenPolo);
      const imgDiseno = sanitizeImageUrl(product.imagenDiseno);

      const hasPolera = Boolean(imgPolera) && pPolera > 0;
      const hasPolo = Boolean(imgPolo) && pPolo > 0;

      // Estado local de la tarjeta (selecciona por defecto la prenda que sí tenga imagen)
      let selectedGarment = imgPolera ? 'polera' : (imgPolo ? 'polo' : 'polera');
      let currentViewMode = 'prenda'; // 'prenda' | 'diseno'
      let selectedColor = product.colores[0] || 'Negro';
      const defaultTallas = (Array.isArray(product.tallas) && product.tallas.length > 0)
        ? product.tallas
        : ['S', 'M', 'L', 'XL (Consultar)'];
      let selectedSize = defaultTallas.find(t => t.toUpperCase() === 'L') || defaultTallas[0];

      function getCurrentPrice() {
        return selectedGarment === 'polo' ? pPolo : pPolera;
      }

      function getCurrentImage() {
        if (currentViewMode === 'diseno' && imgDiseno) {
          return imgDiseno;
        }
        return selectedGarment === 'polo' ? imgPolo : imgPolera;
      }

      const card = document.createElement('article');
      card.className = 'product-card';
      card.id = product.id;

      // Badge
      let badgeHtml = '';
      if (product.estado && product.estado.toLowerCase().includes('nuevo')) {
        badgeHtml = `<span class="product-badge badge-new">NUEVO DROP</span>`;
      } else if (product.estado && product.estado.toLowerCase().includes('agotado')) {
        badgeHtml = `<span class="product-badge badge-soldout">AGOTADO</span>`;
      }

      // Controles flotantes de vista (Prenda vs Solo Diseño) si existe imagenDiseno
      let viewControlsHtml = '';
      if (imgDiseno) {
        viewControlsHtml = `
          <div class="media-view-controls">
            <button type="button" class="view-pill active" data-view="prenda">👕 Prenda</button>
            <button type="button" class="view-pill" data-view="diseno">🔍 Solo Diseño</button>
          </div>
        `;
      }

      const safeCurrency = escapeHtml(currency);
      const safeNombre = escapeHtml(product.nombre);
      const safeSerie = escapeHtml(product.serie);
      const safeSelectedColor = escapeHtml(selectedColor);
      const safeSelectedSize = escapeHtml(selectedSize);

      // Selector de Prenda (Polera / Polo)
      const garmentSelectorHtml = `
        <div class="garment-selector" role="group" aria-label="Tipo de prenda">
          <button type="button" class="garment-btn ${selectedGarment === 'polera' ? 'active' : ''} ${!hasPolera ? 'is-unavailable' : ''}" data-garment="polera">
            <span>🧥 POLERA</span>
            <span class="garment-btn-price">${hasPolera ? `${safeCurrency} ${pPolera}` : 'No disp.'}</span>
          </button>
          <button type="button" class="garment-btn ${selectedGarment === 'polo' ? 'active' : ''} ${!hasPolo ? 'is-unavailable' : ''}" data-garment="polo">
            <span>👕 POLO</span>
            <span class="garment-btn-price">${hasPolo ? `${safeCurrency} ${pPolo}` : 'No disp.'}</span>
          </button>
        </div>
      `;

      // Swatches de colores
      let colorsHtml = '';
      product.colores.forEach(c => {
        const hex = getColorHex(c);
        const isWhite = hex.toUpperCase() === '#FFFFFF';
        const borderStyle = isWhite ? 'border: 1px solid #D4D4D8;' : '';
        const safeColor = escapeHtml(c);
        colorsHtml += `
          <button 
            type="button" 
            class="color-swatch ${c === selectedColor ? 'active' : ''}" 
            data-color="${safeColor}"
            style="background-color: ${hex}; ${borderStyle}"
            title="${safeColor}"
            aria-label="Color ${safeColor}">
          </button>
        `;
      });

      // Cápsulas de tallas (S, M, L y XL Consultar)
      let sizesHtml = '';
      defaultTallas.forEach(s => {
        const isXL = s.toUpperCase().includes('XL') || s.toLowerCase().includes('consultar');
        const displayLabel = isXL ? 'XL · Consultar' : s;
        const safeSize = escapeHtml(s);
        const safeDisplayLabel = escapeHtml(displayLabel);
        sizesHtml += `
          <button 
            type="button" 
            class="size-btn ${isXL ? 'size-consult' : ''} ${s === selectedSize ? 'active' : ''}" 
            data-size="${safeSize}"
            title="${isXL ? 'Talla XL sujeta a consulta de stock' : 'Talla ' + safeSize}">
            ${safeDisplayLabel}
          </button>
        `;
      });

      const isAgotado = product.estado && product.estado.toLowerCase().includes('agotado');
      const safeInitialImg = escapeHtml(getCurrentImage());

      card.innerHTML = `
        <div class="product-media">
          ${badgeHtml}
          <img src="${safeInitialImg}" alt="${safeNombre}" loading="lazy" class="card-main-img">
          <div class="media-unavailable" style="display: none;">
            <div class="media-unavailable-box">
              <span class="media-unavailable-title">NO DISPONIBLE</span>
              <span class="media-unavailable-sub">Sin imagen para esta presentación</span>
            </div>
          </div>
          ${viewControlsHtml}
          <div class="zoom-hint">
            <span>Ampliar</span> 🔍
          </div>
        </div>
        <div class="product-content">
          <span class="product-serie">${safeSerie}</span>
          <h3 class="product-title">${safeNombre}</h3>
          <div class="product-price"><span class="lbl-price">${safeCurrency} ${getCurrentPrice()}</span></div>

          ${garmentSelectorHtml}

          <div class="selector-group">
            <span class="selector-label">Color: <strong class="lbl-color">${safeSelectedColor}</strong></span>
            <div class="colors-container">
              ${colorsHtml}
            </div>
          </div>

          <div class="selector-group">
            <span class="selector-label">Talla: <strong class="lbl-size">${safeSelectedSize}</strong></span>
            <div class="sizes-container">
              ${sizesHtml}
            </div>
          </div>

          <a href="#" target="_blank" rel="noopener noreferrer" class="btn-order-wa ${isAgotado ? 'disabled' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.311.045-.698.059-1.146-.086-.285-.093-.655-.234-1.127-.438-1.978-.859-3.264-2.843-3.363-2.972-.099-.13-.799-1.064-.799-2.031 0-.967.507-1.443.687-1.639.18-.197.394-.246.525-.246.132 0 .263.001.378.006.12.006.28-.046.438.334.164.394.558 1.361.607 1.46.05.099.083.214.017.346-.066.131-.099.213-.197.328-.099.115-.208.257-.297.345-.099.098-.202.204-.087.401.115.197.511.844 1.096 1.366.753.672 1.388.88 1.585.979.197.098.312.082.427-.05.115-.131.492-.574.624-.771.131-.197.263-.164.443-.098.18.066 1.146.541 1.343.64.197.098.328.147.377.23.049.082.049.475-.095.88z"/>
            </svg>
            <span class="wa-btn-text">${isAgotado ? 'CONSULTAR REPOSICIÓN' : 'PEDIR POR WHATSAPP'}</span>
          </a>
        </div>
      `;

      const mainImg = card.querySelector('.card-main-img');
      const unavailableBox = card.querySelector('.media-unavailable');
      const zoomHint = card.querySelector('.zoom-hint');
      const mediaBox = card.querySelector('.product-media');
      const lblPrice = card.querySelector('.lbl-price');
      const lblColor = card.querySelector('.lbl-color');
      const lblSize = card.querySelector('.lbl-size');
      const waLink = card.querySelector('.btn-order-wa');
      const waBtnText = card.querySelector('.wa-btn-text');
      const garmentBtns = card.querySelectorAll('.garment-btn');
      const viewPills = card.querySelectorAll('.view-pill');
      const colorBtns = card.querySelectorAll('.color-swatch');
      const sizeBtns = card.querySelectorAll('.size-btn');

      function setMediaState(hasImage) {
        if (mainImg) mainImg.style.display = hasImage ? 'block' : 'none';
        if (unavailableBox) unavailableBox.style.display = hasImage ? 'none' : 'flex';
        if (zoomHint) zoomHint.style.display = hasImage ? '' : 'none';
        if (mediaBox) mediaBox.style.cursor = hasImage ? 'zoom-in' : 'default';
      }

      if (mainImg) {
        mainImg.addEventListener('error', () => {
          setMediaState(false);
        });
      }

      function updateCardUI() {
        const currentImgUrl = getCurrentImage();
        const priceVal = getCurrentPrice();
        const garmentImgUrl = selectedGarment === 'polo' ? imgPolo : imgPolera;
        const isGarmentAvailable = Boolean(garmentImgUrl) && priceVal > 0;

        if (currentImgUrl) {
          if (mainImg) mainImg.src = currentImgUrl;
          setMediaState(true);
        } else {
          if (mainImg) mainImg.removeAttribute('src');
          setMediaState(false);
        }

        if (lblPrice) {
          if (priceVal > 0 && garmentImgUrl) {
            lblPrice.textContent = `${currency} ${priceVal}`;
            lblPrice.classList.remove('lbl-price-unavailable');
          } else {
            lblPrice.textContent = 'No disponible';
            lblPrice.classList.add('lbl-price-unavailable');
          }
        }

        const isConsult = String(selectedSize).toUpperCase().includes('XL') || String(selectedSize).toLowerCase().includes('consultar');

        if (waLink) {
          if (!isGarmentAvailable && !isAgotado) {
            waLink.classList.add('disabled');
            waLink.setAttribute('aria-disabled', 'true');
            if (waBtnText) waBtnText.textContent = 'NO DISPONIBLE';
          } else {
            waLink.classList.toggle('disabled', isAgotado);
            waLink.removeAttribute('aria-disabled');
            if (waBtnText && !isAgotado) {
              waBtnText.textContent = isConsult ? 'CONSULTAR TALLA XL' : 'PEDIR POR WHATSAPP';
            }
          }
        }

        if (config.messages && isGarmentAvailable) {
          const msg = config.messages.order(product, selectedSize, selectedColor, selectedGarment, priceVal);
          waLink.href = createWhatsAppLink(msg);
        } else if (waLink) {
          waLink.href = '#';
        }
      }

      // Clic en la imagen abre el modal con pestañas (Polera / Polo / Solo Diseño)
      if (mediaBox) {
        mediaBox.addEventListener('click', (e) => {
          if (e.target.closest('.view-pill')) return;
          if (!getCurrentImage()) return;
          const activeModalView = currentViewMode === 'diseno' ? 'diseno' : selectedGarment;
          window.openProductModal(product, activeModalView);
        });
      }

      // Eventos de selector de prenda (Polera vs Polo)
      garmentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          selectedGarment = btn.getAttribute('data-garment');
          currentViewMode = 'prenda';
          garmentBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          viewPills.forEach(vp => vp.classList.toggle('active', vp.getAttribute('data-view') === 'prenda'));
          updateCardUI();
        });
      });

      // Eventos de vista (Prenda vs Solo Diseño)
      viewPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
          e.stopPropagation();
          currentViewMode = pill.getAttribute('data-view');
          viewPills.forEach(vp => vp.classList.remove('active'));
          pill.classList.add('active');
          updateCardUI();
        });
      });

      // Eventos de selección de color
      colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          selectedColor = btn.getAttribute('data-color');
          colorBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (lblColor) lblColor.textContent = selectedColor;
          updateCardUI();
        });
      });

      // Eventos de selección de talla
      sizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          selectedSize = btn.getAttribute('data-size');
          sizeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (lblSize) lblSize.textContent = selectedSize;
          updateCardUI();
        });
      });

      updateCardUI();
      productsContainer.appendChild(card);
    });
  }

  /**
   * Acordeón de Preguntas Frecuentes
   */
  const faqHeaders = document.querySelectorAll('.faq-header');
  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const card = header.parentElement;
      card.classList.toggle('open');
    });
  });

  // Inicialización de la aplicación
  try {
    if (typeof window.fetchBrodaProducts === 'function') {
      allProducts = await window.fetchBrodaProducts();
    } else {
      allProducts = window.FALLBACK_PRODUCTS || [];
    }
  } catch (err) {
    console.error('[BRODA] Error al inicializar productos:', err);
    allProducts = window.FALLBACK_PRODUCTS || [];
  }

  renderSeriesTabs();
  renderProducts();
});
