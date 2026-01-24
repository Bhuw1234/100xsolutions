# 100xSolutions Backend API

This is the backend API for the 100xSolutions website, providing AI chatbot functionality and other services.

## Features

- AI chatbot with OpenAI integration
- User authentication and management
- Tools management system
- RESTful API endpoints
- Rate limiting and security middleware

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- OpenAI API key

## Installation

1. Clone the repository:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
- `MONGODB_URI`: Your MongoDB connection string
- `OPENAI_API_KEY`: Your OpenAI API key
- `JWT_SECRET`: Secret key for JWT tokens

4. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Chatbot
- `POST /api/chat/chat` - Send message to AI chatbot
- `GET /api/chat/history` - Get chat history
- `DELETE /api/chat/history` - Clear chat history

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Tools
- `GET /api/tools` - Get all tools (with optional category and search)
- `GET /api/tools/:id` - Get specific tool
- `GET /api/tools/category/:category` - Get tools by category
- `POST /api/tools/:id/feedback` - Submit tool feedback
- `GET /api/tools/popular` - Get popular tools
- `GET /api/tools/trending` - Get trending tools

### Health Check
- `GET /health` - Health check endpoint

## Project Structure

```
backend/
├── routes/
│   ├── chatbot.js
│   ├── users.js
│   └── tools.js
├── server.js
├── package.json
└── .env.example
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | Environment mode (development/production) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `OPENAI_API_KEY` | OpenAI API key |
| `EMAIL_HOST` | Email SMTP host |
| `EMAIL_PORT` | Email SMTP port |
| `EMAIL_USER` | Email username |
| `EMAIL_PASS` | Email password |

## Development

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Production Deployment

1. Set `NODE_ENV` to `production`
2. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name "100xsolutions-api"
```

3. Set up reverse proxy with Nginx if needed

## License

MIT