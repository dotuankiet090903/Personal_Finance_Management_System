from sqlalchemy import inspect, text
from database import (
    customer_engine, student_engine, log_engine
)

def inspect_database(engine, db_name):
    print(f"\n=== Inspecting {db_name} ===")
    inspector = inspect(engine)

    tables = inspector.get_table_names()
    if not tables:
        print("⚠️  No tables found in this database.")
        return

    for table in tables:
        print(f"\n📘 Table: {table}")
        columns = inspector.get_columns(table)
        for col in columns:
            print(f" - {col['name']} ({col['type']})")

        # Preview data safely
        with engine.connect() as conn:
            try:
                result = conn.execute(text(f"SELECT * FROM {table} LIMIT 3")).fetchall()
                if result:
                    print("   Sample rows:")
                    for row in result:
                        print("   ", row)
                else:
                    print("   (no data)")
            except Exception as e:
                print(f"   ⚠️ Could not fetch data: {e}")

if __name__ == "__main__":
    inspect_database(customer_engine, "user.db")
    inspect_database(student_engine, "stud.db")
    inspect_database(log_engine, "log.db")
