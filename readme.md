# Placement Tracker

A MERN Stack web application designed to help students organize, manage, and track their placement applications in one place.

## About the Project

Placement Tracker helps students maintain a record of the companies they apply to, monitor application progress, and manage their placement journey efficiently.

## Tech Stack

- **Frontend:** React.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Development Tools:** Visual Studio Code, Git, GitHub, Code0

## Key Features

- Add and manage placement application details.
- Track application status.
- Search applications by company and role.
- Filter applications by status.
- Update application information.
- Delete applications with confirmation.
- Store application data using MongoDB.
- Responsive and user-friendly dashboard.

*Verify each feature against the final submitted code before submission.*

## Project Structure

```text
Placementtracker/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── docs/
│   ├── screenshots/
│   └── assessment-evidence.md
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sirisampathb/Placementtracker.git
cd Placementtracker
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Start the frontend

```bash
npm run dev
```

### 4. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Never upload your `.env` file or database credentials to GitHub.

### 6. Start the backend

```bash
npm run dev
```

Use the actual scripts defined in your `package.json` files if they differ from these commands.

## Application Workflow

1. Open the Placement Tracker application.
2. Enter placement application details.
3. Save the application.
4. View and search saved applications.
5. Update application status when progress changes.
6. Filter applications to review placement progress.

## Database

MongoDB is used to store placement application information. Configure your MongoDB connection string through environment variables.

## Development and AI Tool Usage

Visual Studio Code and Code0 were used during development and debugging.

Code0 activities should be documented with genuine development evidence, including:
- Feature implementation.
- Debugging and error resolution.
- Code review and improvements.
- Testing and verification.

## Future Enhancements

- Student authentication and profiles.
- Placement analytics and charts.
- Application deadline reminders.
- Resume management.
- Export application reports.

## Author

**Siri Sampath Bommisetty**

## Repository

[Placement Tracker – GitHub](https://github.com/sirisampathb/Placementtracker)

---

Developed as part of the Frigga Cloud Software Developer Intern assessment.
