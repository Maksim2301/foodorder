from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.models import Role, OrderStatus

# --- Auth & Users ---
class UserCreate(BaseModel):
    login: str
    password: str
    address: Optional[str] = None
    phone: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    login: str
    role: Role
    address: Optional[str]
    phone: Optional[str]

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: Role

# --- Menu (Dishes) ---
class DishCreate(BaseModel):
    name: str
    price: float = Field(gt=0, description="Ціна повинна бути більшою за 0") # Валідація
    description: Optional[str] = None
    category: str = "Різне"
    image_url: Optional[str] = None

class DishResponse(DishCreate):
    dish_id: int

    class Config:
        from_attributes = True

class DishUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    description: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None

# --- Orders ---
class OrderItemCreate(BaseModel):
    dish_id: int
    quantity: int = Field(gt=0)

class OrderItemResponse(BaseModel):
    id: int
    dish: DishResponse
    quantity: int

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    delivery_address: str  # Додано
    contact_phone: str     # Додано

class OrderResponse(BaseModel):
    order_id: int
    status: OrderStatus
    total_price: float
    created_at: datetime
    client_id: int
    delivery_address: Optional[str]
    contact_phone: Optional[str]
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True

# --- Payments ---
class PaymentProcess(BaseModel):
    method: str