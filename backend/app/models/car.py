
from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class Car(Base):
    __tablename__ = "cars"

    # Primary key
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    # Vehicle information
    make: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    model: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    year: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    # Additional information
    vin: Mapped[str | None] = mapped_column(
        String(17),
        unique=True,
        nullable=True
    )

    license_plate: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )

    current_mileage: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    fuel_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    # Creation timestamp
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )
