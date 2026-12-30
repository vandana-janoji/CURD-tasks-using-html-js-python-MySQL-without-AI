# User CRUD Project: Interview Questions and Answers

Use these answers as a study guide. Explain the concepts in your own words and be clear about what this project does and does not implement.

## Project overview

### 1. What does this project do?

It is a single-page user management application. HTML and CSS render the interface, JavaScript calls a REST API, FastAPI handles the API and serves the page, and MySQL stores the records. The interface supports creating, listing, editing, searching, and deleting users.

### 2. What is the request flow when adding a user?

The browser validates its form, serializes the values as JSON, and sends `POST /api/users`. FastAPI validates the body using the `UserCreate` Pydantic model. The route hashes the password, performs a parameterized MySQL `INSERT`, commits the transaction, and returns the new user's public fields. The browser then requests the list again and redraws the table.

### 3. Why is this called a single-page interface?

The browser does not navigate to a different page for each CRUD action. JavaScript sends background HTTP requests with `fetch` and updates the current document. The API still has distinct REST endpoints for each operation.

### 4. What is REST?

REST is a set of architectural constraints for HTTP-based services. This project uses resource-oriented paths and HTTP methods: `GET` reads users, `POST` creates, `PUT` updates, and `DELETE` removes a user.

### 5. Which API endpoints does the project provide?

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/users` | List all users |
| `POST` | `/api/users` | Create one user |
| `PUT` | `/api/users/{user_id}` | Update one user |
| `DELETE` | `/api/users/{user_id}` | Delete one user |

## FastAPI, validation, and responses

### 6. What is FastAPI?

FastAPI is a Python web framework for building APIs. It uses Python type hints and Pydantic models for input validation and generates OpenAPI documentation, available here at `/docs`.

### 7. What is a Pydantic model used for here?

`UserCreate`, `UserUpdate`, and `UserResponse` describe the API's data shapes. FastAPI parses incoming JSON into request models and returns a validation error when values do not meet constraints, such as a malformed email or a password shorter than eight characters.

### 8. Why have a separate response model?

`UserResponse` contains only `id`, `firstname`, `lastname`, and `emailId`. It intentionally omits the password column, so stored hashes are not included in API responses.

### 9. What status codes can the API return?

- `200`: list or update succeeded.
- `201`: user created.
- `204`: user deleted successfully; response has no body.
- `404`: requested user ID does not exist.
- `409`: email conflicts with the unique database constraint.
- `422`: request body failed validation.
- `503`: a MySQL connector operation failed.

### 10. Why is there no CORS configuration?

FastAPI serves both the HTML page and its API on the same scheme, host, and port. Requests are same-origin, so a separate CORS policy is not needed for this setup.

### 11. Why does opening `index.html` directly not enable CRUD?

Directly opening the file gives it a `file://` origin instead of the FastAPI origin. The application cannot use its same-origin API from that file preview. Start Uvicorn and open `http://127.0.0.1:8000/`.

## MySQL and security

### 12. Why use parameterized SQL?

Placeholders such as `%s` keep user-provided data separate from SQL syntax. This prevents values from being interpreted as part of the SQL command and makes queries easier to read.

```python
cursor.execute(
    "SELECT id, firstname FROM users WHERE id = %s",
    (user_id,),
)
```

### 13. Why does the table have an `id` column?

The integer auto-increment primary key uniquely identifies each row. The API needs a stable identifier for `/api/users/{user_id}` update and delete operations. The other requested columns store the user details.

### 14. Why is `emailId` unique?

The unique constraint prevents two rows from using the same email address. MySQL reports a duplicate-key error, which the API maps to `409 Conflict`.

### 15. What is a transaction and how is it used?

A transaction groups database changes so they can be committed or rolled back together. The create, update, and delete operations call `commit()` after success. The create and update routes roll back when a database integrity error occurs.

### 16. How are passwords stored?

The app creates a cryptographically random salt and uses `hashlib.pbkdf2_hmac` with SHA-256 and 600,000 iterations. It stores the salt and derived hash in the `password` column. Passwords are not stored or returned in plaintext.

### 17. Does the project support sign-in?

No. It hashes the password at create/update time but does not implement authentication, password verification, sessions, or authorization. Those would be separate features.

### 18. Why close cursors and connections in `finally` blocks?

A `finally` block executes whether the query succeeds or raises an exception. Closing database resources there reduces the chance of leaving connections or cursors open.

### 19. What is the purpose of `ORDER BY id DESC`?

It returns newer rows first because the primary key is auto-incrementing. It also makes list order predictable.

## Frontend

### 20. How does the browser call the API?

The `request()` helper uses `fetch()` and JSON. It checks `response.ok`, extracts the API's `detail` message for errors, and handles `204 No Content` without trying to parse an empty response body as JSON.

### 21. How does search work?

The browser filters the already-loaded users in memory using a lowercase query matched against first name, last name, and email. Search does not currently send a query to MySQL.

### 22. How does editing work?

Clicking Edit fills the form with the selected user's public fields and stores its ID in a hidden input. Submitting then sends a `PUT`. An empty password is omitted so the route preserves the existing hash.

### 23. How does the frontend avoid inserting user text as HTML?

The renderer assigns names and email addresses using `textContent` or text nodes. This displays user input as text instead of parsing it as markup.

## Limitations and future work

### 24. How would you add authentication?

Add a login endpoint that verifies a submitted password against the stored salt/hash using a constant-time comparison, then issue a secure session or token. Protect user-management routes with an authentication dependency. Do not store plaintext passwords.

### 25. How would you improve this project for production?

Use a non-root MySQL account with limited permissions, store configuration in a managed secret store, add authentication and authorization, add automated tests, add database migrations, use connection pooling, add pagination and server-side search, configure HTTPS, and add structured operational logging.

### 26. What testing would you add?

Test request validation and status codes, duplicate-email handling, not-found cases, password omission from responses, and the success paths for all CRUD operations. Use a disposable test database or mock the connection layer so tests do not alter production data.

