# AI-Powered Employee Support & Analytics Platform

A full-stack employee support and analytics platform built with **Angular**, **Node.js**, **Express**, **PostgreSQL**, **JWT authentication**, **Chart.js**, **CSV export**, **Ollama AI**, and **email-based password recovery**.

This project began as a SESMag-focused HR system and was expanded into a professional portfolio project that combines user account management, security monitoring, analytics dashboards, AI-powered insights, and accessibility-focused design.

---

## Project Overview

The AI-Powered Employee Support & Analytics Platform is designed to help employees manage their accounts while giving managers visibility into user activity and security-related data.

Employees can register, verify their email, log in, update their profile, recover their password, and use an AI assistant for help. Managers have access to a dashboard that displays users, failed login attempts, KPI cards, charts, CSV exports, and AI-generated dashboard analysis.

The project applies **SESMag principles** by focusing on simplicity, clear feedback, accessibility, and guidance for users with different levels of technology experience.

---

## Key Features

### User Account Management

* User registration
* Email verification workflow
* Login authentication
* Profile viewing and updating
* Forgot password flow
* Reset password page
* Clear success and error messages

### Security Features

* Password hashing with bcrypt
* JWT authentication
* Role-based access control
* Manager-only dashboard
* Failed login tracking
* Secure password reset tokens
* Email verification tokens
* Token expiration logic

### Manager Analytics Dashboard

* Total users KPI
* Employee count KPI
* Manager count KPI
* Failed login count KPI
* Registered users table
* Bad login records table
* User role distribution chart
* Failed login reason chart
* CSV export for users
* CSV export for login logs

### AI Features

* AI help assistant for user guidance
* Theme commands such as dark mode, light mode, and high contrast
* AI Manager Insights feature
* AI-generated dashboard analysis
* Recommendations based on login/security data

### SESMag-Inclusive Design

* Simple navigation
* Clear labels and instructions
* Red error messages
* Green success messages
* Help panels on major pages
* High contrast and theme support
* AI guidance for users with low technical confidence

---

## Technology Stack

### Frontend

* Angular
* TypeScript
* HTML
* CSS
* Chart.js

### Backend

* Node.js
* Express.js
* PostgreSQL
* bcryptjs
* JSON Web Tokens
* Nodemailer
* Crypto module

### AI

* Ollama
* Local LLM model, such as `llama3.2:1b`

### Testing and Development Tools

* Postman
* pgAdmin4
* VS Code
* Git and GitHub

---

## System Architecture

```text
User
 ↓
Angular Frontend
 ↓ HTTP / JSON
Express Backend API
 ↓ SQL Queries
PostgreSQL Database
```

### AI Flow

```text
Angular Frontend
 ↓
Express Backend
 ↓
Ollama Local AI Model
 ↓
Express Backend
 ↓
Angular Frontend
```

### Email Flow

```text
User requests action
 ↓
Express Backend creates secure token
 ↓
Nodemailer sends email
 ↓
User clicks verification/reset link
 ↓
Backend validates token
 ↓
Account is verified or password is reset
```

---

## Main Pages

### Home Page

Professional landing page explaining the platform, system features, SESMag design, and technology stack.

### Register Page

Allows users to create an account and receive an email verification link.

### Login Page

Authenticates users and provides clear error messages for wrong credentials, missing fields, or unverified accounts.

### Forgot Password Page

Allows users to request a password reset link through email.

### Reset Password Page

Allows users to create a new password using a secure reset token.

### Profile Page

Allows authenticated users to view and update their account information.

### Manager Dashboard

Allows managers to view users, security logs, charts, CSV exports, and AI-generated insights.

---

## Database Tables

The project uses a relational PostgreSQL database with tables such as:

* `users`
* `profiles`
* `roles`
* `login_logs`
* `password_reset_tokens`
* `email_verification_tokens`

These tables support authentication, profile management, role-based access, security logging, email verification, and password reset workflows.

---

## Data Analytics Features

This project includes analytics features that support a data-oriented workflow:

* KPI cards for user and login metrics
* Role distribution chart
* Failed login reason chart
* CSV export for external analysis
* AI-generated dashboard interpretation
* Security event monitoring

These features make the project especially relevant to data analysis, reporting, and business intelligence.

---

## AI Manager Insights

The Manager Dashboard includes an AI-powered analysis tool. When the manager clicks **Generate AI Analysis**, the system sends summarized dashboard data to the local Ollama model.

The AI returns a plain-English summary that explains:

* Most frequent login issues
* Least frequent login issues
* Possible causes
* Recommended improvements
* Short manager-friendly conclusion

This transforms raw dashboard data into actionable insights.

---

## Email Features

The system supports development email testing using Ethereal Email through Nodemailer.

Email workflows include:

* Email verification after registration
* Forgot password email
* Reset password link
* Secure token storage
* Token expiration

For local development, Ethereal Email provides preview links so email features can be tested without using a real email account.

---

## How to Run the Project Locally

### 1. Clone the Repository

```bash
git clone https://github.com/febonke/sesmag-hr-system.git
cd sesmag-hr-system
```

---

## Backend Setup

Navigate to the backend folder:

```bash
cd BACKEND
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

The backend should run on:

```text
http://localhost:5000
```

---

## Frontend Setup

Open a second terminal and navigate to the frontend folder:

```bash
cd FRONTEND
npm install
ng serve
```

The frontend should run on:

```text
http://localhost:4200
```

---

## Ollama AI Setup

Install Ollama and pull a local model:

```bash
ollama pull llama3.2:1b
```

Start the model:

```bash
ollama run llama3.2:1b
```

Keep the Ollama terminal open while using the AI features.

---

## Database Setup

Use pgAdmin4 or another PostgreSQL tool to create the required database and tables.

The database stores:

* user accounts
* profile information
* roles
* login logs
* password reset tokens
* email verification tokens

---

## API Testing

Postman was used to test backend routes independently from the frontend.

Examples of tested API features:

* Register user
* Login user
* Get profile
* Get all users
* Get login logs
* Forgot password
* Reset password
* Verify email

---

## Project Highlights

This project demonstrates:

* Full-stack web development
* REST API design
* Relational database design
* Authentication and authorization
* Password hashing
* Token-based security workflows
* Email-based account recovery
* Data visualization
* CSV export
* AI integration
* Analytics dashboard development
* Accessibility-focused interface design

---

## Future Improvements

Possible future upgrades include:

* Real SMTP email delivery with Gmail, Outlook, or a transactional email provider
* Account lockout after repeated failed login attempts
* More detailed user activity tracking
* Advanced analytics dashboard
* Admin controls for editing or disabling users
* PDF report generation
* Deployment to cloud hosting
* Power BI or Tableau integration
* More advanced AI analytics features

---

## Author

**Felipe Takahashi Bonke**

Computer Science student focused on data analysis, full-stack development, databases, and AI-powered analytics tools.

---

## Project Purpose

This project was created to demonstrate how a full-stack application can combine secure user management, accessibility-focused design, analytics dashboards, and AI-generated insights. It is intended as both an academic project and a professional portfolio project aligned with a future career in data analysis.
