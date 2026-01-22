# schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime

# -----------------------
# Customer
# -----------------------
class CustomerBase(BaseModel):
    name: str
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    sex: Optional[str] = None
    dob: Optional[date] = None
    avatar: Optional[str] = None
    

class CustomerCreate(CustomerBase):
    password: str

class CustomerRead(CustomerBase):
    id: int
    created_at: Optional[datetime]

    class Config:
        from_attributes  = True

class CustomerUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    dob: Optional[date] = None
    sex: Optional[str] = None
    avatar: Optional[str] = None
    
    class Config:
        from_attributes = True
# -----------------------
# Category
# -----------------------
class CategoryBase(BaseModel):
    name: str
    type: str  # 'income' or 'expense'
    icon: str
    color: str

class CategoryCreate(CategoryBase):
    pass

class CategoryRead(BaseModel):
    id: int
    name: str
    type: str
    customer_id: int  # match the model

    class Config:
        from_attributes  = True

# -----------------------
# Transaction
# -----------------------
class TransactionBase(BaseModel):
    amount: float
    type: str  # 'income' or 'expense'
    date: date
    note: Optional[str] = None
    label: Optional[str] = None
    currency: Optional[str] = "USD"
    recurrence: Optional[str] = None
    next_run_date: Optional[date] = None
    is_active: Optional[int] = 1

class TransactionCreate(BaseModel):
    amount: float
    type: str  # required for create
    category_id: int
    date: date
    note: Optional[str] = None
    label: Optional[str] = None
    recurrence: Optional[str] = None
    next_run_date: Optional[date] = None
    is_active: Optional[int] = 1

class TransactionOut(TransactionBase):
    id: int

    class Config:
        from_attributes = True

class TransactionUpdate(TransactionBase):
    category_id: Optional[int] = None

class TransactionRead(TransactionBase):
    id: int
    category_id: int
    customer_id: int

    class Config:
        from_attributes  = True

# -----------------------
# Auth
# -----------------------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    username: Optional[str] = None
    jti: Optional[str] = None
