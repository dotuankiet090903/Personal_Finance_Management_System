# main.py
from fastapi import FastAPI, Depends, HTTPException, Response, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from pydantic import BaseModel

from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, datetime, timedelta
from typing import List

from starlette.responses import FileResponse

from Data_Config.database import Base, engine, get_db
from Data_Config import models, schemas
from Data_Config.database import SessionLocal
from security import hash_password, verify_password
import tokens
from config import settings
from jose import JWTError, jwt

from PIL import Image
import pytesseract
import io, base64, re

import ollama

from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Personal Finance API")

class ActiveRecurringRequest(BaseModel):
    start_date: date
    end_date: date

class ScanReceiptRequest(BaseModel):
    image: str  # base64 string

# Default category templates to seed for each customer
DEFAULT_CATEGORIES = {
"expense": [
    {
        "name": "Food & Drink",
        "icon": '<path fill-rule="evenodd" d="M7 2a1 1 0 00-.707 1.707L7 4.414v3.758a1 1 0 01-.293.707l-4 4C.817 14.761 2.156 18 5.402 18h9.196c3.246 0 4.585-3.239 2.695-5.121l-4-4A1 1 0 0113 8.172V4.414l.707-.707A1 1 0 0013 2H7zm2 6.172V4h2v4.172a3 3 0 00.879 2.12l1.027 1.028a4 4 0 00-2.171.102l-.47.156a4 4 0 01-2.53 0l-.563-.187a1.993 1.993 0 00-.114-.035l1.063-1.063A3 3 0 009 8.172z" clip-rule="evenodd"/>',
        "color": "#fbbf24"  # amber-400 (was #fef3c7)
    },
    {
        "name": "Shopping",
        "icon": '<path fill-rule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/>',
        "color": "#c084fc"  # purple-400 (was #f3e8ff)
    },
    {
        "name": "Transport",
        "icon": '<path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/><path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.053-.32l-1.862-3.293A1 1 0 0015.22 6H14z"/>',
        "color": "#facc15"  # yellow-400 (was #fef9c3)
    },
    {
        "name": "Home",
        "icon": '<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>',
        "color": "#818cf8"  # indigo-400 (was #e0e7ff)
    },
    {
        "name": "Bills & Fees",
        "icon": '<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>',
        "color": "#60a5fa"  # blue-400 (was #dbeafe)
    },
    {
        "name": "Entertainment",
        "icon": '<path fill-rule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/>',
        "color": "#f472b6"  # pink-400 (was #fce7f3)
    },
    {
        "name": "Car",
        "icon": '<path d="M3 13h2l1 2h8l1-2h2V7H3v6zm2-4h10v2H5V9z"/>',
        "color": "#9ca3af"  # gray-400 (was #f3f4f6)
    },
    {
        "name": "Travel",
        "icon": '<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>',
        "color": "#2dd4bf"  # teal-400 (was #ccfbf1)
    },
    {
        "name": "Family & Personal",
        "icon": '<path fill-rule="evenodd" d="M5 3a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2H5zm0 6h12v6a2 2 0 01-2 2H7a2 2 0 01-2-2V9z" clip-rule="evenodd"/>',
        "color": "#fb7185"  # rose-400 (was #ffe4e6)
    },
    {
        "name": "Healthcare",
        "icon": '<path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>',
        "color": "#f87171"  # red-400 (was #fee2e2)
    },
],
"income": [
    {
        "name": "Salary",
        "icon": '<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>',
        "color": "#34d399"  # emerald-400 (was #d1fae5)
    },
    {
        "name": "Business",
        "icon": '<path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>',
        "color": "#22d3ee"  # cyan-400 (was #cffafe)
    },
    {
        "name": "Gifts",
        "icon": '<path fill-rule="evenodd" d="M10 2a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V3a1 1 0 011-1z" clip-rule="evenodd"/>',
        "color": "#f472b6"  # pink-400 (was #fce7f3)
    },
    {
        "name": "Extra Income",
        "icon": '<path fill-rule="evenodd" d="M5 3a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2H5zm0 6h12v6a2 2 0 01-2 2H7a2 2 0 01-2-2V9z" clip-rule="evenodd"/>',
        "color": "#fbbf24"  # amber-400 (was #fef3c7)
    },
    {
        "name": "Loan",
        "icon": '<path d="M4 4h12v12H4z"/>',
        "color": "#818cf8"  # indigo-400 (was #e0e7ff)
    },
    {
        "name": "Parental Leave",
        "icon": '<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>',
        "color": "#c084fc"  # purple-400 (was #f3e8ff)
    },
    {
        "name": "Insurance Payout",
        "icon": '<path d="M3 13h2l1 2h8l1-2h2V7H3v6z"/>',
        "color": "#9ca3af"  # gray-400 (was #f3f4f6)
    },
],
}


@app.on_event("startup")
def seed_default_categories_on_startup():
    """Ensure every customer has a basic set of categories. This runs once on app startup."""
    db = SessionLocal()
    try:
        customers = db.query(models.Customer).all()
        for cust in customers:
            # Iterate through category types (expense, income)
            for cat_type, categories in DEFAULT_CATEGORIES.items():
                # Iterate through each category object in the list
                for cat_data in categories:
                    # Check if this category already exists for this customer
                    exists = db.query(models.Category).filter(
                        models.Category.customer_id == cust.id,
                        models.Category.name == cat_data["name"]
                    ).first()
                    
                    # Only create if it doesn't exist
                    if not exists:
                        new_cat = models.Category(
                            customer_id=cust.id,
                            name=cat_data["name"],
                            type=cat_type,
                            icon=cat_data["icon"],
                            color=cat_data["color"]
                        )
                        db.add(new_cat)
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

origins = [
    "http://localhost",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://127.0.0.1",
    # Add other allowed origins as needed
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Or specify specific methods like ["GET", "POST"]
    allow_headers=["*"],  # Or specify specific headers
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/token")

# Helper: Recurring logic
def run_daily_recurring():
    print("Running recurring transactions at:", datetime.now())
    db = SessionLocal()
    try:
        process_recurring_transactions(db)
    finally:
        db.close()

@app.on_event("startup")
def start_scheduler():
    scheduler = BackgroundScheduler()
    
    scheduler.add_job(run_daily_recurring, 'cron', minute='*') 
    # Run every day at 00:00 (midnight)
    scheduler.add_job(run_daily_recurring, 'cron', hour=0, minute=0)

    scheduler.start()
    print("APScheduler started.")


# Helper: recurrency calculation
def calculate_next_date(recurrence: str, current_date: date):
    """Calculate next run date. Handles both date and datetime objects."""
    if recurrence == "Every Min":
        return current_date + timedelta(minutes=1)
    if recurrence == "Every Day":
        return current_date + timedelta(days=1)
    if recurrence == "Every Week":
        return current_date + timedelta(weeks=1)
    if recurrence == "Every Month":
        month = current_date.month + 1
        year = current_date.year
        if month > 12:
            month = 1
            year += 1
        return current_date.replace(year=year, month=month)
    return None

def process_recurring_transactions(db: Session):
    today = date.today()

    rec = db.query(models.Transaction).filter(
        models.Transaction.is_active == 1,
        models.Transaction.recurrence != None,
        models.Transaction.recurrence != "Never",
        models.Transaction.next_run_date <= today
    ).all()

    print(len(rec))

    for tx in rec:
        new_tx = models.Transaction(
            customer_id=tx.customer_id,
            category_id=tx.category_id,
            amount=tx.amount,
            type=tx.type,
            date=tx.next_run_date,
            note=tx.note,
            label=tx.label,
            recurrence="Never"
        )
        db.add(new_tx)

        tx.next_run_date = calculate_next_date(tx.recurrence, tx.next_run_date)

    db.commit()


# Helper: amount and date extraction
def extract_amount(text):
    # Look for the "Cash" line first (most reliable)
    cash_pattern = r'Cash[:\s]+(\d{1,3}(?:,\d{3})*)'
    match = re.search(cash_pattern, text, re.IGNORECASE)
    if match:
        return match.group(1).replace(",", "")
    
    # Otherwise pick the largest number
    all_numbers = re.findall(r'(\d{1,3}(?:,\d{3})*)', text)
    if not all_numbers:
        return None
    # Convert to int and return max
    return max(int(n.replace(",", "")) for n in all_numbers)

def guess_category(raw_text: str, categories: list[str]) -> str:
    prompt = f"""
    You are a receipt classifier. Based on the OCR text below,
    choose EXACTLY ONE category from this list:

    Categories: {", ".join(categories)}

    Receipt text:
    \"\"\"{raw_text}\"\"\"

    Respond ONLY with the category name.
    """

    response = ollama.chat(
        model="llama3.1",   # or "phi3" or "mistral"
        messages=[{"role": "user", "content": prompt}]
    )

    return response['message']['content'].strip()

def extract_date(text):
    # Example: "Fri 05 Dec 2025" or "05 Dec 2025"
    pattern = r'(\d{1,2}\s+\w+\s+\d{4})'
    match = re.search(pattern, text)
    if not match:
        return None
    raw_date = match.group(1)
    try:
        dt = datetime.strptime(raw_date, "%d %b %Y")
        return dt.strftime("%Y-%m-%d")
    except:
        return None

# Helper: get customer by name
def get_customer_by_name(db: Session, name: str):
    return db.query(models.Customer).filter(models.Customer.name == name).first()


# Auth: get current customer
def get_current_customer(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        name: str = payload.get("sub")
        jti: str = payload.get("jti")
        if jti and tokens.is_token_revoked(jti):
            raise HTTPException(status_code=401, detail="Token revoked")
        if name is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token error")

    customer = get_customer_by_name(db, name)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@app.get("/")
async def read_index():
    return FileResponse('Front-end/login.html')



# -----------------------
# User Profile
# -----------------------
@app.get("/api/me", response_model=schemas.CustomerRead)
def read_users_me(current_customer: models.Customer = Depends(get_current_customer)):
    return current_customer

@app.put("/api/me", response_model=schemas.CustomerRead)
def update_user_profile(
    req: schemas.CustomerUpdate,
    current_customer: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    """
    Update the authenticated user's profile information.
    """
    # Update fields if provided
    if req.first_name is not None:
        current_customer.first_name = req.first_name
    if req.last_name is not None:
        current_customer.last_name = req.last_name
    if req.dob is not None:
        current_customer.dob = req.dob
    if req.sex is not None:
        current_customer.sex = req.sex
    if req.avatar is not None:
        current_customer.avatar = req.avatar
    
    # Email cannot be updated (it's disabled in the UI)
    
    db.commit()
    db.refresh(current_customer)
    
    return current_customer

@app.delete("/api/me", status_code=204)
async def delete_user_account(
    current_customer: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    """
    Delete the authenticated user's account and all associated data.
    This action is irreversible.
    """
    try:
        db.delete(current_customer)
        db.commit()
        
        return Response(status_code=204)
        
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Failed to delete user account: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to delete account. Please try again later."
        )

# -----------------------
# Register
# -----------------------
@app.post("/api/register", status_code=201)
def register(req: schemas.CustomerCreate, db: Session = Depends(get_db)):
    if db.query(models.Customer).filter(models.Customer.name == req.name).first():
        raise HTTPException(status_code=400, detail="Username already registered")
    if db.query(models.Customer).filter(models.Customer.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    customer = models.Customer(
        name=req.name,
        email=req.email,
        password_hash=hash_password(req.password)
    )



    db.add(customer)
    db.commit()
    db.refresh(customer)
    # Seed default categories for the new customer
    for cat_type, categories in DEFAULT_CATEGORIES.items():
        for cat_data in categories:
            new_cat = models.Category(
                customer_id=customer.id,
                name=cat_data["name"],
                type=cat_type,
                icon=cat_data["icon"],
                color=cat_data["color"]
            )
            db.add(new_cat)
    db.commit()
    return {"message": "registered", "customer_id": customer.id}


# -----------------------
# Token (login)
# -----------------------
@app.post("/api/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    customer = db.query(models.Customer).filter(models.Customer.name == form_data.username).first()
    if not customer or not verify_password(form_data.password, customer.password_hash):
        if not customer:
            raise HTTPException(status_code=400, detail="User not registered")
        raise HTTPException(status_code=400, detail="Incorrect username or password")

    access_token, _ = tokens.create_access_token(customer.name)
    refresh_token, _ = tokens.create_refresh_token(customer.name)

    return {"access_token": access_token, "token_type": "bearer"}


# -----------------------
# Revoke token (logout)
# -----------------------
@app.post("/api/logout")
def logout(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        jti = payload.get("jti")
        if jti:
            tokens.revoke_token(jti)
    except JWTError:
        pass
    return {"message": "logged out"}


# -----------------------
# Categories CRUD
# -----------------------
@app.post("/api/categories", response_model=schemas.CategoryRead)
def create_category(req: schemas.CategoryCreate, current_customer: models.Customer = Depends(get_current_customer),
                    db: Session = Depends(get_db)):
    category = models.Category(customer_id=current_customer.id, name=req.name, type=req.type, icon=req.icon, color=req.color)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@app.get("/api/categories")
def list_categories(current_customer: models.Customer = Depends(get_current_customer), db: Session = Depends(get_db)):
    
    cats = db.query(
        models.Category.id,
        models.Category.name,
        models.Category.type,
        models.Category.icon,
        models.Category.color,
        func.count(models.Transaction.id).label('transactions')
    ).outerjoin(
        models.Transaction, 
        (models.Transaction.category_id == models.Category.id) & (models.Transaction.customer_id == current_customer.id)
    ).filter(
        models.Category.customer_id == current_customer.id
    ).group_by(
        models.Category.id
    ).all()

    return [
        {
            "id": cat.id,
            "name": cat.name,
            "type": cat.type,
            "icon": cat.icon,
            "color": cat.color,
            "transactions": cat.transactions
        }
        for cat in cats
    ]

@app.delete("/api/categories/{category_id}", status_code=204)
def delete_category(category_id: int, current_customer: models.Customer = Depends(get_current_customer),
                    db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == category_id,
                                           models.Category.customer_id == current_customer.id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(cat)
    db.commit()
    return Response(status_code=204)


# -----------------------
# Transactions CRUD
# -----------------------
# -----------------------
# Create Transaction
# -----------------------
@app.post("/api/transactions", response_model=schemas.TransactionOut)
def create_transaction(
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.Customer = Depends(get_current_customer)
):
    # 1. Calculate next run date if recurrence is set
    next_date = None
    if transaction.recurrence and transaction.recurrence != "Never":
        next_date = calculate_next_date(transaction.recurrence, transaction.date)

    # 2. Create the transaction model
    db_transaction = models.Transaction(
        customer_id=current_user.id,
        category_id=transaction.category_id,
        amount=transaction.amount,
        type=transaction.type,
        date=transaction.date,
        note=transaction.note,
        label=transaction.label,
        recurrence=transaction.recurrence,
        next_run_date=next_date,
        is_active=1
    )

    # 3. Save to DB
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)

    return db_transaction


@app.get("/api/transactions", response_model=List[schemas.TransactionRead])
def list_transactions(current_customer: models.Customer = Depends(get_current_customer), db: Session = Depends(get_db)):
    
    txs = db.query(models.Transaction).filter(
        models.Transaction.customer_id == current_customer.id
    ).order_by(models.Transaction.date.desc()).all()
    
    return txs


@app.put("/api/transactions/{tx_id}", response_model=schemas.TransactionRead)
def update_transaction(tx_id: int, req: schemas.TransactionUpdate,
                       current_customer: models.Customer = Depends(get_current_customer),
                       db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == tx_id,
                                             models.Transaction.customer_id == current_customer.id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if req.category_id is not None:
        cat = db.query(models.Category).filter(models.Category.id == req.category_id,
                                               models.Category.customer_id == current_customer.id).first()
        if not cat:
            raise HTTPException(status_code=400, detail="Invalid category")
        tx.category_id = req.category_id

    tx.amount = req.amount if req.amount is not None else tx.amount
    tx.date = req.date if req.date is not None else tx.date
    tx.note = req.note if req.note is not None else tx.note
    tx.label = req.label if req.label is not None else tx.label
    tx.recurrence = req.recurrence if req.recurrence is not None else tx.recurrence

    db.commit()
    db.refresh(tx)
    return tx


@app.delete("/api/transactions/{tx_id}", status_code=204)
def delete_transaction(tx_id: int, current_customer: models.Customer = Depends(get_current_customer),
                       db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == tx_id,
                                             models.Transaction.customer_id == current_customer.id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return Response(status_code=204)


# -----------------------
# Overview Endpoints
# -----------------------
@app.get("/api/overview/total_balance")
def total_balance(current_customer: models.Customer = Depends(get_current_customer), db: Session = Depends(get_db)):
    txs = db.query(models.Transaction).filter(models.Transaction.customer_id == current_customer.id).all()
    
    total_income = sum(float(tx.amount) for tx in txs if tx.type.lower() == "income")
    total_expense = sum(float(tx.amount) for tx in txs if tx.type.lower() == "expense")
    
    total_balance = total_income - total_expense
    
    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "total_balance": total_balance
}

@app.get("/api/overview/total_period") 
def total_period(start_date: date, end_date: date, current_customer: models.Customer = Depends(get_current_customer), db: Session = Depends(get_db)):
    txs = db.query(models.Transaction).filter(models.Transaction.customer_id == current_customer.id).filter(start_date <= models.Transaction.date).filter(end_date >= models.Transaction.date).all()
    
    total_period_income = sum(float(tx.amount) for tx in txs if tx.type.lower() == "income")
    total_period_expense = sum(float(tx.amount) for tx in txs if tx.type.lower() == "expense")
    
    total_period_balance = total_period_income - total_period_expense   

    return {
        "total_period_income": total_period_income,
        "total_period_expense": total_period_expense,
        "total_period_balance": total_period_balance
    }

@app.get("/api/overview/monthly_cashflow")
def monthly_cashflow(year: int, month: int, current_customer: models.Customer = Depends(get_current_customer),
                     db: Session = Depends(get_db)):
    txs = db.query(models.Transaction).filter(models.Transaction.customer_id == current_customer.id).all()
    
    month_income = sum(float(tx.amount) for tx in txs if tx.date.year == year and tx.date.month == month and tx.type.lower() == "income")
    month_expense = sum(float(tx.amount) for tx in txs if tx.date.year == year and tx.date.month == month and tx.type.lower() == "expense")
    
    return {
        "month_income": month_income,
        "month_expense": month_expense,
        "net": month_income - month_expense
    }


@app.get("/api/overview/top_categories")
def top_categories(current_customer: models.Customer = Depends(get_current_customer), db: Session = Depends(get_db)):
    from sqlalchemy import func
    # Filter only expense transactions
    rows = db.query(models.Category.name, func.sum(models.Transaction.amount).label("Total")).join(
        models.Transaction).filter(
            models.Transaction.customer_id == current_customer.id,
            models.Transaction.type.ilike("Expense")  # only count expense for top spending
        ).group_by(models.Category.name).order_by(func.sum(models.Transaction.amount).desc()).limit(5).all()
    
    return [{"category": r[0], "total": float(r[1])} for r in rows]


@app.get("/api/analytics/spending-breakdown")
def spending_breakdown(
    month: str = None,
    current_customer: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):

    # 1. Determine date range
    if month:
        year, m = map(int, month.split("-"))
        start = datetime(year, m, 1)
    else:
        today = datetime.today()
        start = datetime(today.year, today.month, 1)

    # next month
    if start.month == 12:
        end = datetime(start.year + 1, 1, 1)
    else:
        end = datetime(start.year, start.month + 1, 1)

    # last month
    if start.month == 1:
        prev_start = datetime(start.year - 1, 12, 1)
    else:
        prev_start = datetime(start.year, start.month - 1, 1)
    prev_end = start

    # 2. Query current month by category
    rows = db.query(
        models.Category.name,
        func.sum(models.Transaction.amount).label("total")
    ).join(models.Transaction).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("expense"),
        models.Transaction.date >= start,
        models.Transaction.date < end
    ).group_by(models.Category.name).all()

    # 3. Previous month totals
    prev_rows = db.query(
        models.Category.name,
        func.sum(models.Transaction.amount).label("total")
    ).join(models.Transaction).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("expense"),
        models.Transaction.date >= prev_start,
        models.Transaction.date < prev_end
    ).group_by(models.Category.name).all()

    prev_map = {r[0]: float(r[1]) for r in prev_rows}

    result = []
    for r in rows:
        category = r[0]
        total = float(r[1])
        last_month = prev_map.get(category, 0)

        change_rate = (total - last_month) / last_month if last_month > 0 else 1
        abnormal = change_rate > 0.2

        result.append({
            "category": category,
            "total": total,
            "last_month": last_month,
            "change_rate": change_rate,
            "abnormal": abnormal
        })

    return {
        "month": start.strftime("%Y-%m"),
        "total_categories": len(result),
        "categories": sorted(result, key=lambda x: x["total"], reverse=True)
    }

@app.get("/api/analytics/savings-rate")
def savings_rate(
    month: str = None,
    current_customer: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):

    # 1. Determine date range
    if month:
        year, m = map(int, month.split("-"))
        start = datetime(year, m, 1)
    else:
        today = datetime.today()
        start = datetime(today.year, today.month, 1)

    # next month
    if start.month == 12:
        end = datetime(start.year + 1, 1, 1)
    else:
        end = datetime(start.year, start.month + 1, 1)

    # previous month
    if start.month == 1:
        prev_start = datetime(start.year - 1, 12, 1)
    else:
        prev_start = datetime(start.year, start.month - 1, 1)
    prev_end = start

    # 2. Calculate income / expense for current month
    income = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("income"),
        models.Transaction.date >= start,
        models.Transaction.date < end
    ).scalar() or 0

    expense = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("expense"),
        models.Transaction.date >= start,
        models.Transaction.date < end
    ).scalar() or 0

    savings = income - expense
    savings_rate = savings / income if income > 0 else 0

    # 3. Previous month
    prev_income = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("income"),
        models.Transaction.date >= prev_start,
        models.Transaction.date < prev_end
    ).scalar() or 0

    prev_expense = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.type.ilike("expense"),
        models.Transaction.date >= prev_start,
        models.Transaction.date < prev_end
    ).scalar() or 0

    prev_savings = prev_income - prev_expense
    prev_rate = prev_savings / prev_income if prev_income > 0 else 0

    # 4. Detect savings drop
    if prev_rate > 0:
        change_rate = (savings_rate - prev_rate) / prev_rate
    else:
        change_rate = 1

    abnormal = change_rate < -0.2

    return {
        "month": start.strftime("%Y-%m"),
        "income": income,
        "expense": expense,
        "savings": savings,
        "savingsRate": savings_rate,
        "previous": {
            "income": prev_income,
            "expense": prev_expense,
            "savings": prev_savings,
            "savingsRate": prev_rate
        },
        "change_from_last_month": change_rate,
        "abnormal": abnormal
    }

    # 1. Get Base64 image from Pydantic model
    image_base64 = req.image   # <--- FIXED

    # 2. Decode Base64 → image bytes
    image_bytes = io.BytesIO(base64.b64decode(image_base64))
    image = Image.open(image_bytes)

    # 3. OCR text
    raw_text = pytesseract.image_to_string(image)

    # 4. Extract info
    date = extract_date(raw_text)
    amount = extract_amount(raw_text)
    category = "Bills & Fees"

    # 5. Return JSON
    return JSONResponse({
        "raw_text": raw_text,
        "date": date,
        "amount": amount,
        "category": category
    })
@app.get("/api/transactions/active-recurring")
def get_active_recurring_transactions(
    start_date: date,
    end_date: date,
    current_customer: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    """Get active recurring transaction templates that will run from start_date onwards."""
    from datetime import datetime, date, timedelta
    
    # Get all active recurring transactions
    recurring_txs = db.query(models.Transaction).filter(
        models.Transaction.customer_id == current_customer.id,
        models.Transaction.is_active == 1,
        models.Transaction.recurrence != None,
        models.Transaction.recurrence != "Never"
    ).all()
    
    result = []
    
    for tx in recurring_txs:
        # Check if this recurring transaction is relevant to the date range
        will_show = False
        next_run = tx.next_run_date

        print(next_run, end_date, start_date, next_run >= start_date)
        
        if next_run:
            # UPDATED LOGIC:
            # Show if next_run is on or after start_date
            # (Since recurring transactions have no end date, they run indefinitely)
            if next_run <= start_date or next_run == end_date:
                will_show = True
        
        if will_show:
            # Get category info
            category = db.query(models.Category).filter(
                models.Category.id == tx.category_id
            ).first()
            
            # Count how many times this has run in the SELECTED date range
            # (Not all future runs, just within [start_date, end_date])
            runs_in_range = db.query(models.Transaction).filter(
                models.Transaction.customer_id == current_customer.id,
                models.Transaction.category_id == tx.category_id,
                models.Transaction.amount == tx.amount,
                models.Transaction.type == tx.type,
                models.Transaction.date >= start_date,
                models.Transaction.date <= end_date,
                models.Transaction.recurrence == "Never"  # Generated transactions
            ).count()
            
            result.append({
                "id": tx.id,
                "amount": float(tx.amount),
                "type": tx.type,
                "category_id": tx.category_id,
                "category_name": category.name if category else "Unknown",
                "category_icon": category.icon if category else "",
                "category_color": category.color if category else "#94a3b8",
                "recurrence": tx.recurrence,
                "next_run_date": next_run.isoformat() if next_run else None,
                "note": tx.note,
                "runs_in_range": runs_in_range,  # Runs within selected period
                "original_date": tx.date.isoformat()
            })
    
    return result



@app.post("/api/scan-receipt")
async def scan_receipt(
    req: ScanReceiptRequest,
    current_user: models.Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    # 1. Decode Base64 → image
    image_bytes = io.BytesIO(base64.b64decode(req.image))
    image = Image.open(image_bytes)

    # 2. OCR
    raw_text = pytesseract.image_to_string(image)

    # 3. Extract fields
    date = extract_date(raw_text)
    amount = extract_amount(raw_text)

    if isinstance(date, str):
        try:
            date = datetime.strptime(date, "%Y-%m-%d").date()
        except:
            raise HTTPException(status_code=400, detail="Invalid date format")

    # 4. Predict category using Ollama
    category_list = [c["name"] for c in DEFAULT_CATEGORIES["expense"]]
    predicted_name = guess_category(raw_text, category_list)

    # 5. Find category in DB (must belong to the current user)
    category = db.query(models.Category).filter(
        models.Category.customer_id == current_user.id,
        models.Category.name == predicted_name
    ).first()

    if not category:
        # You may auto-create category instead, if you want
        raise HTTPException(status_code=400, detail=f"Category '{predicted_name}' not found for this user")

    # 6. Auto-create the transaction
    tx = models.Transaction(
        customer_id=current_user.id,
        category_id=category.id,
        amount=amount,
        type="expense",  # Receipt → always expense
        date=date,
        note="Auto-created from receipt scan",
        label=None,
        recurrence=None
    )

    db.add(tx)
    db.commit()
    db.refresh(tx)

    # 7. Return result
    return {
        "message": "Receipt scanned successfully and transaction created",
        "raw_text": raw_text,
        "extracted": {
            "date": date,
            "amount": amount,
            "predicted_category": predicted_name
        },
        "transaction": {
            "id": tx.id,
            "date": tx.date,
            "amount": tx.amount,
            "category": category.name,
            "type": tx.type
        }
    }



app.mount("/", StaticFiles(directory="Front-end"), name="Front-end")