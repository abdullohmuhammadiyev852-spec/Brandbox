document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('siteHeader');
    const brandButtons = document.querySelectorAll('.nav-brand-btn');
    const megaMenus = document.querySelectorAll('.mega-menu');
    const backdrop = document.getElementById('megaBackdrop');

    // Sahifa pastga surganda navbar shaffoflanishi
    const handleScroll = () => {
        if (!header) return;
        if (window.scrollY > 24) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Brend bosilganda Mega Menu silliq ochish/yopish
    const closeAllMenus = () => {
        megaMenus.forEach((menu) => menu.classList.remove('open'));
        brandButtons.forEach((btn) => btn.classList.remove('active'));
        if (backdrop) backdrop.classList.remove('open');
    };

    brandButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-brand-target');
            const targetMenu = document.getElementById(targetId);
            const isAlreadyOpen = targetMenu && targetMenu.classList.contains('open');

            closeAllMenus();

            if (!isAlreadyOpen && targetMenu) {
                targetMenu.classList.add('open');
                btn.classList.add('active');
                if (backdrop) backdrop.classList.add('open');
            }
        });
    });

    if (backdrop) {
        backdrop.addEventListener('click', closeAllMenus);
    }

    // Slide-over Savatcha (Cart Drawer) boshqaruvi
    const CART_KEY = 'brandbox_cart_v1';
    const cartDrawer = document.getElementById('cartDrawer');
    const cartBackdrop = document.getElementById('cartBackdrop');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartCountEl = document.getElementById('cartCount');
    const cartDrawerSubtitle = document.getElementById('cartDrawerSubtitle');
    const cartSubtotalEl = document.getElementById('cartSubtotal');
    const goToCheckoutBtn = document.getElementById('goToCheckoutBtn');

    const loadCart = () => {
        try {
            const raw = localStorage.getItem(CART_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    };

    let cart = loadCart();

    const saveCart = () => {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCart();
        renderCheckoutSummary();
    };

    const openCart = () => {
        closeAllMenus();
        if (cartDrawer) cartDrawer.classList.add('open');
        if (cartBackdrop) cartBackdrop.classList.add('open');
    };

    const closeCart = () => {
        if (cartDrawer) cartDrawer.classList.remove('open');
        if (cartBackdrop) cartBackdrop.classList.remove('open');
    };

    if (openCartBtn) openCartBtn.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllMenus();
            closeCart();
        }
    });

    const addItemToCart = (item) => {
        const existing = cart.find(
            (x) => String(x.variant_id) === String(item.variant_id) && x.ulchami === item.ulchami
        );
        if (existing) {
            existing.soni += item.soni || 1;
        } else {
            cart.push({ ...item, soni: item.soni || 1 });
        }
        saveCart();
    };

    const updateQty = (index, delta) => {
        if (!cart[index]) return;
        cart[index].soni += delta;
        if (cart[index].soni <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
    };

    const removeCartItem = (index) => {
        if (!cart[index]) return;
        cart.splice(index, 1);
        saveCart();
    };

    const renderCart = () => {
        const totalQty = cart.reduce((acc, item) => acc + Number(item.soni || 1), 0);
        const totalSum = cart.reduce((acc, item) => acc + Number(item.narxi || 0) * Number(item.soni || 1), 0);

        if (cartCountEl) cartCountEl.textContent = String(totalQty);
        if (cartDrawerSubtitle) cartDrawerSubtitle.textContent = `${totalQty} ta mahsulot`;
        if (cartSubtotalEl) cartSubtotalEl.textContent = `${totalSum.toLocaleString('uz-UZ')} so'm`;

        if (goToCheckoutBtn) {
            goToCheckoutBtn.style.opacity = cart.length === 0 ? '0.5' : '1';
        }

        if (!cartItemsContainer) return;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="cart-empty-state">Savatchangiz hozircha bo\'sh</div>';
            return;
        }

        cartItemsContainer.innerHTML = '';
        cart.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'cart-item';

            const imgHtml = item.rasmi
                ? `<img src="${item.rasmi}" alt="${item.mahsulot_nomi}">`
                : `<span>${(item.mahsulot_nomi || 'B').slice(0, 1)}</span>`;

            row.innerHTML = `
                <div class="cart-item-img">${imgHtml}</div>
                <div>
                    <div class="cart-item-title">${item.mahsulot_nomi}</div>
                    <div class="cart-item-meta">${item.brend_nomi ? item.brend_nomi + ' • ' : ''}${item.rangi} • ${item.ulchami}</div>
                    <div class="cart-item-bottom">
                        <div class="qty-box">
                            <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}">−</button>
                            <span class="qty-val">${item.soni}</span>
                            <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
                        </div>
                        <strong>${(Number(item.narxi) * Number(item.soni)).toLocaleString('uz-UZ')} so'm</strong>
                        <button type="button" class="cart-remove-btn" data-action="rem" data-idx="${idx}">O'chirish</button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });

        cartItemsContainer.querySelectorAll('[data-action]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.getAttribute('data-idx'));
                const action = btn.getAttribute('data-action');
                if (action === 'inc') updateQty(idx, 1);
                if (action === 'dec') updateQty(idx, -1);
                if (action === 'rem') removeCartItem(idx);
            });
        });
    };

// Hero slayd-shou (Admin paneldan keladigan dinamik slaydlar)
    const heroSlidesScript = document.getElementById('heroSlidesData');
    let slides = [];
    if (heroSlidesScript) {
        try {
            slides = JSON.parse(heroSlidesScript.textContent || '[]');
        } catch (e) {
            slides = [];
        }
    }

    const heroCard = document.getElementById('heroCard');
    const heroVideo = document.getElementById('heroVideo');
    const heroBgImg = document.getElementById('heroBgImg');
    const heroContent = document.querySelector('.hero-content');
    const heroBadge = document.getElementById('heroBadge');
    const heroTitle = document.getElementById('heroTitle');
    const heroSubtitle = document.getElementById('heroSubtitle');
    const heroCta = document.getElementById('heroCta');
    const heroDots = document.querySelectorAll('.hero-dot');

    heroDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const idx = Number(dot.getAttribute('data-slide'));
            const item = slides[idx];
            if (!item || !heroCard) return;

            heroDots.forEach((d) => d.classList.remove('active'));
            dot.classList.add('active');

            if (heroVideo) {
                if (item.video) {
                    heroVideo.style.display = 'block';
                    if (heroVideo.getAttribute('src') !== item.video) {
                        heroVideo.setAttribute('src', item.video);
                        heroVideo.load();
                    }
                    heroVideo.play().catch(() => {});
                } else {
                    heroVideo.pause();
                    heroVideo.style.display = 'none';
                }
            }

            if (heroBgImg) {
                if (!item.video && item.rasm) {
                    heroBgImg.src = item.rasm;
                    heroBgImg.style.display = 'block';
                } else {
                    heroBgImg.style.display = 'none';
                }
            }

            if (heroContent) {
                heroContent.classList.add('sliding');
                setTimeout(() => {
                    if (heroBadge) heroBadge.textContent = item.yorliq || '';
                    if (heroTitle) heroTitle.textContent = item.sarlavha || '';
                    if (heroSubtitle) heroSubtitle.textContent = item.tavsif || '';
                    if (heroCta) {
                        heroCta.textContent = item.tugma_matni || "Katalogga o'tish →";
                        heroCta.setAttribute('href', item.tugma_havola || '/katalog/');
                    }
                    heroContent.classList.remove('sliding');
                }, 170);
            }
        });
    });

    // Product Detail sahifasi logikasi
    const variantsScript = document.getElementById('variantsData');
    if (variantsScript) {
        let variants = [];
        try {
            variants = JSON.parse(variantsScript.textContent || '[]');
        } catch (err) {
            variants = [];
        }

        const swatchBtns = document.querySelectorAll('.swatch-btn');
        const genderTabs = document.getElementById('genderTabs');
        const genderBtns = document.querySelectorAll('.gender-btn');
        const sizeGrid = document.getElementById('sizeGrid');
        const selectedVariantInput = document.getElementById('selectedVariantId');
        const priceEl = document.getElementById('detailPrice');
        const oldPriceEl = document.getElementById('detailOldPrice');
        const colorLabelEl = document.getElementById('selectedColorLabel');
        const stockHintEl = document.getElementById('stockHint');
        const mainImgEl = document.getElementById('mainGalleryImg');
        const placeholderEl = document.getElementById('galleryPlaceholder');
        const counterEl = document.getElementById('galleryCounter');
        const buyNowBtn = document.getElementById('buyNowBtn');
        const addToBagBtn = document.getElementById('addToBagBtn');

        let genderThumb = null;
        if (genderTabs && genderBtns.length > 0) {
            genderThumb = document.createElement('span');
            genderThumb.className = 'gender-thumb';
            genderTabs.prepend(genderThumb);
        }

        const syncGenderThumb = () => {
            if (!genderThumb || !genderTabs) return;
            const activeBtn = genderTabs.querySelector('.gender-btn.active');
            if (!activeBtn) return;
            const tabsRect = genderTabs.getBoundingClientRect();
            const btnRect = activeBtn.getBoundingClientRect();
            const offsetX = btnRect.left - tabsRect.left - 4;
            genderThumb.style.width = `${btnRect.width}px`;
            genderThumb.style.transform = `translateX(${offsetX}px)`;
        };

        let selectedColor = swatchBtns.length ? swatchBtns[0].getAttribute('data-color') : null;
        let selectedGender = 'erkaklar';
        let selectedVariantObj = null;
        let galleryImages = [];
        let galleryIndex = 0;

        if (variants.length > 0) {
            const hasDefaultGender = variants.some((v) => v.jinsi === selectedGender);
            if (!hasDefaultGender) {
                selectedGender = variants[0].jinsi;
                genderBtns.forEach((b) => {
                    b.classList.toggle('active', b.getAttribute('data-gender') === selectedGender);
                });
            }
        }

        const updateGalleryCounter = () => {
            if (!counterEl) return;
            const total = galleryImages.length || 1;
            counterEl.textContent = `${galleryIndex + 1} / ${total}`;
        };

        const setGalleryImage = (url) => {
            if (!mainImgEl) return;
            if (url) {
                mainImgEl.classList.add('switching');
                setTimeout(() => {
                    mainImgEl.src = url;
                    mainImgEl.style.display = 'block';
                    if (placeholderEl) placeholderEl.style.display = 'none';
                    mainImgEl.classList.remove('switching');
                }, 120);
            } else {
                mainImgEl.style.display = 'none';
                if (placeholderEl) placeholderEl.style.display = 'flex';
            }
        };

        const rebuildGallery = (filteredVariants) => {
            const imgs = [];
            filteredVariants.forEach((v) => {
                if (v.rasmi && !imgs.includes(v.rasmi)) {
                    imgs.push(v.rasmi);
                }
            });
            if (imgs.length === 0 && mainImgEl && mainImgEl.getAttribute('src')) {
                imgs.push(mainImgEl.getAttribute('src'));
            }
            galleryImages = imgs;
            galleryIndex = 0;
            if (galleryImages.length > 0) {
                setGalleryImage(galleryImages[0]);
            }
            updateGalleryCounter();
        };

        const updateActionButtonsState = () => {
            const hasSize = Boolean(selectedVariantObj);
            if (buyNowBtn) buyNowBtn.classList.toggle('ready', hasSize);
            if (addToBagBtn) addToBagBtn.classList.toggle('ready', hasSize);
        };

        const renderPrice = (variantObj) => {
            if (!variantObj || !priceEl) return;
            priceEl.textContent = `${Number(variantObj.narxi).toLocaleString('uz-UZ')} so'm`;
            if (oldPriceEl) {
                if (variantObj.eski_narxi) {
                    oldPriceEl.textContent = `${Number(variantObj.eski_narxi).toLocaleString('uz-UZ')} so'm`;
                } else {
                    oldPriceEl.textContent = '';
                }
            }
        };

        const refreshVariantsUI = () => {
            let matching = variants.filter((v) => {
                const colorOk = !selectedColor || v.rangi === selectedColor;
                const genderOk = !selectedGender || v.jinsi === selectedGender;
                return colorOk && genderOk;
            });

            if (matching.length === 0 && selectedColor) {
                matching = variants.filter((v) => v.rangi === selectedColor);
            }
            if (matching.length === 0) {
                matching = variants;
            }

            if (colorLabelEl && selectedColor) {
                colorLabelEl.textContent = selectedColor;
            }

            if (matching.length > 0) {
                renderPrice(matching[0]);
            }

            selectedVariantObj = null;
            if (selectedVariantInput) selectedVariantInput.value = '';

            if (sizeGrid) {
                sizeGrid.innerHTML = '';
                const seenSizes = new Set();
                const uniqueVariants = matching.filter((v) => {
                    if (seenSizes.has(v.ulchami)) return false;
                    seenSizes.add(v.ulchami);
                    return true;
                });

                if (uniqueVariants.length === 0) {
                    sizeGrid.innerHTML = '<div class="size-empty-box">Bu tanlov bo\'yicha o\'lcham topilmadi</div>';
                } else {
                    uniqueVariants.forEach((v) => {
                        const tile = document.createElement('button');
                        tile.type = 'button';
                        tile.className = 'size-tile';
                        tile.textContent = v.ulchami;

                        const isAvailable = Number(v.soni) > 0;
                        if (!isAvailable) {
                            tile.disabled = true;
                            tile.classList.add('out-of-stock');
                        }

                        tile.addEventListener('click', () => {
                            if (!isAvailable) return;
                            sizeGrid.querySelectorAll('.size-tile').forEach((t) => t.classList.remove('active'));
                            tile.classList.add('active');
                            selectedVariantObj = v;
                            if (selectedVariantInput) selectedVariantInput.value = String(v.id);
                            renderPrice(v);
                            if (stockHintEl) {
                                stockHintEl.textContent = `Omborda: ${v.soni} dona`;
                            }
                            updateActionButtonsState();
                        });

                        sizeGrid.appendChild(tile);
                    });
                }
            }

            if (stockHintEl) stockHintEl.textContent = '';
            rebuildGallery(matching);
            updateActionButtonsState();
            syncGenderThumb();
        };

        swatchBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                swatchBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                selectedColor = btn.getAttribute('data-color');
                refreshVariantsUI();
            });
        });

        genderBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                genderBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                selectedGender = btn.getAttribute('data-gender');
                refreshVariantsUI();
            });
        });

        window.addEventListener('resize', syncGenderThumb);

        const prevImgBtn = document.getElementById('prevImgBtn');
        const nextImgBtn = document.getElementById('nextImgBtn');

        if (prevImgBtn) {
            prevImgBtn.addEventListener('click', () => {
                if (galleryImages.length <= 1) return;
                galleryIndex = (galleryIndex - 1 + galleryImages.length) % galleryImages.length;
                setGalleryImage(galleryImages[galleryIndex]);
                updateGalleryCounter();
            });
        }

        if (nextImgBtn) {
            nextImgBtn.addEventListener('click', () => {
                if (galleryImages.length <= 1) return;
                galleryIndex = (galleryIndex + 1) % galleryImages.length;
                setGalleryImage(galleryImages[galleryIndex]);
                updateGalleryCounter();
            });
        }

        document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const targetId = trigger.getAttribute('data-acc');
                const body = document.getElementById(targetId);
                if (!body) return;
                const isOpen = body.classList.contains('open');
                body.classList.toggle('open', !isOpen);
                trigger.classList.toggle('open', !isOpen);
            });
        });

        const buildCartItemFromSelection = () => {
            if (!selectedVariantObj) {
                if (stockHintEl) stockHintEl.textContent = "Avval o'lchamni tanlang!";
                return null;
            }
            return {
                variant_id: selectedVariantObj.id,
                mahsulot_nomi: selectedVariantObj.mahsulot_nomi,
                brend_nomi: selectedVariantObj.brend_nomi,
                rangi: selectedVariantObj.rangi,
                jinsi: selectedVariantObj.jinsi,
                ulchami: selectedVariantObj.ulchami,
                narxi: Number(selectedVariantObj.narxi),
                rasmi: selectedVariantObj.rasmi || (galleryImages[0] || ''),
                soni: 1,
            };
        };

        if (addToBagBtn) {
            addToBagBtn.addEventListener('click', () => {
                const item = buildCartItemFromSelection();
                if (!item) return;
                addItemToCart(item);
                openCart();
            });
        }

        if (buyNowBtn) {
            buyNowBtn.addEventListener('click', () => {
                const item = buildCartItemFromSelection();
                if (!item) return;
                addItemToCart(item);
                window.location.href = '/buyurtma/';
            });
        }

        refreshVariantsUI();
    }

    // Checkout sahifasi logikasi
    const renderCheckoutSummary = () => {
        const summaryItemsEl = document.getElementById('checkoutSummaryItems');
        const totalAmountEl = document.getElementById('checkoutTotalAmount');
        const hiddenCartInput = document.getElementById('checkoutCartJson');

        if (hiddenCartInput) {
            hiddenCartInput.value = JSON.stringify(cart);
        }

        if (!summaryItemsEl) return;

        const totalSum = cart.reduce((acc, item) => acc + Number(item.narxi || 0) * Number(item.soni || 1), 0);
        if (totalAmountEl) {
            totalAmountEl.textContent = `${totalSum.toLocaleString('uz-UZ')} so'm`;
        }

        if (cart.length === 0) {
            summaryItemsEl.innerHTML = '<div class="cart-empty-state">Savatcha bo\'sh</div>';
            return;
        }

        summaryItemsEl.innerHTML = '';
        cart.forEach((item) => {
            const div = document.createElement('div');
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.fontSize = '14px';
            div.innerHTML = `
                <span>${item.mahsulot_nomi} (${item.rangi}, ${item.ulchami}) × ${item.soni}</span>
                <strong>${(Number(item.narxi) * Number(item.soni)).toLocaleString('uz-UZ')} so'm</strong>
            `;
            summaryItemsEl.appendChild(div);
        });
    };

    document.querySelectorAll('.payment-card').forEach((card) => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.payment-card').forEach((c) => c.classList.remove('active'));
            card.classList.add('active');
        });
    });

    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', () => {
            const hiddenCartInput = document.getElementById('checkoutCartJson');
            if (hiddenCartInput) {
                hiddenCartInput.value = JSON.stringify(cart);
            }
        });
    }

    // Muvaffaqiyatli buyurtmadan keyin savatchani tozalash
    const successEl = document.querySelector('[data-clear-cart="true"]');
    if (successEl) {
        cart = [];
        saveCart();
    } else {
        renderCart();
        renderCheckoutSummary();
    }
});
slides