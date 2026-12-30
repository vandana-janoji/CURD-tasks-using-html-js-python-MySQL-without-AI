# User CRUD: HTML, JavaScript, FastAPI, and MySQL

A beginner-friendly, single-page user manager. FastAPI serves the HTML, CSS, and JavaScript and provides a JSON REST API. The page can add, list, edit, search, and delete users without navigating away.

> **Use the app through FastAPI.** Open `http://127.0.0.1:8000/` after starting the server. Opening `static/index.html` directly shows a static preview; API operations require the running backend.

## What this project demonstrates

- HTML form and table layout, CSS responsive styling, browser-side JavaScript and `fetch`.
- FastAPI routes, request/response models, validation, and HTTP status codes.
- MySQL table creation, parameterized SQL, transactions, and unique email addresses.
- Password hashing with a random salt and PBKDF2. Passwords are never returned by the API.
- A single origin for the frontend and API; no CORS configuration is needed.

## Requirements

- Windows 10/11
- Python 3.10 or later
- MySQL Server 8.0 or later
- MySQL Workbench (optional) or the MySQL command-line client
- PowerShell or Git Bash

## Installation and setup (Windows PowerShell)

Run commands from the project folder. Replace the example paths or account values if yours are different.

### 1. Create the database and table

Open MySQL Workbench, connect to your local server, and run the contents of [`schema.sql`](schema.sql). Or paste and run:

```sql
CREATE DATABASE IF NOT EXISTS `crud python`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `crud python`;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    emailId VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);
```

The backticks are required because the database name contains a space. The additional `id` column is the primary key used to identify a row for update and delete. The `password` column contains a password hash, not the original password.

The MySQL command-line alternative is:

```powershell
mysql -u root -p
```

After entering your MySQL password at the prompt:

```sql
SOURCE C:/path/to/this/project/schema.sql;
```

Replace `C:/path/to/this/project/` with the actual project folder path. You can check the result with:

```sql
USE `crud python`;
DESCRIBE users;
```

### 2. Create and activate a virtual environment

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell says script execution is disabled, use the environment's Python directly instead of changing system execution policy:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Otherwise, with the environment activated, install dependencies:

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

The project dependencies are FastAPI, Uvicorn, MySQL Connector/Python, and Pydantic's email validation support.

### 3. Configure MySQL connection settings

Set these variables in the same PowerShell window that will run the app. Change the username and password to match your MySQL account:

```powershell
$env:DB_HOST = "127.0.0.1"
$env:DB_PORT = "3306"
$env:DB_NAME = "crud python"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your_mysql_password"
```

If the MySQL account has no password, set `$env:DB_PASSWORD = ""`. These environment variables last for that terminal session only. Do not put a real database password in source code or commit it to Git.

The defaults in the app are `127.0.0.1`, port `3306`, database `crud python`, user `root`, and an empty password.

### 4. Start the server

From the project folder, run:

```powershell
python -m uvicorn main:app --reload
```

If PowerShell activation was blocked, start the app using the virtual environment's Python:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Keep the terminal open while using the app. Browse to:

- App: <http://127.0.0.1:8000/>
- Interactive API documentation: <http://127.0.0.1:8000/docs>
- Alternative API documentation: <http://127.0.0.1:8000/redoc>

Stop the server with `Ctrl+C`.

### Git Bash notes

The same setup works in Git Bash. Activate the environment with `. .venv/Scripts/activate`. Set database variables using `export DB_HOST=127.0.0.1`, `export DB_PORT=3306`, `export DB_NAME='crud python'`, `export DB_USER=root`, and `export DB_PASSWORD='your_mysql_password'`. Install dependencies and start Uvicorn with the same `python -m pip ...` and `python -m uvicorn ...` commands.

## REST API

All API paths are served by FastAPI on the same host and port as the page.

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/users` | Return all users, newest ID first | `200 OK` |
| `POST` | `/api/users` | Create a user | `201 Created` |
| `PUT` | `/api/users/{id}` | Update name/email; update password only if supplied | `200 OK` |
| `DELETE` | `/api/users/{id}` | Delete a user | `204 No Content` |

### Example JSON body

`POST /api/users`:

```json
{
  "firstname": "Asha",
  "lastname": "Shah",
  "emailId": "asha@example.com",
  "password": "example-password"
}
```

`PUT /api/users/1` requires first name, last name, and email. Include a password only when it should be changed:

```json
{
  "firstname": "Asha",
  "lastname": "Patel",
  "emailId": "asha@example.com"
}
```

### Try the API with `curl.exe` in PowerShell

List users:

```powershell
curl.exe http://127.0.0.1:8000/api/users
```

Create a user:

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/users `
  -H "Content-Type: application/json" `
  -d '{"firstname":"Asha","lastname":"Shah","emailId":"asha@example.com","password":"example-password"}'
```

Update user ID `1`:

```powershell
curl.exe -X PUT http://127.0.0.1:8000/api/users/1 `
  -H "Content-Type: application/json" `
  -d '{"firstname":"Asha","lastname":"Patel","emailId":"asha@example.com"}'
```

Delete user ID `1`:

```powershell
curl.exe -X DELETE http://127.0.0.1:8000/api/users/1
```

Use your own email address for create examples. Email addresses must be unique.

### Validation and error responses

FastAPI validates request data. Required fields, email format, and password length are checked before the route writes to MySQL. Typical error responses:

| Status | Meaning |
| --- | --- |
| `404 Not Found` | The requested user ID does not exist |
| `409 Conflict` | The email address is already in use |
| `422 Unprocessable Entity` | Request data failed validation |
| `503 Service Unavailable` | MySQL connection or query failed |

Example:

```json
{
  "detail": "User not found."
}
```

## How the implementation works

### 1. Request model validation

Pydantic models in `main.py` define required fields and constraints. For example:

```python
class UserCreate(BaseModel):
    firstname: str = Field(min_length=1, max_length=100)
    lastname: str = Field(min_length=1, max_length=100)
    emailId: EmailStr
    password: str = Field(min_length=8, max_length=128)
```

FastAPI parses the JSON body into this model. Invalid input receives a `422` response without running the route's database insert.

### 2. Database connection and simple parameterized SQL

`get_connection()` reads the `DB_*` environment variables and opens a MySQL connection. Query values use `%s` placeholders rather than string concatenation:

```python
cursor.execute(
    "SELECT id, firstname, lastname, emailId FROM users WHERE id = %s",
    (user_id,),
)
```

The SQL statement stays fixed while the connector safely binds values. Do not put user input directly into SQL strings.

### 3. Create a record and commit it

The create route inserts the four requested user values. Password hashing happens before the insert, and `commit()` saves the transaction:

```python
cursor.execute(
    "INSERT INTO users (firstname, lastname, emailId, password) "
    "VALUES (%s, %s, %s, %s)",
    (firstname, lastname, email, hash_password(password)),
)
connection.commit()
```

The actual route also closes the cursor and connection in `finally` blocks and rolls back a failed insert.

### 4. Hash the password

The app generates a fresh random salt for each password and derives a PBKDF2-HMAC-SHA256 hash:

```python
salt = secrets.token_bytes(16)
password_hash = hashlib.pbkdf2_hmac(
    "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
)
stored_value = f"{salt.hex()}${password_hash.hex()}"
```

This project does not implement login or password verification; it only stores passwords as hashes. Never return the password column from a user API response.

### 5. Browser request and rendering

`static/app.js` listens for the form submit, sends JSON with `fetch`, then reloads the user list. For example, the create/update request is selected from whether an ID is present:

```javascript
const id = userIdInput.value;
await request(id ? `/api/users/${id}` : "/api/users", {
  method: id ? "PUT" : "POST",
  body: JSON.stringify(user),
});
```

`renderUsers()` filters the list in the browser and builds table rows. The edit and delete controls send `PUT` and `DELETE` requests. User-entered table text is assigned with `textContent` rather than interpreted as HTML.

## Project structure

```text
main.py             FastAPI routes, validation models, and MySQL operations
schema.sql          Database and users table setup
requirements.txt    Python package dependencies
static/
  index.html        Single-page HTML structure
  styles.css        Responsive UI styling
  app.js            Browser form, search, table, and API calls
README.md           Installation and implementation guide
PROJECT_INTERVIEW_QA.md  Interview questions about this project
PYTHON_INTERVIEW_QA.md   Common Python interview questions
```

## Troubleshooting

- **Static preview notice:** The file was opened directly. Start Uvicorn and open <http://127.0.0.1:8000/> to use CRUD.
- **Connection refused / failed to fetch:** Check that the Uvicorn terminal is still running and visit the exact URL above.
- **Database unavailable:** Confirm MySQL Server is running, the schema was created, and `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` match your MySQL setup.
- **`mysql` is not recognized:** Run the SQL in MySQL Workbench or add the MySQL `bin` folder to `PATH`.
- **Python command not found:** Install Python 3.10+ and enable the Python launcher or add Python to `PATH`; open a new terminal afterward.
- **Email already used:** Choose another email; `emailId` has a unique constraint.

## Interview preparation

- [Project-specific interview questions and answers](PROJECT_INTERVIEW_QA.md)
- [Common Python interview questions and answers](PYTHON_INTERVIEW_QA.md)
