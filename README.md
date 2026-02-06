# Service Provider Management System

A full-stack web application for managing service providers, customers, bookings, and payments. Built with Spring Boot backend and React frontend.

## 🚀 Features

- **User Management**: Admin, Service Provider, and Customer roles
- **Service Catalog**: Manage available services
- **Booking System**: Customers can book services, providers can assign prices
- **Payment Processing**: Secure payment handling with multiple payment methods
- **Report Generation**: PDF reports for service providers with booking analytics
- **Dashboard Analytics**: Real-time statistics and insights
- **Responsive Design**: Modern UI with dark mode support

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Backend Requirements
- **Java JDK 17 or higher** - [Download](https://www.oracle.com/java/technologies/downloads/)
- **Maven 3.6+** - [Download](https://maven.apache.org/download.cgi)
- **MySQL 8.0+** - [Download](https://dev.mysql.com/downloads/mysql/)

### Frontend Requirements
- **Node.js 16+ and npm** - [Download](https://nodejs.org/)

## 🛠️ Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ServiceProvider
```

You should now have two main directories:
- `backend/` - Spring Boot application
- `frontend/` - React application

---

## 🗄️ Backend Installation & Configuration

### Step 2: Install Java and Maven

Ensure you have the required tools installed:

**Check Java version:**
```bash
java -version
# Should show Java 17 or higher
```

**Check Maven version:**
```bash
mvn -version
# Should show Maven 3.6 or higher
```

If not installed, download from:
- Java: https://www.oracle.com/java/technologies/downloads/
- Maven: https://maven.apache.org/download.cgi

### Step 3: Install and Configure MySQL

1. **Install MySQL 8.0+** from https://dev.mysql.com/downloads/mysql/

2. **Start MySQL Server**
   - Windows: MySQL should start automatically, or use MySQL Workbench
   - Mac: `brew services start mysql`
   - Linux: `sudo systemctl start mysql`

3. **Create Database**

   Open MySQL command line or MySQL Workbench and run:
   ```sql
   CREATE DATABASE service_provider_db;
   ```

4. **Verify Database Creation**
   ```sql
   SHOW DATABASES;
   # You should see 'service_provider_db' in the list
   ```

### Step 4: Configure Backend Application

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Configure Database Connection**

   Open `src/main/resources/application.properties` and update:
   ```properties
   # Database Configuration
   spring.datasource.url=jdbc:mysql://localhost:3306/service_provider_db
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   
   # Replace 'your_mysql_password' with your actual MySQL password
   ```

3. **Review Other Configuration (Optional)**
   ```properties
   # Server Port (default: 8080)
   server.port=8080
   
   # JWT Secret (already configured, change if needed)
   jwt.secret=your-secret-key-here
   
   # Hibernate Settings (already configured)
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   ```

### Step 5: Install Backend Dependencies

Run Maven to download all dependencies:

```bash
mvn clean install
```

This will:
- Download all required Java libraries
- Compile the project
- Run tests (if any)
- Create a JAR file in `target/` directory

**Expected output:** `BUILD SUCCESS`

### Step 6: Run the Backend Server

Start the Spring Boot application:

```bash
mvn spring-boot:run
```

**What happens on first run:**
- Creates all database tables automatically (via Hibernate)
- Initializes default data:
  - Admin account
  - Sample service providers
  - Sample customers
  - Sample services (Plumbing, Electrical, Carpentry, etc.)

**Success indicators:**
- You should see: `Started ServiceProviderSystemApplication in X seconds`
- Server running on: **http://localhost:8080**
- No error messages in console

**Test the backend:**
Open browser and visit: http://localhost:8080/services
- You should see a JSON response with sample services

---

## 🎨 Frontend Installation & Configuration

### Step 7: Install Node.js and npm

**Check Node.js version:**
```bash
node -v
# Should show v16 or higher
```

**Check npm version:**
```bash
npm -v
# Should show v8 or higher
```

If not installed, download from: https://nodejs.org/

### Step 8: Configure Frontend

1. **Open a NEW terminal** (keep backend running in the first terminal)

2. **Navigate to frontend directory:**
   ```bash
   cd frontend
   # If you're in the backend directory: cd ../frontend
   ```

3. **Review Configuration (Optional)**

   The frontend is already configured to connect to `http://localhost:8080`
   
   If you changed the backend port, update API calls in the code:
   - Files to update: All files in `src/pages/` that use `axios.get/post/put/delete`
   - Change `http://localhost:8080` to your custom port

### Step 9: Install Frontend Dependencies

Install all npm packages:

```bash
npm install
```

This will:
- Download all required Node.js packages
- Create `node_modules/` folder
- Install React, Vite, Axios, Recharts, jsPDF, Lucide icons, etc.

**Expected output:** 
- `added XXX packages`
- No error messages

**Time:** Usually takes 1-3 minutes depending on internet speed

### Step 10: Run the Frontend Development Server

Start the Vite development server:

```bash
npm run dev
```

**Success indicators:**
- You should see: `VITE vX.X.X ready in XXX ms`
- Server running on: **http://localhost:5173**
- Message: `➜ Local: http://localhost:5173/`

**Access the application:**
Open your browser and go to: **http://localhost:5173**

---

## ✅ Verification Checklist

After completing all steps, verify everything is working:

- [ ] Backend running on http://localhost:8080
- [ ] Frontend running on http://localhost:5173
- [ ] Can access login page in browser
- [ ] Database `service_provider_db` exists in MySQL
- [ ] No error messages in backend terminal
- [ ] No error messages in frontend terminal

### Test the Application

1. **Open browser:** http://localhost:5173
2. **Login with admin credentials:**
   - Email: `admin@example.com`
   - Password: `admin123`
3. **You should see the Admin Dashboard**

If everything works, you're all set! 🎉

## 🔐 Default Login Credentials

After the first run, you can log in with these default accounts:

### Admin Account
- **Email**: `admin@example.com`
- **Password**: `admin123`

### Service Provider Account
- **Email**: `provider@example.com`
- **Password**: `provider123`

### Customer Account
- **Email**: `customer@example.com`
- **Password**: `customer123`

## 📁 Project Structure

```
ServiceProvider/
├── backend/                    # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/serviceprovider/
│   │   │   │       ├── config/          # Security, CORS, Data Initialization
│   │   │   │       ├── controller/      # REST API Controllers
│   │   │   │       ├── dto/             # Data Transfer Objects
│   │   │   │       ├── entity/          # JPA Entities
│   │   │   │       ├── repository/      # Database Repositories
│   │   │   │       ├── security/        # JWT & Security
│   │   │   │       └── service/         # Business Logic
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   ├── pom.xml                 # Maven Dependencies
│   └── .gitignore
│
├── frontend/                   # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable Components
│   │   ├── context/            # React Context (Auth, Theme)
│   │   ├── pages/              # Page Components
│   │   ├── App.jsx             # Main App Component
│   │   └── main.jsx            # Entry Point
│   ├── package.json            # npm Dependencies
│   ├── vite.config.js          # Vite Configuration
│   └── .gitignore
│
├── .gitignore
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - User login

### Bookings
- `GET /bookings` - Get all bookings
- `POST /bookings` - Create booking
- `PUT /bookings/{id}` - Update booking
- `DELETE /bookings/{id}` - Delete booking

### Providers
- `GET /providers` - Get all providers
- `GET /providers/me` - Get current provider
- `GET /providers/report` - Generate booking report

### Services
- `GET /services` - Get all services
- `POST /services` - Create service (Admin only)
- `PUT /services/{id}` - Update service (Admin only)
- `DELETE /services/{id}` - Delete service (Admin only)

### Payments
- `GET /payments` - Get all payments
- `POST /payments` - Create payment

## 🎨 Tech Stack

### Backend
- **Framework**: Spring Boot 3.x
- **Security**: Spring Security + JWT
- **Database**: MySQL with JPA/Hibernate
- **Build Tool**: Maven
- **Java Version**: 17+

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Charts**: Recharts
- **PDF Generation**: jsPDF
- **Styling**: CSS with CSS Variables

## 🚦 Running in Production

### Backend

Build the production JAR:

```bash
cd backend
mvn clean package
```

Run the JAR:

```bash
java -jar target/service-provider-system-0.0.1-SNAPSHOT.jar
```

### Frontend

Build for production:

```bash
cd frontend
npm run build
```

The production files will be in the `dist/` folder. Deploy to any static hosting service (Netlify, Vercel, etc.)

## 🐛 Troubleshooting

### Backend Issues

**Port 8080 already in use:**
```bash
# Change port in application.properties
server.port=8081
```

**Database connection failed:**
- Verify MySQL is running
- Check credentials in `application.properties`
- Ensure database `service_provider_db` exists

### Frontend Issues

**Port 5173 already in use:**
```bash
# Vite will automatically use the next available port
# Or specify a different port in vite.config.js
```

**API connection refused:**
- Ensure backend is running on http://localhost:8080
- Check CORS configuration in backend

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributors

- Your Name - Initial work

## 📧 Support

For issues and questions, please open an issue in the repository.
