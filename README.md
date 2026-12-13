# SpendWise

SpendWise is a personal finance management web application designed for university students. It helps users track their income and expenses, manage monthly budgets, monitor spending habits, and organize savings goals.

## Features

- **Dashboard** — overview of balance, income, expenses, and recent transactions.
- **Transaction Management** — add, edit, delete, search, and filter transactions.
- **Budget Tracking** — create and monitor monthly budgets by category.
- **Savings Goals** — set financial goals and track progress.
- **Profile & Settings** — manage user preferences and application settings.
- **Responsive Design** — optimized for desktop, tablet, and mobile devices.
- **Local Storage** — stores application data in the browser.

## Tech Stack

- React
- JavaScript
- Vite
- CSS3
- React Router
- Browser Local Storage

## Project Structure

```text
SpendWise/
│
├── spendwise/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

*The structure above is illustrative. Some folders may differ depending on the final implementation.*

## Requirements

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS version recommended)
- npm (included with Node.js)
- Git (optional, for cloning the repository)

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Open the project directory

```bash
cd SpendWise/spendwise
```

If you cloned the repository directly into the `spendwise` directory, simply run:

```bash
cd spendwise
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Vite will display a local development URL in the terminal, usually:

```text
http://localhost:5173
```

Open this address in your browser to use SpendWise.

## Production Build

To create an optimized production build, run:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Data Storage

SpendWise uses the browser's Local Storage to persist application data.

- Data is stored locally in the browser.
- Data is not automatically synchronized between different browsers or devices.
- Clearing the browser's Local Storage will remove the saved application data.

## Notes

- This project is a frontend application.
- No backend server or external database is required to run the application.
- Use fictional data when testing the application.

---

**SpendWise — Take control of your money, one step at a time.**