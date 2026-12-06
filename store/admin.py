from django.contrib import admin
from .models import Brand, Category, Product, ProductVariant, Order, OrderItem
from .models import Brand, Category, Product, ProductVariant, Order, OrderItem, HeroSlide

class CategoryInline(admin.TabularInline):
    model = Category
    extra = 1


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = (
        "mahsulot_nomi",
        "brend_nomi",
        "rangi",
        "jinsi",
        "ulchami",
        "narxi",
        "soni",
    )


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("nomi", "slug", "tartib", "faol")
    list_editable = ("tartib", "faol")
    search_fields = ("nomi", "slug")
    prepopulated_fields = {"slug": ("nomi",)}
    inlines = [CategoryInline]


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("nomi", "brend", "slug", "tartib", "faol")
    list_filter = ("brend", "faol")
    list_editable = ("tartib", "faol")
    search_fields = ("nomi", "brend__nomi")
    prepopulated_fields = {"slug": ("nomi",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("nomi", "kategoriya", "yangi", "bestseller", "faol", "yaratilgan_vaqt")
    list_filter = ("kategoriya__brend", "kategoriya", "yangi", "bestseller", "faol")
    list_editable = ("yangi", "bestseller", "faol")
    search_fields = ("nomi", "qisqa_tarif", "kategoriya__nomi", "kategoriya__brend__nomi")
    prepopulated_fields = {"slug": ("nomi",)}
    inlines = [ProductVariantInline]


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ("mahsulot", "rangi", "jinsi", "ulchami", "narxi", "soni")
    list_filter = ("jinsi", "rangi", "mahsulot__kategoriya__brend")
    search_fields = ("mahsulot__nomi", "rangi", "ulchami")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "ism_familiya", "telefon", "tolov_usuli", "jami_summa", "holati", "yaratilgan_vaqt")
    list_filter = ("holati", "tolov_usuli", "yaratilgan_vaqt")
    list_editable = ("holati",)
    search_fields = ("ism_familiya", "telefon", "shahar_manzil")
    inlines = [OrderItemInline]


@admin.register(HeroSlide)
class HeroSlideAdmin(admin.ModelAdmin):
    list_display = ("sarlavha", "yorliq", "tartib", "faol")
    list_editable = ("tartib", "faol")
    list_filter = ("faol",)
    search_fields = ("sarlavha", "yorliq", "tavsif")