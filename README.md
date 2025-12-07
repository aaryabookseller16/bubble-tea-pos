# Team 21 Bubble Tea POS System  
*A full-stack point-of-sale platform for modern bubble tea shops.*

---

## Table of Contents
1. Project Overview  
2. Features  
3. System Architecture  
4. Tech Stack  
5. Installation  
6. Running the Application  
7. API Overview  
8. Database Schema  
9. Project Structure  
10. Testing  
11. Contributors  

---

## 1. Project Overview

The **Team 21 Bubble Tea POS System** is a complete operational system for a bubble tea shop.  
It supports:

- Customers placing orders through a visual, customizable menu  
- Cashiers handling in-store transactions efficiently  
- Managers performing high-level operations such as inventory management, staff control, analytics, and customer feedback review  

The system consists of a **React frontend**, **Node.js/Express backend**, and a **PostgreSQL database**, connected through REST APIs.

This project was developed for **CSCE 331 – Software Engineering** at **Texas A&M University**.

---

## 2. Features

### Customer
- Browse menu with tea-based categories  
- Customize drinks (size, toppings, sweetness, ice, notes)  
- Live order summary and checkout  
- Post-order feedback submission  

### Cashier
- Google OAuth login  
- Fast ordering workflow optimized for staff  
- Order editing and automatic pricing  

### Manager
- Google OAuth with role-based access  
- Menu CRUD operations  
- Inventory management with real-time movement logs  
- Staff account management  
- Menu audit timeline  
- Sales analytics and automated reports  
- Customer reviews dashboard (ratings + comments + distribution)  

### System-Wide
- PostgreSQL relational schema with constraints  
- Secure middleware (authentication, validation)  
- Responsive UI and accessibility tools  
- Weather API integration on customer homepage  

---

## 3. System Architecture

```
Client (React)
 ├── Pages (Customer, Cashier, Manager)
 ├── Components (Customization, Order Lists, Analytics)
 └── Services (API wrappers)

Server (Node.js + Express)
 ├── Routes (auth, menu, orders, staff, analytics, reviews)
 ├── Controllers (business logic)
 ├── Database layer (PostgreSQL queries)
 └── Middleware (auth, validation)

Database (PostgreSQL)
 ├── menuitem, inventory, recipe
 ├── order, orderitem, orderitem_topping
 ├── employee, customer
 └── feedback, menu_audit, z_report_log
```

---

## 4. Tech Stack

### Frontend
- React (Vite)  
- React Router  
- Material UI  
- Custom CSS  

### Backend
- Node.js  
- Express.js  
- JSON Web Tokens (JWT)  
- Google OAuth Verification  

### Database
- PostgreSQL  
- `pg` library  

---

## 5. Installation

### Prerequisites
- Node.js ≥ 18  
- PostgreSQL ≥ 14  
- npm or yarn  

### Clone Repository
```
git clone https://github.com/CSCE331-Fall2025-900-911/Project3Team21.git
cd Project3Team21
```

---

## 6. Running the Application

### Backend
```
cd server
npm install
```

Create a `.env` file:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_user
DB_PASS=your_password
DB_NAME=gang_21_db
GOOGLE_CLIENT_ID=your_client_id
JWT_SECRET=your_secret
```

Start the server:

```
npm run dev
```

---

### Frontend
```
cd client
npm install
```

Create a `.env` file:

```
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_client_id
```

Start the client:

```
npm run dev
```

The app will be available at:

```
http://localhost:5173
```

---

## 7. API Overview

### Auth
```
POST /auth/google
```

### Menu
```
GET    /api/menu
POST   /api/menu
PUT    /api/menu/:id
DELETE /api/menu/:id
```

### Inventory
```
GET /api/inventory
POST /api/inventory
GET /api/manager/getInventoryMovement
```

### Staff
```
GET    /api/staff
POST   /api/staff
PUT    /api/staff/:id
DELETE /api/staff/:id
```

### Feedback
```
GET  /api/manager/reviews
POST /api/feedback
```

---

## 8. Database Schema

Tables include:

| Category | Tables |
|---------|--------|
| Menu & Inventory | `menuitem`, `inventory`, `recipe`, `topping` |
| Orders | `"Order"`, `orderitem`, `orderitem_topping` |
| People | `employee`, `customer` |
| Logging & Analytics | `feedback`, `menu_audit`, `z_report_log` |

Each table includes primary keys, foreign keys, and constraints for data integrity.

---

## 9. Project Structure

```
client/
  src/
    pages/
    components/
    services/
    styles/
    App.jsx

server/
  routes/
  controllers/
  db/
  middleware/
  server.js

docs/
  README.md
```

---

## 10. Testing

The project includes:

- Manual UI testing across user roles  
- Endpoint testing via Postman  
- Workflow testing for order creation, inventory deduction, and staff permissions  

Future work may add automated testing with **Jest** and **React Testing Library**.

---

## 11. Contributors

**Team 21 – Fall 2025**  
*CSCE 331 — Texas A&M University*

- Aarya Bookseller  
- Aldo Avila  
- Henry Hoover  
- Suhas Guddeti  
- Jack Lao  
