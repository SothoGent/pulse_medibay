Pulse Medibay – Centralized Medical Bay
A full-stack Next.js application connecting patients, doctors, and pharmacies in a unified grid. Real‑time stock visibility, e‑prescriptions, price comparison, and medical‑aid claims – all designed for the Zimbabwean healthcare ecosystem.

📋 Table of Contents
Features

Tech Stack

Prerequisites

Installation

Environment Variables

Database Setup

Seeding the Database

Running the App

Demo Accounts

Project Structure

Troubleshooting

✨ Features
Patient Portal
View active prescriptions, compare pharmacy prices, reserve medication, track orders, log medication intake, and book appointments.

Doctor Portal
Issue signed e‑prescriptions, manage patients, view appointment schedules, and access prescription history.

Pharmacy Portal
Manage inventory and pricing, view and update fulfilment queue, process orders, and track dispensing.

Medical Aid Integration
Automatic claims adjudication (simulated) based on patient’s medical aid provider.

Responsive UI with Light/Dark Mode
Fully themed interface using Tailwind CSS and next‑themes.

🛠️ Tech Stack
Framework: Next.js 16 (App Router, Turbopack)

Language: TypeScript

Database: PostgreSQL (native or Docker)

ORM: Drizzle ORM

Styling: Tailwind CSS 4

UI Components: React 19

Maps: Leaflet / React Leaflet

Authentication: Cookie‑based sessions with scrypt hashing

📦 Prerequisites
Before you begin, ensure you have the following installed:

Node.js (v20 or higher) – Download

npm (comes with Node.js)

PostgreSQL (v14+) – either:

Native installation (recommended for Windows) – Download

Docker (optional) – Download

Git (optional, for cloning)

🚀 Installation
Clone the repository (or extract the project archive):

bash
git clone <repository-url>
cd pulse_medibay
Install all dependencies:

bash
npm install
🔐 Environment Variables
Create a .env.local file in the project root with the following content:

env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/app_db
Username: postgres (default superuser)

Password: postgres (you can change this; update the URL accordingly)

Host: localhost

Port: the port your PostgreSQL instance is running on (commonly 5432 or 5433)

Database: app_db (you’ll create this in the next step)

Tip: If your PostgreSQL uses a different password, replace the password in the URL.

💾 Database Setup
Option A: Native PostgreSQL (Windows)
Start PostgreSQL
Ensure the PostgreSQL service is running. You can check via services.msc or Task Manager.

Create the database
Open a command prompt and run:

bash
psql -U postgres -h localhost -p 5433 -c "CREATE DATABASE app_db;"
Replace 5433 with your actual port if different.
If psql is not recognized, add its bin folder to your system PATH (typically C:\Program Files\PostgreSQL\16\bin).

Verify
You can list databases with:

bash
psql -U postgres -h localhost -p 5433 -l
app_db should appear in the list.

Option B: Docker
If you prefer Docker, run a PostgreSQL container:

bash
docker run --name pulse_medibay_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=app_db \
  -p 5433:5432 \
  -d postgres:latest
This maps container port 5432 to host port 5433. Update your DATABASE_URL accordingly if you use a different port.

Option C: Cloud PostgreSQL (e.g., Neon)
Create a free PostgreSQL instance on Neon or Supabase, copy the connection string, and paste it as your DATABASE_URL in .env.local.

🌱 Seeding the Database
The seed script populates:

Drug catalog (~25 common medications)

Demo users (patients, doctors, pharmacies)

Inventory for each pharmacy (random stock and prices)

Sample prescriptions with multiple items

Run the seed:

bash
npm run seed
You should see output like:

text
Clearing existing seed data...
Seeding drugs...
  25 drugs
Seeding users...
  8 users created
Seeding inventory...
  Inventory seeded
Seeding sample prescriptions...
✅ Seed complete!
▶️ Running the App
Start the development server:

bash
npm run dev
The app will be available at:

Local: http://localhost:3000

Network: http://172.31.96.1:3000 (or your local IP)

👥 Demo Accounts
After seeding, you can log in with these credentials (password for all is password):

Role	Email	Special Notes
Patient	patient@demo.com	Has 2 active prescriptions, medical aid: CIMAS
Patient2	patient2@demo.com	PSMAS medical aid
Doctor	doctor@demo.com	General Practice, license MCZ-2094
Doctor2	doctor2@demo.com	Cardiologist
Pharmacy	pharmacy@demo.com	Greenwood Pharmacy (Harare)
Pharmacy	avondale@demo.com	Avondale Chemist
Pharmacy	cbdmed@demo.com	CBD Med Centre
Pharmacy	byopharm@demo.com	Byo Wellness (Bulawayo)
Use these to explore the full functionality from each perspective.

📁 Project Structure
text
pulse_medibay/
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # API routes (auth, prescriptions, orders, etc.)
│   │   ├── dashboard/     # Protected dashboard pages
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   └── globals.css    # Global styles with Tailwind
│   ├── components/        # Reusable UI components
│   ├── db/                # Drizzle schema and database client
│   ├── lib/               # Utilities (auth, validation, etc.)
│   └── types/             # TypeScript types
├── scripts/
│   └── seed.ts            # Database seeding script
├── .env.local             # Environment variables (not in version control)
├── drizzle.config.json    # Drizzle configuration
├── package.json           # Project manifest
├── tsconfig.json          # TypeScript configuration
└── README.md              # This file
🔧 Troubleshooting
DATABASE_URL is required when seeding
Ensure .env.local exists and contains DATABASE_URL=....

The seed script uses --env-file=.env.local, so the variable is available.

If you still get the error, check the file name and path.

package.json JSON parse error
A trailing comma or unquoted property may have broken the file.

Use the valid package.json content from the repository or the one provided in the setup instructions.

Validate with: node -p "JSON.parse(require('fs').readFileSync('package.json'))"

psql not recognized
Add PostgreSQL’s bin folder to your system PATH.

Or use the full path, e.g., "C:\Program Files\PostgreSQL\16\bin\psql".

Connection refused on port 5433
Verify PostgreSQL is running and listening on that port.

You can check with: netstat -ano | findstr 5433

If the port is busy, change the port in your .env.local and drizzle.config.json.

500 error on login
Confirm the users table exists (run npx drizzle-kit push or seed).

Ensure you’re using the correct email and password (case‑sensitive).

Check the server console for detailed error logs.

📝 Additional Notes
License Verification: The registration includes a mock doctor license check (format MCZ-12345). For production, replace with a real API call to the Medical and Dental Practitioners Council of Zimbabwe.

Medical Aid Claims: The app simulates automatic co‑pay calculation (approx. 20% patient share) – you can adjust the logic in the order API.

Leaflet Maps: Pharmacy locations are shown on a map; no API key is required as we use OpenStreetMap tiles.