# Brandbox

**Brandbox** (*"Faqat Asl Brendlar"*) is a minimalist e-commerce web application built with **Django**, **SQLite**, and vanilla **HTML, CSS, and JavaScript**, featuring iOS-inspired fluid animations (`cubic-bezier`), clean vector SVGs, glassmorphism navigation, a slide-over shopping bag drawer, and a complete order workflow.

---

## Key Features

- **Brand & Category Architecture:** Hierarchical catalog management across `Brand`, `Category`, `Product`, and `ProductVariant` models.
- **Interactive Product Detail View:** Dynamic variant switching by color, gender (with a sliding pill control), and size (3-column grid tiles), paired with an image gallery and live stock/price updates.
- **Slide-Over Cart Drawer (`Your Bag`):** Persistent client-side cart state (`localStorage`) with quantity controls (`+` / `−`), item removal, subtotal calculation, and quick checkout access.
- **Checkout & Order Management:** Full order submission flow (`/buyurtma/`) backed by `Order` and `OrderItem` models, automatic stock deduction inside an atomic transaction, order confirmation page, and Django Admin inline management.
- **Admin-Managed Hero Promo Slides (`HeroSlide`):** Supports video promos (`.mp4`) and fallback images managed directly from Django Admin.

---

## Tech Stack

- **Backend:** Python, Django
- **Database:** SQLite (`db.sqlite3`)
- **Frontend:** HTML5, CSS3 (`cubic-bezier` transitions, `backdrop-filter`), Vanilla JavaScript, SVG icons

---

## Project Structure

```text
Brandbox/
├── config/             # Django project settings and root URLs
├── store/              # Core e-commerce app (models, views, urls, admin, context processors)
├── templates/          # Base, storefront, checkout, and order confirmation templates
├── static/             # CSS, JavaScript, and static assets
├── media/              # Uploaded brand logos, category/variant images, and hero videos
├── manage.py
└── requirements.txt

1. Clone the repository and enter the project folder
git clone <your-repository-url>
cd Brandbox

2. Create and activate a virtual environment
Windows (PowerShell):
python -m venv venv
.\venv\Scripts\Activate.ps1

macOS / Linux:
python3 -m venv venv
source venv/bin/activate

3. Install dependencies
pip install -r requirements.txt

4. Run migrations and create an admin account
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser

5. Start the development server
python manage.py runserver
