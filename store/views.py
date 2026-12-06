import json
from decimal import Decimal
from django.shortcuts import render, get_object_or_404, redirect
from django.db import transaction
from .models import Brand, Category, Product, ProductVariant, Order, OrderItem
from .models import Brand, Category, Product, ProductVariant, Order, OrderItem, HeroSlide


def home(request):
    slaydlar = HeroSlide.objects.filter(faol=True)
    brendlar = Brand.objects.filter(faol=True)
    mahsulotlar = Product.objects.filter(faol=True).select_related(
        'kategoriya', 'kategoriya__brend'
    ).prefetch_related('variantlar')[:12]

    slaydlar_data = [
        {
            'yorliq': s.yorliq,
            'sarlavha': s.sarlavha,
            'tavsif': s.tavsif,
            'video': s.video.url if s.video else '',
            'rasm': s.rasm.url if s.rasm else '',
            'tugma_matni': s.tugma_matni,
            'tugma_havola': s.tugma_havola,
        }
        for s in slaydlar
    ]

    return render(request, 'store/home.html', {
        'slaydlar': slaydlar,
        'slaydlar_json': json.dumps(slaydlar_data, ensure_ascii=False),
        'brendlar': brendlar,
        'mahsulotlar': mahsulotlar,
    })


def catalog(request):
    brendlar = Brand.objects.filter(faol=True)
    tanlangan_brend_slug = request.GET.get('brend', '').strip()
    tanlangan_bolim_slug = request.GET.get('bolim', '').strip()

    tanlangan_brend = None
    tanlangan_bolim = None
    bolimlar = Category.objects.none()

    mahsulotlar = Product.objects.filter(faol=True).select_related(
        'kategoriya', 'kategoriya__brend'
    ).prefetch_related('variantlar')

    if tanlangan_brend_slug:
        tanlangan_brend = get_object_or_404(Brand, slug=tanlangan_brend_slug, faol=True)
        mahsulotlar = mahsulotlar.filter(kategoriya__brend=tanlangan_brend)
        bolimlar = tanlangan_brend.kategoriyalar.filter(faol=True)

    if tanlangan_bolim_slug:
        tanlangan_bolim = get_object_or_404(Category, slug=tanlangan_bolim_slug, faol=True)
        mahsulotlar = mahsulotlar.filter(kategoriya=tanlangan_bolim)
        if not tanlangan_brend:
            tanlangan_brend = tanlangan_bolim.brend
            bolimlar = tanlangan_brend.kategoriyalar.filter(faol=True)

    return render(request, 'store/catalog.html', {
        'brendlar': brendlar,
        'bolimlar': bolimlar,
        'tanlangan_brend': tanlangan_brend,
        'tanlangan_bolim': tanlangan_bolim,
        'mahsulotlar': mahsulotlar,
    })


def product_detail(request, slug):
    mahsulot = get_object_or_404(
        Product.objects.select_related('kategoriya', 'kategoriya__brend').prefetch_related('variantlar'),
        slug=slug,
        faol=True,
    )
    variantlar_qs = mahsulot.variantlar.all()

    ranglar_map = {}
    variants_data = []

    for v in variantlar_qs:
        rasm_url = v.rasmi.url if v.rasmi else (mahsulot.asosiy_rasm or '')
        if v.rangi not in ranglar_map:
            ranglar_map[v.rangi] = {
                'rangi': v.rangi,
                'rang_kodi': v.rang_kodi or '#111111',
                'rasmi': v.rasmi.url if v.rasmi else '',
            }
        variants_data.append({
            'id': v.id,
            'mahsulot_nomi': mahsulot.nomi,
            'brend_nomi': mahsulot.kategoriya.brend.nomi,
            'rangi': v.rangi,
            'rang_kodi': v.rang_kodi or '#111111',
            'ulchami': v.ulchami,
            'jinsi': v.jinsi,
            'narxi': float(v.narxi),
            'eski_narxi': float(v.eski_narxi) if v.eski_narxi else None,
            'rasmi': rasm_url,
            'soni': v.soni,
        })

    birinchi_variant = variantlar_qs.first()

    return render(request, 'store/product_detail.html', {
        'mahsulot': mahsulot,
        'birinchi_variant': birinchi_variant,
        'ranglar': list(ranglar_map.values()),
        'variants_json': json.dumps(variants_data, ensure_ascii=False),
    })


def checkout(request):
    xato = None
    if request.method == 'POST':
        ism_familiya = request.POST.get('ism_familiya', '').strip()
        telefon = request.POST.get('telefon', '').strip()
        shahar_manzil = request.POST.get('shahar_manzil', '').strip()
        izoh = request.POST.get('izoh', '').strip()
        tolov_usuli = request.POST.get('tolov_usuli', 'karta').strip()
        cart_raw = request.POST.get('cart_json', '[]')

        try:
            items = json.loads(cart_raw) if cart_raw else []
        except ValueError:
            items = []

        if not ism_familiya or not telefon or not shahar_manzil:
            xato = "Ism-familiya, telefon raqam va manzilni to'liq kiriting."
        elif not items:
            xato = "Savatchangiz bo'sh. Avval mahsulot tanlang."
        else:
            with transaction.atomic():
                jami = Decimal('0')
                buyurtma_mahsulotlari = []

                for item in items:
                    variant_id = item.get('variant_id')
                    soni = int(item.get('soni', 1))
                    if soni < 1:
                        continue

                    variant = ProductVariant.objects.select_related(
                        'mahsulot', 'mahsulot__kategoriya', 'mahsulot__kategoriya__brend'
                    ).filter(id=variant_id).first()

                    if variant:
                        narx = variant.narxi
                        m_nomi = variant.mahsulot.nomi
                        b_nomi = variant.mahsulot.kategoriya.brend.nomi
                        rangi = variant.rangi
                        jinsi = variant.jinsi
                        ulchami = variant.ulchami
                    else:
                        narx = Decimal(str(item.get('narxi', 0)))
                        m_nomi = str(item.get('mahsulot_nomi', 'Mahsulot'))
                        b_nomi = str(item.get('brend_nomi', ''))
                        rangi = str(item.get('rangi', ''))
                        jinsi = str(item.get('jinsi', ''))
                        ulchami = str(item.get('ulchami', ''))

                    qator_jami = narx * soni
                    jami += qator_jami
                    buyurtma_mahsulotlari.append({
                        'variant': variant,
                        'mahsulot_nomi': m_nomi,
                        'brend_nomi': b_nomi,
                        'rangi': rangi,
                        'jinsi': jinsi,
                        'ulchami': ulchami,
                        'narxi': narx,
                        'soni': soni,
                    })

                if not buyurtma_mahsulotlari:
                    xato = "Buyurtma berish uchun kamida bitta mahsulot kerak."
                else:
                    order = Order.objects.create(
                        ism_familiya=ism_familiya,
                        telefon=telefon,
                        shahar_manzil=shahar_manzil,
                        izoh=izoh,
                        tolov_usuli=tolov_usuli if tolov_usuli in dict(Order.TOLOV_USULLARI) else 'karta',
                        jami_summa=jami,
                    )
                    for row in buyurtma_mahsulotlari:
                        OrderItem.objects.create(buyurtma=order, **row)
                        if row['variant'] and row['variant'].soni >= row['soni']:
                            row['variant'].soni -= row['soni']
                            row['variant'].save(update_fields=['soni'])

                    return redirect('store:order_success', order_id=order.id)

    return render(request, 'store/checkout.html', {
        'xato': xato,
    })


def order_success(request, order_id):
    order = get_object_or_404(Order.objects.prefetch_related('mahsulotlar'), id=order_id)
    return render(request, 'store/order_success.html', {
        'order': order,
        'clear_cart': True,
    })