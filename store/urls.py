from django.urls import path
from . import views

app_name = 'store'

urlpatterns = [
    path('', views.home, name='home'),
    path('katalog/', views.catalog, name='catalog'),
    path('mahsulot/<slug:slug>/', views.product_detail, name='product_detail'),
    path('buyurtma/', views.checkout, name='checkout'),
    path('buyurtma/muvaffaqiyat/<int:order_id>/', views.order_success, name='order_success'),
]