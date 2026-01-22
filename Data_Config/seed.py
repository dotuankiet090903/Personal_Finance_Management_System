# seed.py
import uuid
from datetime import datetime, timedelta
from database import CustomerSessionLocal, StudentSessionLocal, LogSessionLocal
from models import Customer, AccountTransaction, Student, TuitionRecord, PaymentTransaction, OTP, AuditLog, TransactionStatus, TuitionStatus

# --------------------------
# 1️⃣ Seed user.db
# --------------------------
def seed_customers():
    db = CustomerSessionLocal()
    try:
        # Default customers
        customer1 = Customer(
            customerName="alice",
            password_hash="hashed_pw_123",
            full_name="Alice Wonderland",
            phone_number="123456789",
            email="alice@example.com",
            available_balance=1000.0
        )
        customer2 = Customer(
            customerName="bob",
            password_hash="hashed_pw_456",
            full_name="Bob Builder",
            phone_number="987654321",
            email="bob@example.com",
            available_balance=500.0
        )

        db.add_all([customer1, customer2])
        db.commit()

        # Account transactions
        txn1 = AccountTransaction(
            customerID=customer1.customerID,
            amount=200,
            balance_before=1000,
            balance_after=800,
            description="Initial debit",
            status="SUCCESS"
        )
        txn2 = AccountTransaction(
            customerID=customer2.customerID,
            amount=100,
            balance_before=500,
            balance_after=400,
            description="Initial debit",
            status="SUCCESS"
        )
        db.add_all([txn1, txn2])
        db.commit()
        print("✅ user.db seeded")
    finally:
        db.close()


# --------------------------
# 2️⃣ Seed stud.db
# --------------------------
def seed_students():
    db = StudentSessionLocal()
    try:
        student1 = Student(
            full_name="Charlie Brown",
            program="Math",
            tuition_due=2000.0,
            tuition_status=TuitionStatus.unpaid
        )
        student2 = Student(
            full_name="Dora Explorer",
            program="Science",
            tuition_due=1500.0,
            tuition_status=TuitionStatus.unpaid
        )

        db.add_all([student1, student2])
        db.commit()

        # Tuition records
        record1 = TuitionRecord(
            student_id=student1.student_id,
            term="Fall 2025",
            amount_due=2000.0,
            amount_paid=0.0,
            status=TuitionStatus.unpaid
        )
        record2 = TuitionRecord(
            student_id=student2.student_id,
            term="Fall 2025",
            amount_due=1500.0,
            amount_paid=0.0,
            status=TuitionStatus.unpaid
        )
        db.add_all([record1, record2])
        db.commit()
        print("✅ stud.db seeded")
    finally:
        db.close()


# --------------------------
# 3️⃣ Seed log.db with pending transactions and OTPs
# --------------------------
def seed_logs():
    db = LogSessionLocal()
    try:
        # Create a pending payment transaction
        transaction1 = PaymentTransaction(
            payer_id=None,  # set later after fetching customer
            student_id=None,  # set later after fetching student
            amount=300,
            status=TransactionStatus.pending,
            email_sent=False
        )

        # Assign customer and student IDs
        customer_db = CustomerSessionLocal()
        student_db = StudentSessionLocal()
        try:
            alice = customer_db.query(Customer).filter(Customer.customerName == "alice").first()
            charlie = student_db.query(Student).filter(Student.full_name == "Charlie Brown").first()
            transaction1.payer_id = alice.customerID
            transaction1.student_id = charlie.student_id
        finally:
            customer_db.close()
            student_db.close()

        db.add(transaction1)
        db.commit()
        db.refresh(transaction1)

        # Generate OTP for this transaction
        otp_code = "123456"
        otp1 = OTP(
            transaction_id=transaction1.transaction_id,
            code=otp_code,
            issued_at=datetime.utcnow(),
            expires_at=datetime.utcnow() + timedelta(minutes=10),
            used=False
        )
        db.add(otp1)
        db.commit()
        db.refresh(otp1)

        # Link OTP to transaction
        transaction1.otp_id = otp1.otp_id
        db.commit()

        # Log audit
        log1 = AuditLog(
            actor="system",
            action="CREATE_PENDING_TRANSACTION",
            target=transaction1.transaction_id,
            details={"amount": transaction1.amount, "otp": otp_code}
        )
        db.add(log1)
        db.commit()

        print("✅ log.db seeded with pending transaction and OTP")
    finally:
        db.close()


if __name__ == "__main__":
    from database import CustomerBase, StudentBase, LogBase, customer_engine, student_engine, log_engine
    # Create tables if not exist
    CustomerBase.metadata.create_all(bind=customer_engine)
    StudentBase.metadata.create_all(bind=student_engine)
    LogBase.metadata.create_all(bind=log_engine)

    # Seed data
    seed_customers()
    seed_students()
    seed_logs()
