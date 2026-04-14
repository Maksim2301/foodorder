from sqlalchemy.orm import Session
from app.models import Dish
from app.schemas import DishCreate, DishUpdate


def get_dish(db: Session, dish_id: int):
    return db.query(Dish).filter(Dish.dish_id == dish_id).first()

def get_dishes(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Dish).offset(skip).limit(limit).all()

def create_dish(db: Session, dish: DishCreate):
    db_dish = Dish(**dish.dict())
    db.add(db_dish)
    db.commit()
    db.refresh(db_dish)
    return db_dish

def delete_dish(db: Session, dish_id: int):
    db_dish = get_dish(db, dish_id)
    if db_dish:
        db.delete(db_dish)
        db.commit()
    return db_dish


def update_dish(db: Session, dish_id: int, dish_update: DishUpdate):
    db_dish = get_dish(db, dish_id)
    if not db_dish:
        return None

    update_data = dish_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_dish, key, value)

    db.commit()
    db.refresh(db_dish)
    return db_dish