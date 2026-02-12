# MyCraft - HTML/CSS/JS + Python/Flask Setup Guide

## New Stack

**Frontend**: HTML, CSS, JavaScript (Vanilla)
**Backend**: Python (Flask)
**Database**: PostgreSQL
**AI**: OpenAI API

---

## Installation & Setup

### Step 1: Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Setup PostgreSQL Database

```bash
# Create database
psycopg2 -U postgres
CREATE DATABASE mycraft;
CREATE USER mycraft_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE mycraft TO mycraft_user;

# Create tables
psql -U mycraft_user -d mycraft

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    base_price DECIMAL(10, 2) NOT NULL,
    image TEXT,
    description TEXT,
    customization_options JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL,
    customizations JSONB,
    price DECIMAL(10, 2) NOT NULL
);

CREATE TABLE ai_chat_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    conversation_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE design_suggestions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    product_type VARCHAR(100),
    suggestion TEXT NOT NULL,
    design_specs JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Step 3: Configure Environment Variables

Create `.env` file in backend directory:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=mycraft_user
DB_PASSWORD=secure_password
DB_NAME=mycraft
JWT_SECRET=your-secret-key-here
OPENAI_API_KEY=your-api-key-here
FLASK_ENV=development
```

### Step 4: Start Backend Server

```bash
cd backend
python app.py
# Server running on http://localhost:5000
```

### Step 5: Open Frontend

Simply open `frontend/index.html` in your browser or serve it:

```bash
# Using Python's built-in server
cd frontend
python -m http.server 8000
# Visit http://localhost:8000
```

---

## Project Structure

```
MyCraft/
├── frontend/
│   ├── index.html          # Main HTML
│   ├── styles.css          # All styling
│   └── script.js           # All JavaScript logic
│
├── backend/
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   ├── .env                # Environment variables
│   └── uploads/            # Uploaded files
│
└── database/
    └── schema.sql          # Database schema
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products

### Orders
- `POST /api/orders` - Create order

### AI Bot
- `POST /api/ai/chat` - Chat with AI
- `GET /api/ai/chat-history` - Get chat history
- `GET /api/ai/suggestions/<type>` - Get design suggestions
- `POST /api/ai/create-design` - Create custom design

### Files
- `POST /api/upload` - Upload image

---

## Features

✅ Product browsing and filtering
✅ Product customization
✅ Shopping cart
✅ Order checkout
✅ User authentication
✅ AI-powered design assistant
✅ Design suggestions
✅ Chat history
✅ Responsive design
✅ No build tools required (vanilla JS)
✅ Lightweight and fast

---

## Advantages of This Stack

### HTML/CSS/JavaScript Frontend
- ✅ No build process needed
- ✅ Simple to modify and understand
- ✅ Lightweight (no React overhead)
- ✅ Works without Node.js
- ✅ Quick loading
- ✅ Easy to deploy

### Python/Flask Backend
- ✅ Simple and readable code
- ✅ Great for data processing
- ✅ Easy integration with AI
- ✅ Excellent PostgreSQL support
- ✅ Lightweight
- ✅ Good for startups

### PostgreSQL
- ✅ Reliable and robust
- ✅ Great for structured data
- ✅ JSON support for flexible data
- ✅ ACID compliance

---

## Development Tips

1. **Hot Reload Frontend**: Open `index.html` and refresh browser on changes
2. **Restart Backend**: When changing Python code, stop and restart `python app.py`
3. **Check API**: Test endpoints with Postman or curl
4. **Debug Frontend**: Use browser console (F12)
5. **Debug Backend**: Check terminal output from Flask

---

## Deployment

### Frontend
- Host on Netlify, Vercel, or any static hosting
- Simply upload the frontend folder

### Backend
- Host on Heroku, AWS, Railway, or DigitalOcean
- Install dependencies: `pip install -r requirements.txt`
- Run: `python app.py`

### Database
- Use AWS RDS, Heroku PostgreSQL, or DigitalOcean
- Update `.env` with production credentials

---

## Troubleshooting

**"ModuleNotFoundError: No module named 'flask'"**
```bash
pip install -r requirements.txt
```

**"CORS Error"**
- Make sure Flask-CORS is installed and enabled
- Frontend and backend must be on different ports

**"Database connection refused"**
- Check PostgreSQL is running
- Verify credentials in `.env`
- Ensure database exists

**"OpenAI API not working"**
- Get API key from https://platform.openai.com/api-keys
- Add to `.env`: `OPENAI_API_KEY=sk-...`
- Check if you have API credits

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Setup PostgreSQL
3. ✅ Configure environment
4. ✅ Start backend
5. ✅ Open frontend
6. ✅ Test features
7. ✅ Deploy

---

**Status**: Ready to use! ✨
