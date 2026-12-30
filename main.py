import hashlib
import logging
import os
import secrets
from pathlib import Path

import mysql.connector
from fastapi import FastAPI, HTTPException, status
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from mysql.connector import IntegrityError
from pydantic import BaseModel, EmailStr, Field


BASE_DIR = Path(__file__).resolve().parent
PASSWORD_ITERATIONS = 600_000
logger = logging.getLogger(__name__)

app = FastAPI(title="User CRUD API")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")


class UserCreate(BaseModel):
    firstname: str = Field(min_length=1, max_length=100)
    lastname: str = Field(min_length=1, max_length=100)
    emailId: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserUpdate(BaseModel):
    firstname: str = Field(min_length=1, max_length=100)
    lastname: str = Field(min_length=1, max_length=100)
    emailId: EmailStr
    password: str | None = Field(default=None, min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: int
    firstname: str
    lastname: str
    emailId: EmailStr


def get_connection():
    """Open one MySQL connection using the DB_* environment variables."""
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        database=os.getenv("DB_NAME", "crud python"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
    )


def hash_password(password: str) -> str:
    """Return a salted PBKDF2 hash suitable for the users.password column."""
    salt = secrets.token_bytes(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )
    return f"{salt.hex()}${password_hash.hex()}"


def duplicate_email_error(error: IntegrityError) -> None:
    if error.errno == 1062:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email address already exists.",
        ) from error
    raise error


@app.exception_handler(mysql.connector.Error)
async def handle_database_error(_request, error: mysql.connector.Error):
    logger.error("MySQL operation failed: %s", error)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "detail": "The database is unavailable. Check the MySQL connection and try again."
        },
    )


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(BASE_DIR / "static" / "index.html")


@app.get("/styles.css", include_in_schema=False)
def stylesheet():
    return FileResponse(BASE_DIR / "static" / "styles.css", media_type="text/css")


@app.get("/app.js", include_in_schema=False)
def frontend_script():
    return FileResponse(
        BASE_DIR / "static" / "app.js",
        media_type="text/javascript",
    )


@app.get("/api/users", response_model=list[UserResponse])
def list_users():
    connection = get_connection()
    try:
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT id, firstname, lastname, emailId FROM users ORDER BY id DESC"
            )
            return cursor.fetchall()
        finally:
            cursor.close()
    finally:
        connection.close()


@app.post(
    "/api/users",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user(user: UserCreate):
    connection = get_connection()
    try:
        cursor = connection.cursor()
        try:
            cursor.execute(
                "INSERT INTO users (firstname, lastname, emailId, password) "
                "VALUES (%s, %s, %s, %s)",
                (
                    user.firstname.strip(),
                    user.lastname.strip(),
                    str(user.emailId).lower(),
                    hash_password(user.password),
                ),
            )
            user_id = cursor.lastrowid
            connection.commit()
        except IntegrityError as error:
            connection.rollback()
            duplicate_email_error(error)
        finally:
            cursor.close()
    finally:
        connection.close()

    return {
        "id": user_id,
        "firstname": user.firstname.strip(),
        "lastname": user.lastname.strip(),
        "emailId": str(user.emailId).lower(),
    }


@app.put("/api/users/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user: UserUpdate):
    connection = get_connection()
    try:
        cursor = connection.cursor(dictionary=True)
        try:
            if user.password:
                cursor.execute(
                    "UPDATE users SET firstname = %s, lastname = %s, emailId = %s, "
                    "password = %s WHERE id = %s",
                    (
                        user.firstname.strip(),
                        user.lastname.strip(),
                        str(user.emailId).lower(),
                        hash_password(user.password),
                        user_id,
                    ),
                )
            else:
                cursor.execute(
                    "UPDATE users SET firstname = %s, lastname = %s, emailId = %s "
                    "WHERE id = %s",
                    (
                        user.firstname.strip(),
                        user.lastname.strip(),
                        str(user.emailId).lower(),
                        user_id,
                    ),
                )

            if cursor.rowcount == 0:
                cursor.execute("SELECT id FROM users WHERE id = %s", (user_id,))
                if cursor.fetchone() is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="User not found.",
                    )

            connection.commit()
        except IntegrityError as error:
            connection.rollback()
            duplicate_email_error(error)
        finally:
            cursor.close()
    finally:
        connection.close()

    return {
        "id": user_id,
        "firstname": user.firstname.strip(),
        "lastname": user.lastname.strip(),
        "emailId": str(user.emailId).lower(),
    }


@app.delete("/api/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int):
    connection = get_connection()
    try:
        cursor = connection.cursor()
        try:
            cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
            if cursor.rowcount == 0:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="User not found.",
                )
            connection.commit()
        finally:
            cursor.close()
    finally:
        connection.close()


