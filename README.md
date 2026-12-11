````markdown
# Online Complaint Management System

A full stack web application where citizens submit and track complaints, administrators assign complaints to department officers, and officers update complaint statuses.

## Technology

- React and Vite
- Java 21 and Spring Boot
- Spring Data JPA and Spring Security
- MySQL 8.4
- Maven

## Features

### Citizen
- Register and sign in
- Submit a complaint in a department category
- View complaints submitted by their account
- Track a complaint using its tracking number

### Administrator
- Sign in with the initial administrator account
- Create department officer accounts
- View all complaints
- Assign a complaint to an officer in the matching department

### Department officer
- Sign in with an officer account
- View complaints assigned to that account
- Update a complaint to `IN_PROGRESS`, `RESOLVED`, or `REJECTED`

## Requirements

Install Java 21, Node.js with npm, and MySQL. Git is needed to clone the repository.

## Database setup

Create the database and application user in MySQL. Replace the example database password with your own:

```sql
CREATE DATABASE online_complaint_db;

CREATE USER 'complaint_app'@'localhost'
IDENTIFIED BY 'CHOOSE_A_DATABASE_PASSWORD';

GRANT ALL PRIVILEGES ON online_complaint_db.*
TO 'complaint_app'@'localhost';
````

The backend configuration currently expects MySQL at `127.0.0.1:3307`. If your MySQL server uses a different port, update `spring.datasource.url` in `backend/src/main/resources/application.properties`.



The application database password is supplied through the `DB_PASSWORD` environment variable. It is not stored in the repository.

## Run the backend on Windows

Open PowerShell in the `backend` folder and set the environment variables for that terminal session:
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.10'
$env:DB_PASSWORD = 'YOUR_DATABASE_PASSWORD'
$env:ADMIN_EMAIL = 'admin@example.com'
$env:ADMIN_PASSWORD = 'CHOOSE_AN_ADMIN_PASSWORD_WITH_AT_LEAST_12_CHARACTERS'
```

Start Spring Boot:
```powershell
.\mvnw.cmd spring-boot:run
```

The first startup creates an administrator account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` if the database has no administrator account. Administrator passwords are stored as BCrypt hashes.



The backend runs at `http://localhost:8081`. Keep its terminal open while using the application.

## Run the frontend on Windows

Open a separate PowerShell terminal in the `frontend` folder:
```powershell
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

## Department categories

An officer's department must match the complaint category:

- Roads and Transport
- Water Supply
- Electricity
- Sanitation
- Public Safety
- Other

## Security notes

- Public registration creates citizen accounts only.
- Administrator and officer API routes require the matching signed-in role.
- Complaint submission and officer updates require a signed-in session and a CSRF token.
- Never commit real passwords, database credentials, or tokens to Git.



So take a look at the above one. So this is what I need to paste it in README file, right?