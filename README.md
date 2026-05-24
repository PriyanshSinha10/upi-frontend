# UPI Payment Simulation — Frontend

A modern, premium React frontend for the UPI Payment Simulation app. Built with a dark fintech-inspired UI similar to CRED and PhonePe.

## Features

- JWT-based authentication — token stored and attached automatically to every request
- Protected routes — redirects to login if not authenticated
- Real-time wallet balance display
- Send money to any UPI ID instantly
- Quick top-up with preset amounts
- Full transaction history with sent/received indicators
- Clean dark premium UI

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 (Vite) |
| HTTP Client | Axios |
| Routing | React Router DOM |
| Notifications | React Toastify |
| Styling | Inline styles (no CSS framework) |

## Pages

- **Login** — Email and password authentication
- **Register** — Create account with auto UPI ID generation
- **Dashboard** — Balance card, send money, add money, transaction history

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm

### Steps

1. Clone the repository
```bash
git clone https://github.com/PriyanshSinha10/upi-frontend.git
cd upi-frontend
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

App runs on `http://localhost:5173`

Make sure the backend is running on `http://localhost:8080` before starting the frontend.

## Backend Repository
[upi-backend](https://github.com/PriyanshSinha10/upi-backend)
