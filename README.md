# RUPSHA — Luxury Saree Collection

![RUPSHA Banner](frontend/public/rupsha-banner.png)

<p align="center">
  <strong>Elegance Woven in Every Thread.</strong>
</p>

<p align="center">
  A premium saree e-commerce platform designed to bring timeless elegance and a seamless online shopping experience together.
</p>

---

## About RUPSHA

**RUPSHA** is a luxury saree e-commerce website created to showcase traditional elegance through a modern digital shopping experience.

The platform focuses on premium product presentation, smooth navigation, responsive design, and a convenient shopping journey — from exploring collections to completing checkout.

## Features

- Premium luxury-inspired user interface
- Responsive design for desktop, tablet, and mobile
- Saree collection and product browsing
- Product details and shopping experience
- Cart and checkout functionality
- Demo payment flow
- Backend API integration
- Database connectivity
- Smooth animations and scrolling interactions

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- GSAP
- Lenis
- Python

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB

## Project Structure

```text
RUPSHA/
│
├── frontend/       # Next.js frontend application
│
├── server/         # Backend API and database integration
│
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Setup the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory and configure your database connection and required environment variables.

Start the backend using the development script configured in `server/package.json`.

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env.local` inside the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## Payment Information

RUPSHA currently includes a demonstration payment flow for testing the checkout experience.

It is not a live payment gateway integration. A verified payment provider must be integrated before accepting real customer payments.

## Project Goals

RUPSHA aims to combine the beauty of traditional saree collections with the convenience of modern e-commerce technology.

The project demonstrates full-stack web development, frontend engineering, backend integration, and responsive UI development.

---

<p align="center">
  <strong>RUPSHA</strong><br/>
  Elegance Woven in Every Thread.
</p>