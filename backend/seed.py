"""Seed the database with Adam's account."""
import asyncio
import asyncpg
import hashlib, hmac, os, sys

async def seed():
    url = os.getenv("DATABASE_URL", "postgresql://adam_os:password@localhost:5432/adam_os")
    conn = await asyncpg.connect(url)

    # Check if already seeded
    existing = await conn.fetchval("SELECT id FROM users WHERE email='adamperna74@gmail.com'")
    if existing:
        print("Already seeded — skipping")
        await conn.close()
        return

    # Hash password
    password = "cIAP1988!"
    salt = os.urandom(32)
    key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 260000)
    hashed = f"$pbkdf2$260000${salt.hex()}${key.hex()}"

    await conn.execute("""
        INSERT INTO users (email, hashed_password, first_name, last_name)
        VALUES ($1, $2, 'Adam', 'Perna')
    """, "adamperna74@gmail.com", hashed)

    print("✅ Seeded: adamperna74@gmail.com / cIAP1988!")
    await conn.close()

asyncio.run(seed())
