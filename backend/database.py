from sqlalchemy import create_engine, Column, Integer, String, Boolean, Float, Enum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import enum

DATABASE_URL = "sqlite:///./lmsg.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class BidStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    expired = "expired"


class Guide(Base):
    __tablename__ = "guides"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    city = Column(String, nullable=False, index=True)
    country = Column(String, nullable=False)
    hourly_rate = Column(Float, nullable=False)
    is_available = Column(Boolean, default=False)


class Bid(Base):
    __tablename__ = "bids"

    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String, nullable=False)
    city = Column(String, nullable=False, index=True)
    proposed_price = Column(Float, nullable=False)
    duration_hours = Column(Float, nullable=False)
    status = Column(String, default=BidStatus.pending)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(Guide).count() == 0:
            seed_guides = [
                Guide(name="Sofia R.", city="Toronto", country="Canada", hourly_rate=180, is_available=True),
                Guide(name="Camille D.", city="Toronto", country="Canada", hourly_rate=200, is_available=False),
                Guide(name="Isabella M.", city="Vancouver", country="Canada", hourly_rate=175, is_available=True),
                Guide(name="Valentina C.", city="Mexico City", country="Mexico", hourly_rate=120, is_available=True),
                Guide(name="Luna P.", city="Tulum", country="Mexico", hourly_rate=150, is_available=True),
                Guide(name="Daniela V.", city="Cancun", country="Mexico", hourly_rate=130, is_available=False),
            ]
            db.add_all(seed_guides)
            db.commit()
    finally:
        db.close()
