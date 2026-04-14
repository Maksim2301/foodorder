from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas import OrderCreate, OrderResponse, PaymentProcess
from app.crud import crud_order
from app.models import User, OrderStatus, Role
from app.core.security import get_current_user, get_current_admin

router = APIRouter()


@router.post("/", response_model=OrderResponse)
def create_new_order(order_in: OrderCreate, db: Session = Depends(get_db),
                     current_user: User = Depends(get_current_user)):
    return crud_order.create_order(db=db, order_in=order_in, client_id=current_user.id)


@router.get("/my-orders", response_model=List[OrderResponse])
def read_my_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return crud_order.get_orders_by_client(db=db, client_id=current_user.id)


@router.post("/{order_id}/pay")
def pay_for_order(order_id: int, payment_data: PaymentProcess, db: Session = Depends(get_db),
                  current_user: User = Depends(get_current_user)):
    order = crud_order.get_order(db, order_id)
    if not order or order.client_id != current_user.id:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status not in [OrderStatus.NEW, OrderStatus.PENDING_PAYMENT]:
        raise HTTPException(status_code=400, detail="Order is not waiting for payment")

    crud_order.process_payment(db, order_id=order_id, amount=order.total_price, method=payment_data.method)
    return {"message": "Payment successful"}


@router.get("/all", response_model=List[OrderResponse])
def read_all_orders(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    return crud_order.get_all_orders(db=db)


@router.patch("/{order_id}/status")
def update_order_status(order_id: int, new_status: OrderStatus, db: Session = Depends(get_db),
                        current_admin: User = Depends(get_current_admin)):
    order = crud_order.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = new_status
    db.commit()
    return {"message": f"Order status updated to {new_status}"}


@router.patch("/{order_id}/cancel")
def cancel_order(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = crud_order.get_order(db, order_id)
    if not order or order.client_id != current_user.id:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status not in [OrderStatus.NEW, OrderStatus.PENDING_PAYMENT]:
        raise HTTPException(status_code=400, detail="Cannot cancel order at this stage")

    order.status = OrderStatus.CANCELLED
    db.commit()
    return {"message": "Order cancelled successfully"}


@router.patch("/{order_id}/complete")
def complete_order_user(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = crud_order.get_order(db, order_id)
    if not order or order.client_id != current_user.id:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status in [OrderStatus.CANCELLED, OrderStatus.COMPLETED]:
        raise HTTPException(status_code=400, detail="Cannot complete order at this stage")

    order.status = OrderStatus.COMPLETED
    db.commit()
    return {"message": "Order marked as completed"}


# ОНОВЛЕНО: М'яке видалення (ховаємо замовлення)
@router.delete("/{order_id}")
def delete_order(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = crud_order.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    is_admin = (current_user.role == Role.ADMIN)

    if not is_admin and order.client_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough privileges")

    # Дозволяємо видаляти і COMPLETED, і CANCELLED
    if order.status not in [OrderStatus.COMPLETED, OrderStatus.CANCELLED]:
        raise HTTPException(status_code=400, detail="Only completed or cancelled orders can be deleted")

    crud_order.hide_order_for_user(db, order_id, is_admin)
    return {"message": "Order removed from your history"}