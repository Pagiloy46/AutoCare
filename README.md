# AutoCare – Car Maintenance Management System

## 1. Project Overview

AutoCare is a web-based Car Maintenance Management System that allows users to manage their vehicles in one place.

The application provides a dashboard where users can view registered vehicles, add new vehicles, update vehicle information, delete vehicles and search through their vehicle collection.

The project was developed as a semester project.

## 2. Main Features

- Dashboard with vehicle statistics.
- Displaying all registered vehicles.
- Adding new vehicles.
- Editing existing vehicle information.
- Deleting vehicles.
- Searching vehicles by make and model.
- Persistent data storage using SQLite.
- REST API for vehicle management.

## 3. Technologies Used

### Backend
- Python 3.11
- FastAPI
- SQLAlchemy
- SQLite
- Uvicorn

### Frontend
- HTML5
- CSS3
- JavaScript

### Development Tools
- PyCharm / IntelliJ IDEA
- Git
- GitHub
- Swagger UI

## 4. System Architecture

The application follows a client-server architecture.

**Frontend:** HTML, CSS and JavaScript provide the user interface and communicate with the backend through HTTP requests.

**Backend:** FastAPI provides REST API endpoints and handles application logic.

**Database:** SQLite stores vehicle information persistently. SQLAlchemy is used for database operations.

Application data flow:

Frontend → REST API (FastAPI) → SQLAlchemy → SQLite Database

## 5. Project Structure

```text
AutoCare/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   └── car.py
│   │   ├── routes/
│   │   │   └── cars.py
│   │   ├── schemas/
│   │   │   └── car.py
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── autocare.db
│
├── frontend/
│   ├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

### Requirements

- Python 3.11
- Git
- A web browser

### Step 1. Clone the repository

```bash
git clone https://github.com/Pagiloy46/AutoCare.git
cd AutoCare
```

### Step 2. Create a virtual environment

Windows PowerShell:

```powershell
py -3.11 -m venv .venv
```

### Step 3. Install dependencies

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```

### Step 4. Start the backend

Run from the project root directory:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload
```

The API will be available at:

http://127.0.0.1:8000

### Step 5. Open the frontend

Open `frontend/index.html` using the IDE's built-in web server and launch it in a browser.

The frontend communicates with the backend running at `http://127.0.0.1:8000`.

The SQLite database tables are created automatically when the backend starts.

## 7. REST API Documentation

FastAPI provides interactive API documentation through Swagger UI.

**Swagger UI:**

http://127.0.0.1:8000/docs

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cars/` | Get all vehicles |
| POST | `/cars/` | Create a vehicle |
| GET | `/cars/{car_id}` | Get a vehicle by ID |
| PUT | `/cars/{car_id}` | Update a vehicle |
| DELETE | `/cars/{car_id}` | Delete a vehicle |

### Example: Create a Vehicle

POST `/cars/`

```json
{
  "make": "BMW",
  "model": "316i Touring",
  "year": 2004,
  "current_mileage": 277001,
  "fuel_type": "Petrol"
}
```

### Example: Get All Vehicles

GET `/cars/`

```json
[
  {
    "id": 1,
    "make": "BMW",
    "model": "316i Touring",
    "year": 2004,
    "current_mileage": 277001,
    "fuel_type": "Petrol"
  }
]
```

## 8. Screenshots

Screenshots of the application are stored in the `screenshots/` directory.

### Dashboard

![AutoCare Dashboard](screenshots/dashboard.png)

### Add Vehicle

![Add Vehicle](screenshots/add-vehicle.png)

## 9. Team Members and Contributions

### Team Member 1

**Name:** Yaroslav Zelinskyi  
**GitHub:** [@Pagiloy46](https://github.com/Pagiloy46)

Contributions:
- Project setup and architecture.
- Backend development using FastAPI.
- Database integration using SQLite and SQLAlchemy.
- Frontend development using HTML, CSS and JavaScript.
- Vehicle CRUD functionality.
- Frontend and backend integration.
- Application testing.

### Team Member 2

**Name:** [Add second team member's full name]  
**GitHub:** [Add GitHub username]

**Contributions:** [Describe the actual tasks completed by the second team member.]

## 10. Testing and Demonstration

The application was manually tested to verify its main functionality.

Verified operations:
- Retrieving the vehicle list.
- Retrieving a vehicle by ID.
- Creating a new vehicle.
- Updating vehicle information.
- Deleting a vehicle.
- Displaying updated information in the dashboard.

### Local Demonstration

The project can be demonstrated locally by following the installation and setup instructions in Section 6.

The backend API can be tested using Swagger UI at:

http://127.0.0.1:8000/docs

## 11. Screenshots

### Dashboard
![Dashboard](screenshots/Dashboard.png)

### Add Vehicle
![Add Vehicle](screenshots/AddVehicle.png)

### Swagger API
![Swagger API](screenshots/Swagger.png)

### GET Cars Response
![GET Cars Response](screenshots/GetCarsResponse.png)

## 12. Repository

GitHub Repository:

https://github.com/Pagiloy46/AutoCare

---

**AutoCare – Car Maintenance Management System**

Semester Project

