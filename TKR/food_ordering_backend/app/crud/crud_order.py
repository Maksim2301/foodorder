from sqlalchemy.orm import Session
from app.models import Order, OrderItem, Dish, OrderStatus, Payment
from app.schemas import OrderCreate


def create_order(db: Session, order_in: OrderCreate, client_id: int):
    db_order = Order(
        client_id=client_id,
        status=OrderStatus.NEW,
        total_price=0.0,
        delivery_address=order_in.delivery_address,
        contact_phone=order_in.contact_phone,
        visible_to_client=True,
        visible_to_admin=True
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    total = 0.0
    for item in order_in.items:
        dish = db.query(Dish).filter(Dish.dish_id == item.dish_id).first()
        if dish:
            total += dish.price * item.quantity
            db_item = OrderItem(order_id=db_order.order_id, dish_id=dish.dish_id, quantity=item.quantity)
            db.add(db_item)

    db_order.total_price = total
    db.commit()
    db.refresh(db_order)
    return db_order


def get_order(db: Session, order_id: int):
    return db.query(Order).filter(Order.order_id == order_id).first()


def get_orders_by_client(db: Session, client_id: int):
    # Відображаємо тільки ті, що не видалені клієнтом
    return db.query(Order).filter(Order.client_id == client_id, Order.visible_to_client == True).order_by(
        Order.created_at.desc()).all()


def get_all_orders(db: Session):
    # Відображаємо тільки ті, що не видалені адміном
    return db.query(Order).filter(Order.visible_to_admin == True).order_by(Order.created_at.desc()).all()


def process_payment(db: Session, order_id: int, amount: float, method: str):
    db_payment = Payment(order_id=order_id, amount=amount, method=method)
    db.add(db_payment)
    order = get_order(db, order_id)
    order.status = OrderStatus.PAID
    db.commit()
    return db_payment


# ОНОВЛЕНО: Замість повного видалення ми ховаємо замовлення для конкретної ролі
def hide_order_for_user(db: Session, order_id: int, is_admin: bool):
    db_order = get_order(db, order_id)
    if db_order:
        if is_admin:
            db_order.visible_to_admin = False
        else:
            db_order.visible_to_client = False

        # Якщо замовлення видалили і адмін, і клієнт — видаляємо фізично з БД
        if not db_order.visible_to_admin and not db_order.visible_to_client:
            db.delete(db_order)

        db.commit()
    return db_order