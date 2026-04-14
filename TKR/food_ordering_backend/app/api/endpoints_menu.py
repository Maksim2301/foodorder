from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import crud_menu
from app.core.security import get_current_admin
from app.schemas import DishCreate, DishResponse, DishUpdate

router = APIRouter()

@router.get("/", response_model=List[DishResponse])
def read_menu(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Перегляд меню доступний всім (не потребує токена в цьому прикладі)"""
    return crud_menu.get_dishes(db, skip=skip, limit=limit)

@router.post("/", response_model=DishResponse)
def create_dish(dish: DishCreate, db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    """Керування меню (тільки Адміністратор)"""
    return crud_menu.create_dish(db=db, dish=dish)

@router.delete("/{dish_id}")
def delete_dish(dish_id: int, db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    """Видалення страви (тільки Адміністратор)"""
    dish = crud_menu.delete_dish(db=db, dish_id=dish_id)
    if not dish:
        raise HTTPException(status_code=404, detail="Dish not found")
    return {"message": "Dish deleted successfully"}

@router.patch("/{dish_id}", response_model=DishResponse)
def update_dish_info(dish_id: int, dish_update: DishUpdate, db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    """Редагування страви - реалізація updateInfo() з Class Diagram"""
    updated_dish = crud_menu.update_dish(db=db, dish_id=dish_id, dish_update=dish_update)
    if not updated_dish:
        raise HTTPException(status_code=404, detail="Dish not found")
    return updated_dish