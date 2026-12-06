from .models import Brand


def nav_brands(request):
    brendlar = Brand.objects.filter(faol=True).prefetch_related(
        'kategoriyalar',
        'kategoriyalar__mahsulotlar',
        'kategoriyalar__mahsulotlar__variantlar',
    )
    return {
        'nav_brendlar': brendlar,
    }