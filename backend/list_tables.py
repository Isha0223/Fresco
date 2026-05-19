import sqlite3

def run():
    conn = sqlite3.connect('fresco.db')
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = [t[0] for t in cursor.fetchall()]
    print("Tables in DB:", tables)
    
    for t in tables:
        try:
            cursor.execute(f"SELECT COUNT(*) FROM {t}")
            print(f"  Table '{t}' has {cursor.fetchone()[0]} rows")
        except Exception as e:
            print(f"  Table '{t}': error: {e}")
            
    # If there is a donation or scan table, print some rows
    if 'donations' in tables:
        cursor.execute("SELECT id, item_name, description FROM donations LIMIT 10")
        print("\n--- Donations Sample ---")
        for row in cursor.fetchall():
            print(row)

run()
