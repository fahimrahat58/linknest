# LinkNest 🔗

A full-stack URL shortener application with click analytics.

## Features

- Convert long URLs into short links
- Automatically generate unique short codes
- Redirect users to original URLs
- Track total clicks
- Copy short links
- Delete shortened links
- Validate submitted URLs
- Responsive dashboard

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Node.js
- Express.js
- MongoDB
- Mongoose

## Project Structure

- `linknest-client`: Next.js frontend
- `linknest-server`: Express backend

## Installation

### Backend

```bash
cd linknest-server
npm install
```

Create `.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
BASE_URL=http://localhost:5000
```

Run:

```bash
npm run dev
```

### Frontend

```bash
cd linknest-client
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Run:

```bash
npm run dev
```

Open http://localhost:3000

## API Endpoints

| Method | Endpoint       | Description              |
| ------ | -------------- | ------------------------ |
| GET    | /api/links     | Get all links            |
| POST   | /api/links     | Create short link        |
| GET    | /:shortCode    | Redirect to original URL |
| DELETE | /api/links/:id | Delete a link            |

## Future Improvements

- Custom short codes
- QR code generation
- User authentication
- Link expiration
- Daily click analytics
- Monthly click charts

## Author

Fahim Muntasir Rahat

GitHub: https://github.com/fahimrahat58

Portfolio: https://fahim58.vercel.app

---

Built as part of my Full Stack Development journey.
