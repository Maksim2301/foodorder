from sqlalchemy import Column, Integer, String, Float, ForeignKey, Enum, DateTime, Boolean  # ДОДАНО Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class Role(str, enum.Enum):
    CLIENT = "client"
    ADMIN = "admin"


class OrderStatus(str, enum.Enum):
    NEW = "New"
    PENDING_PAYMENT = "Pending Payment"
    PAID = "Paid"
    PREPARING = "Preparing"
    IN_DELIVERY = "In Delivery"
    COMPLETED = "Completed"
    SUSPENDED = "Suspended"
    CANCELLED = "Cancelled"


class Order(Base):
    __tablename__ = "orders"

    order_id = Column(Integer, primary_key=True, index=True)
    status = Column(Enum(OrderStatus), default=OrderStatus.NEW, nullable=False)
    total_price = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Дані доставки
    delivery_address = Column(String(255), nullable=True)
    contact_phone = Column(String(20), nullable=True)

    client_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    client = relationship("User", back_populates="orders")

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payment = relationship("Payment", back_populates="order", uselist=False, cascade="all, delete-orphan")

    # ДОДАНО: Прапорці видимості для незалежного видалення
    visible_to_client = Column(Boolean, default=True, nullable=False)
    visible_to_admin = Column(Boolean, default=True, nullable=False)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    login = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(Enum(Role), default=Role.CLIENT, nullable=False)
    address = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)

    orders = relationship("Order", back_populates="client")


class Dish(Base):
    __tablename__ = "dishes"

    dish_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), index=True, nullable=False)
    price = Column(Float, nullable=False)
    description = Column(String(500), nullable=True)
    category = Column(String(100), default="Різне")
    image_url = Column(String(500), nullable=True)


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.order_id"), nullable=False)
    dish_id = Column(Integer, ForeignKey("dishes.dish_id"), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)

    order = relationship("Order", back_populates="items")
    dish = relationship("Dish")


class Payment(Base):
    __tablename__ = "payments"

    payment_id = Column(Integer, primary_key=True, index=True)
    amount = Column(Float, nullable=False)
    method = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    order_id = Column(Integer, ForeignKey("orders.order_id"), unique=True, nullable=False)
    order = relationship("Order", back_populates="payment")