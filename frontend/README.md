# Secure Anonymous Voting System - Frontend

## Overview

React frontend for the Secure Anonymous Voting System. Built with Vite, React Router, and Axios.

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── api.js          # Axios API client
│   ├── components/
│   │   └── Navbar.jsx       # Navigation component
│   ├── pages/
│   │   ├── Landing.jsx      # Home page
│   │   ├── Register.jsx    # Voter registration
│   │   ├── Login.jsx        # Voter login
│   │   ├── Vote.jsx         # Voting interface
│   │   ├── Receipt.jsx      # Vote receipt
│   │   ├── Audit.jsx        # Public audit dashboard
│   │   └── Admin.jsx        # Admin panel
│   ├── App.jsx              # Main app component with routing
│   └── main.jsx             # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Features

- **Landing Page**: System overview and navigation
- **Registration**: Aadhaar + biometric verification, secret key issuance
- **Login**: Eligibility verification without identity linking
- **Voting**: Secret key-based anonymous voting
- **Receipt**: Vote receipt with Merkle proof and anti-coercion feature
- **Public Audit**: Transparent election results and verification
- **Admin Panel**: Election creation and management

## API Configuration

The API base URL is set in `src/api/api.js`. Default is `http://localhost:8000`.

Make sure the backend is running before starting the frontend.

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.
