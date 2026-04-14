from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import endpoints_auth, endpoints_menu, endpoints_order
from app.database import engine, Base
from app.core.config import settings

# Ініціалізація бази даних
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="REST API для інформаційної системи «Замовлення їжі»",
    version="1.0.0"
)

# Налаштування CORS для взаємодії з React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"], # Дозволяємо фронтенд
    allow_credentials=True,
    allow_methods=["*"], # Дозволяємо всі методи (GET, POST, PATCH, etc.)
    allow_headers=["*"], # Дозволяємо всі заголовки (включаючи Authorization)
)

# Реєстрація контролерів (роутерів)
app.include_router(endpoints_auth.router, prefix="/auth", tags=["Auth"])
app.include_router(endpoints_menu.router, prefix="/menu", tags=["Menu Manager"])
app.include_router(endpoints_order.router, prefix="/orders", tags=["Order Manager"])

@app.get("/")
def root():
    return {"message": "Food Ordering API is running. Visit /docs for Swagger UI."}