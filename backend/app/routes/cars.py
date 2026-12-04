
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.car import Car
from app.schemas.car import CarCreate, CarUpdate, CarResponse


router = APIRouter(
    prefix="/cars",
    tags=["Cars"]
)


# CREATE - Add a new car
@router.post(
    "/",
    response_model=CarResponse,
    status_code=status.HTTP_201_CREATED
)
def create_car(car_data: CarCreate, db: Session = Depends(get_db)):
    new_car = Car(**car_data.model_dump())

    db.add(new_car)

    try:
        db.commit()
        db.refresh(new_car)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A car with this VIN already exists."
        )

    return new_car


# READ - Get all cars
@router.get("/", response_model=list[CarResponse])
def get_cars(db: Session = Depends(get_db)):
    result = db.scalars(select(Car).order_by(Car.id)).all()
    return result


# READ - Get one car by ID
@router.get("/{car_id}", response_model=CarResponse)
def get_car(car_id: int, db: Session = Depends(get_db)):
    car = db.get(Car, car_id)

    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found."
        )

    return car


# UPDATE - Update an existing car
@router.put("/{car_id}", response_model=CarResponse)
def update_car(
    car_id: int,
    car_data: CarUpdate,
    db: Session = Depends(get_db)
):
    car = db.get(Car, car_id)

    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found."
        )

    for field, value in car_data.model_dump().items():
        setattr(car, field, value)

    try:
        db.commit()
        db.refresh(car)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A car with this VIN already exists."
        )

    return car


# DELETE - Remove a car
@router.delete("/{car_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_car(car_id: int, db: Session = Depends(get_db)):
    car = db.get(Car, car_id)

    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found."
        )

    db.delete(car)
    db.commit()

    return None
