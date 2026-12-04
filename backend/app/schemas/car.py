
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CarBase(BaseModel):
    make: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=100)
    year: int = Field(ge=1886, le=2100)
    vin: str | None = Field(default=None, min_length=17, max_length=17)
    license_plate: str | None = Field(default=None, max_length=20)
    current_mileage: int = Field(default=0, ge=0)
    fuel_type: str = Field(min_length=1, max_length=30)


class CarCreate(CarBase):
    pass


class CarUpdate(CarBase):
    pass


class CarResponse(CarBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
