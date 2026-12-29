# User CRUD

A small, single-page user manager built with HTML, CSS, JavaScript, FastAPI, and MySQL. The browser uses the `/api/users` endpoints; FastAPI also serves the page, so no separate frontend server or cross-origin setup is needed.

## Features

- Create, list, edit, search, and delete users without leaving the page.
- Keep the API and frontend on one origin to avoid redirect and CORS issues.
- Store passwords as salted PBKDF2 hashes. Passwords are never included in API responses or shown in the user list.
- Use parameterized MySQL queries.

## Requirements

- Python 3.10 or later
- MySQL Server 8.0 or later
- A terminal in this project folder

## Run from Git Bash on Windows

Open Git Bash in the project folder. The commands below assume MySQL Server is installed and running, and that `mysql` is available on your `PATH`.

### 1. Create the MySQL database and table

Run the schema script from Git Bash. Enter your MySQL password when prompted:

```bash
mysql -u root -p < schema.sql
```

Use the MySQL account that has permission to create databases and tables. If your account is not `root`, replace `root` with its username. The `password` column stores a hash, not the original password.

### 2. Create and activate a Python virtual environment

Run these commands from the project folder:

```bash
py -3 -m venv .venv
. .venv/Scripts/activate
```

If `py` is not available in Git Bash, use `python` instead:

```bash
python -m venv .venv
. .venv/Scripts/activate
```

Install the dependencies:

```bash
python -m pip install -r requirements.txt
```

### 3. Configure the database connection

Set these variables in the same Git Bash terminal where you will run the app. Change the username and password to match your MySQL account:

```bash
export DB_HOST=127.0.0.1
export DB_PORT=3306
export DB_NAME='crud python'
export DB_USER=root
export DB_PASSWORD='your_mysql_password'
```

The defaults are host `127.0.0.1`, port `3306`, database `crud python`, user `root`, and an empty password. If your MySQL account has no password, set `export DB_PASSWORD=''`. Keep the database password private; do not commit it to source control.

### 4. Start the application

With the virtual environment active, run:

```bash
python -m uvicorn main:app --reload
```

Keep this terminal open while using the app. Open **http://127.0.0.1:8000/** in your browser. The interactive API documentation is at **http://127.0.0.1:8000/docs**. Press `Ctrl+C` in Git Bash to stop the server.

### Troubleshooting

- **`mysql: command not found`:** Add the MySQL `bin` folder to your Windows `PATH`, or run `mysql` using its full path. Then retry the schema command from the project folder.
- **Cannot reach the API / Failed to fetch:** Keep the terminal running Uvicorn open, then visit **http://127.0.0.1:8000/**. Do not open `static/index.html` directly or use a separate frontend server.
- **Database unavailable:** Make sure MySQL is running, the schema command completed successfully, and the `DB_*` variables in the same terminal match your MySQL account.
- **`python` or `py` not found:** Install Python 3.10 or later and enable the installer option to add Python to `PATH`, then reopen Git Bash.

## API endpoints

| Method | URL | What it does |
| --- | --- | --- |
| `GET` | `/api/users` | List users |
| `POST` | `/api/users` | Add a user |
| `PUT` | `/api/users/{id}` | Update a user's name/email and optionally password |
| `DELETE` | `/api/users/{id}` | Delete a user |

Example create request:

```json
{
  "firstname": "Asha",
  "lastname": "Shah",
  "emailId": "asha@example.com",
  "password": "a-strong-password"
}
```

The API returns a clear `404` JSON response when a requested user ID does not exist and a `409` response when an email address is already in use. The single-page interface handles these responses without navigating away or redirecting.

## Project files

```text
main.py             FastAPI routes and readable MySQL queries
schema.sql          Database and table creation script
static/
  index.html        Single-page interface
  styles.css        Layout and responsive styling
  app.js            Browser-side CRUD requests and page behavior
requirements.txt    Python dependencies
```
