# Hotel Shiv Ganga Retreat

A full-stack commercial hotel booking website built with the **MERN stack** for **Hotel Shiv Ganga Retreat**, Uttarakhand, India.

## Features

- Premium responsive hotel website with booking flow
- Room search, availability checking, and dynamic pricing
- Razorpay payment integration with server-side verification
- Booking confirmation with optional email notifications
- Admin dashboard (bookings, rooms, payments)
- SEO optimized with React Helmet Async, sitemap, and JSON-LD
- JWT authentication for admin access
- Contact form with MongoDB storage

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React, Vite, Tailwind CSS, Framer Motion        |
| Backend  | Node.js, Express.js                             |
| Database | MongoDB, Mongoose                               |
| Payments | Razorpay                                        |
| Auth     | JWT, bcrypt                                     |

## Project Structure

```
├── client/          # React frontend (Vite)
├── server/          # Express REST API
├── .env.example     # Environment variable template
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Environment Setup

```bash
cp .env.example server/.env
```

Edit `server/.env` with your MongoDB URI, JWT secret, Razorpay keys, and optional email/maps config.

Create `client/.env` (optional):

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_EMBED_URL=your_google_maps_embed_url
```

### 2. Install Dependencies

From the project root:

```bash
npm install
npm run install:all
```

### 3. Seed Database

```bash
npm run seed
```

This creates:
- 2 room types (AC Room, Non AC Room)
- Admin user (credentials from `.env`)

### 4. Run Development

From the project root, start **both** frontend and backend with one command:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/rooms                      | List rooms               |
| GET    | /api/rooms/:id                  | Room details             |
| POST   | /api/bookings                   | Create booking           |
| GET    | /api/bookings/availability/check| Check availability       |
| POST   | /api/payments/create-order      | Create Razorpay order    |
| POST   | /api/payments/verify            | Verify payment           |
| POST   | /api/contact                    | Submit contact form      |
| POST   | /api/auth/login                 | Admin login              |
| GET    | /api/admin/dashboard            | Dashboard stats          |

## Production Build

```bash
cd client && npm run build
cd ../server && npm start
```

Serve the `client/dist` folder via nginx or configure Express to serve static files.

## Editable Placeholders

Update these in `client/src/data/hotelInfo.js`:

- Phone number
- Email address
- WhatsApp number
- Full address
- Google Maps embed URL
- Social media links

## Security Notes

- Never commit `.env` files
- Razorpay secret key stays on the server only
- Payment signatures are verified server-side before confirming bookings
- Admin routes are protected with JWT + role-based authorization

## License

Private — Hotel Shiv Ganga Retreat
