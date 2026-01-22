from sqlalchemy import Column, Integer, String, Text, Numeric, Date, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, unique=True, nullable=False, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    dob = Column(Date, nullable=True)
    sex = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    avatar = Column(Text, nullable=True) 

    categories = relationship("Category", back_populates="customer", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="customer", cascade="all, delete-orphan")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # keep this, e.g., 'income' or 'expense'
    icon = Column(String, nullable=True)
    color = Column(String, nullable=True)

    customer = relationship("Customer", back_populates="categories")
    transactions = relationship("Transaction", back_populates="category")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False, index=True)

    amount = Column(Numeric, nullable=False)
    type = Column(String, nullable=False)  # 'income' or 'expense'
    date = Column(Date, nullable=False)
    note = Column(Text)
    label = Column(String)
    currency = Column(String, default="USD")
    recurrence = Column(String, nullable=True)
    next_run_date = Column(Date, nullable=True)
    is_active = Column(Integer, default=1)

    customer = relationship("Customer", back_populates="transactions")
    category = relationship("Category", back_populates="transactions")