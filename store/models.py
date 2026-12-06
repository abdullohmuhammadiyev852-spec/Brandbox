from django.db import models
from django.utils.text import slugify


class Brand(models.Model):
    nomi = models.CharField("Brend nomi", max_length=120, unique=True)
    slug = models.SlugField("Slug", max_length=140, unique=True, blank=True)
    logotip = models.ImageField("Logotip", upload_to="brands/logos/", blank=True, null=True)
    qisqa_tarif = models.TextField("Qisqa ta'rif", blank=True)
    tartib = models.PositiveIntegerField("Tartib raqami", default=0)
    faol = models.BooleanField("Faol", default=True)

    class Meta:
        verbose_name = "Brend"
        verbose_name_plural = "Brendlar"
        ordering = ["tartib", "nomi"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.nomi)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nomi


class Category(models.Model):
    brend = models.ForeignKey(
        Brand,
        on_delete=models.CASCADE,
        related_name="kategoriyalar",
        verbose_name="Brend",
    )
    nomi = models.CharField("Bo'lim nomi", max_length=120)
    slug = models.SlugField("Slug", max_length=140, blank=True)
    rasmi = models.ImageField("Bo'lim rasmi", upload_to="categories/", blank=True, null=True)
    tartib = models.PositiveIntegerField("Tartib raqami", default=0)
    faol = models.BooleanField("Faol", default=True)

    class Meta:
        verbose_name = "Bo'lim"
        verbose_name_plural = "Bo'limlar"
        ordering = ["tartib", "nomi"]
        unique_together = ("brend", "slug")

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.nomi)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.brend.nomi} — {self.nomi}"


class Product(models.Model):
    kategoriya = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="mahsulotlar",
        verbose_name="Bo'lim",
    )
    nomi = models.CharField("Mahsulot nomi", max_length=200)
    slug = models.SlugField("Slug", max_length=220, unique=True, blank=True)
    qisqa_tarif = models.CharField("Qisqa ta'rif", max_length=255, blank=True)
    batafsil_malumot = models.TextField("Batafsil ma'lumot", blank=True)
    yangi = models.BooleanField("Yangi", default=False)
    bestseller = models.BooleanField("Bestseller", default=False)
    faol = models.BooleanField("Faol", default=True)
    yaratilgan_vaqt = models.DateTimeField("Yaratilgan vaqt", auto_now_add=True)

    class Meta:
        verbose_name = "Mahsulot"
        verbose_name_plural = "Mahsulotlar"
        ordering = ["-yaratilgan_vaqt"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.nomi) or "mahsulot"
            slug_candidate = base_slug
            counter = 1
            while Product.objects.filter(slug=slug_candidate).exclude(pk=self.pk).exists():
                slug_candidate = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug_candidate
        super().save(*args, **kwargs)

    @property
    def asosiy_rasm(self):
        birinchi_variant = self.variantlar.exclude(rasmi="").first()
        if birinchi_variant and birinchi_variant.rasmi:
            return birinchi_variant.rasmi.url
        if self.kategoriya and self.kategoriya.rasmi:
            return self.kategoriya.rasmi.url
        return ""

    @property
    def boshlangich_narx(self):
        birinchi_variant = self.variantlar.order_by("narxi").first()
        if birinchi_variant:
            return birinchi_variant.narxi
        return None

    def __str__(self):
        return self.nomi


class ProductVariant(models.Model):
    JINS_TANLOVLARI = [
        ("erkaklar", "Erkaklar"),
        ("ayollar", "Ayollar"),
        ("uniseks", "Uniseks"),
        ("bolalar", "Bolalar"),
    ]

    mahsulot = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variantlar",
        verbose_name="Mahsulot",
    )
    rangi = models.CharField("Rangi", max_length=80)
    rang_kodi = models.CharField("Rang kodi (HEX)", max_length=20, default="#111111")
    jinsi = models.CharField("Jinsi", max_length=20, choices=JINS_TANLOVLARI, default="uniseks")
    ulchami = models.CharField("O'lchami", max_length=40)
    narxi = models.DecimalField("Narxi", max_digits=12, decimal_places=2)
    eski_narxi = models.DecimalField("Eski narxi", max_digits=12, decimal_places=2, blank=True, null=True)
    soni = models.PositiveIntegerField("Ombordagi soni", default=1)
    rasmi = models.ImageField("Variant rasmi", upload_to="variants/", blank=True, null=True)

    class Meta:
        verbose_name = "Mahsulot varianti"
        verbose_name_plural = "Mahsulot variantlari"
        ordering = ["id"]

    def __str__(self):
        return f"{self.mahsulot.nomi} | {self.rangi} | {self.ulchami}"


class Order(models.Model):
    TOLOV_USULLARI = [
        ("naqd", "Naqd pul (yetkazib berishda)"),
        ("karta", "Karta orqali (Click / Payme / Uzcard / Humo)"),
    ]
    HOLATLAR = [
        ("yangi", "Yangi"),
        ("tasdiqlangan", "Tasdiqlangan"),
        ("yetkazilmoqda", "Yetkazilmoqda"),
        ("yakunlangan", "Yakunlangan"),
        ("bekor_qilingan", "Bekor qilingan"),
    ]

    ism_familiya = models.CharField("Ism va familiya", max_length=150)
    telefon = models.CharField("Telefon raqam", max_length=40)
    shahar_manzil = models.CharField("Shahar / tuman va manzil", max_length=255)
    izoh = models.TextField("Izoh", blank=True)
    tolov_usuli = models.CharField("To'lov usuli", max_length=20, choices=TOLOV_USULLARI, default="karta")
    jami_summa = models.DecimalField("Jami summa", max_digits=14, decimal_places=2, default=0)
    holati = models.CharField("Holati", max_length=20, choices=HOLATLAR, default="yangi")
    yaratilgan_vaqt = models.DateTimeField("Yaratilgan vaqt", auto_now_add=True)

    class Meta:
        verbose_name = "Buyurtma"
        verbose_name_plural = "Buyurtmalar"
        ordering = ["-yaratilgan_vaqt"]

    def __str__(self):
        return f"Buyurtma #{self.id} — {self.ism_familiya}"


class OrderItem(models.Model):
    buyurtma = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="mahsulotlar",
        verbose_name="Buyurtma",
    )
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name="Variant",
    )
    mahsulot_nomi = models.CharField("Mahsulot nomi", max_length=200)
    brend_nomi = models.CharField("Brend nomi", max_length=120, blank=True)
    rangi = models.CharField("Rangi", max_length=80)
    jinsi = models.CharField("Jinsi", max_length=40)
    ulchami = models.CharField("O'lchami", max_length=40)
    narxi = models.DecimalField("Narxi", max_digits=12, decimal_places=2)
    soni = models.PositiveIntegerField("Soni", default=1)

    class Meta:
        verbose_name = "Buyurtma mahsuloti"
        verbose_name_plural = "Buyurtma mahsulotlari"

    def __str__(self):
        return f"{self.mahsulot_nomi} ({self.ulchami}) x{self.soni}"

    @property
    def qator_summasi(self):
        return self.narxi * self.soni

class HeroSlide(models.Model):
    yorliq = models.CharField("Yuqori yorliq", max_length=80, default="YANGI TO'PLAM", blank=True)
    sarlavha = models.CharField("Sarlavha", max_length=180)
    tavsif = models.CharField("Qisqa tavsif", max_length=300, blank=True)
    video = models.FileField("Reklama videosi (MP4)", upload_to="hero/videos/", blank=True, null=True)
    rasm = models.ImageField("Zaxira rasm (video bo'lmasa)", upload_to="hero/images/", blank=True, null=True)
    tugma_matni = models.CharField("Tugma matni", max_length=60, default="Katalogga o'tish →")
    tugma_havola = models.CharField("Tugma havolasi", max_length=255, default="/katalog/")
    tartib = models.PositiveIntegerField("Tartib raqami", default=0)
    faol = models.BooleanField("Faol", default=True)

    class Meta:
        verbose_name = "Hero slayd (reklama)"
        verbose_name_plural = "Hero slaydlar (reklamalar)"
        ordering = ["tartib", "id"]

    def __str__(self):
        return self.sarlavha