# Sweet Shop Management System

A full-stack web application for managing a sweet shop inventory with user authentication, role-based access control, and a modern React frontend.

## Features

### Backend (Node.js/Express)
- **User Authentication**: JWT-based authentication with registration and login
- **Role-Based Access Control**: Admin and regular user roles
- **RESTful API**: Complete CRUD operations for sweets management
- **Advanced Search**: Search sweets by name, category, and price range
- **Inventory Management**: Purchase and restock functionality
- **Database**: MongoDB with Mongoose ODM
- **Input Validation**: Express-validator for request validation
- **Test Coverage**: Comprehensive test suite using Jest and Supertest

### Frontend (React)
- **Modern UI**: Responsive design with gradient backgrounds and smooth animations
- **User Authentication**: Login and registration forms
- **Dashboard**: Beautiful grid layout displaying all sweets
- **Search & Filter**: Real-time search by name, category, and price range
- **Admin Panel**: Admin-only features for adding, editing, and deleting sweets
- **Purchase System**: Users can purchase sweets with quantity selection
- **Restock System**: Admins can restock inventory
- **Toast Notifications**: User-friendly feedback for all actions

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- bcryptjs for password hashing
- express-validator
- Jest & Supertest for testing

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- React Toastify for notifications
- Vite as build tool

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd sweet-shop-management
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/sweet-shop
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` to a strong, random string in production.

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Start MongoDB

Make sure MongoDB is running on your system. You can start it using:

```bash
mongod
```

Or if you have MongoDB installed as a service, it should start automatically.

### 5. Run the Application

#### Backend

```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:3001`

#### Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

## Running Tests

### Backend Tests

```bash
cd backend
npm test
```

For coverage report:

```bash
cd backend
npm run test:coverage
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Sweets (Protected - Requires Authentication)
- `GET /api/sweets` - Get all sweets
- `GET /api/sweets/search?name=&category=&minPrice=&maxPrice=` - Search sweets
- `POST /api/sweets` - Add a new sweet
- `PUT /api/sweets/:id` - Update a sweet
- `DELETE /api/sweets/:id` - Delete a sweet (Admin only)
- `POST /api/sweets/:id/purchase` - Purchase a sweet
- `POST /api/sweets/:id/restock` - Restock a sweet (Admin only)

### Health Check
- `GET /api/health` - Check API status

## User Roles

### Regular User
- View all sweets
- Search and filter sweets
- Purchase sweets

### Admin User
- All regular user privileges
- Add new sweets
- Edit existing sweets
- Delete sweets
- Restock inventory

### Creating an Admin User

**Option 1: Using the script (Recommended)**
```bash
cd backend
npm run create-admin
```

Or with custom credentials:
```bash
npm run create-admin admin@example.com adminname adminpassword
```

**Option 2: Manual MongoDB update**
After registering a regular user, update the role in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## Project Structure

```
sweet-shop-management/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth middleware
│   │   ├── __tests__/       # Test files
│   │   └── server.js        # Entry point
│   ├── package.json
│   └── jest.config.js
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context (Auth)
│   │   ├── services/        # API service
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Screenshots

### Login Page
![Login Page](screenshots/login.png)
*User login interface with email and password fields*

### Dashboard
![Dashboard](screenshots/dashboard.png)
*Main dashboard showing all available sweets in a grid layout*

### Add Sweet Modal
![Add Sweet](screenshots/add-sweet.png)
*Admin interface for adding new sweets to inventory*

### Search Functionality
![Search](screenshots/search.png)
*Advanced search with filters for name, category, and price range*

### Purchase Interface
![Purchase](screenshots/purchase.png)
*User interface for purchasing sweets with quantity selection*

*Note: Actual screenshots should be added to a `screenshots/` folder in the repository.*

## Development Workflow

### Test-Driven Development (TDD)
This project follows TDD principles:
1. **Red**: Write failing tests first
2. **Green**: Implement minimal code to pass tests
3. **Refactor**: Improve code while keeping tests green

All backend endpoints have corresponding test cases in `backend/src/__tests__/`.

### Git Commit Messages
Follow conventional commit format:
- `feat:` - New feature
- `fix:` - Bug fix
- `test:` - Adding or updating tests
- `docs:` - Documentation changes
- `refactor:` - Code refactoring

## Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Ensure MongoDB is accessible (MongoDB Atlas recommended for production)
3. Deploy to platforms like Heroku, Railway, or AWS

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to platforms like:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

Remember to update the API base URL in production.

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env` file
- Verify MongoDB is accessible on the specified port (default: 27017)

### CORS Issues
- Backend CORS is configured to allow requests from `localhost:3000`
- For production, update CORS settings in `backend/src/server.js`

### Authentication Issues
- Ensure JWT_SECRET is set in `.env`
- Check that tokens are being sent in Authorization header
- Verify token expiration (default: 7 days)

## Future Enhancements

- [ ] User profile management
- [ ] Order history tracking
- [ ] Shopping cart functionality
- [ ] Payment integration
- [ ] Email notifications
- [ ] Advanced analytics dashboard
- [ ] Bulk operations for admins
- [ ] Image upload for sweets
- [ ] Review and rating system

## License

This project is open source and available under the MIT License.

## Contributors

- [Your Name] - Initial work

---

## My AI Usage

### AI Tools Used
I utilized **GitHub Copilot** and **ChatGPT (GPT-4)** throughout the development of this project.

### How I Used AI

1. **Initial Project Structure & Boilerplate**
   - Used ChatGPT to brainstorm the overall architecture and folder structure
   - Asked for recommendations on technology stack combinations
   - Generated initial Express.js and React boilerplate code

2. **API Endpoint Design**
   - Consulted ChatGPT to design RESTful API endpoint structures
   - Used AI to generate validation rules for express-validator
   - Asked for best practices on JWT authentication implementation

3. **Test Case Generation**
   - Used GitHub Copilot to generate comprehensive test cases for API endpoints
   - Leveraged AI suggestions for edge cases and error scenarios
   - Used Copilot's autocomplete to speed up writing test assertions

4. **Frontend Component Development**
   - Used Copilot for React component boilerplate
   - Asked ChatGPT for modern UI/UX patterns and responsive design suggestions
   - Used AI to generate modal components and form handling logic

5. **Code Optimization & Debugging**
   - Used Copilot for code completion and refactoring suggestions
   - Asked ChatGPT to review code for potential bugs and security issues
   - Leveraged AI for error handling improvements

6. **Documentation**
   - Used ChatGPT to help structure the README.md
   - Asked AI to generate comprehensive API documentation format
   - Used AI suggestions for clear setup instructions

### Reflection on AI Usage

**Positive Impacts:**
- **Speed**: AI significantly accelerated development, especially for boilerplate code and repetitive patterns
- **Best Practices**: AI suggestions helped me follow industry best practices (SOLID principles, RESTful design, etc.)
- **Learning**: When AI suggested approaches I wasn't familiar with, I researched them, leading to better understanding
- **Comprehensive Testing**: AI helped generate comprehensive test cases I might have missed
- **Code Quality**: AI suggestions often led to cleaner, more maintainable code

**Challenges & Learnings:**
- **Understanding Before Using**: I always reviewed and understood AI-generated code before integrating it
- **Context Awareness**: Sometimes AI suggestions needed context-specific adjustments for our MongoDB models and business logic
- **Customization**: AI provided templates that required customization for our specific requirements (sweet categories, validation rules, etc.)
- **Debugging**: When AI-generated code had issues, debugging helped me understand the underlying concepts better

**Responsible Usage:**
- I reviewed all AI-generated code to ensure it aligned with project requirements
- I tested all code thoroughly before committing
- I customized and improved AI suggestions to match our specific needs
- I used AI as a tool to augment my work, not replace my problem-solving skills

**Interview Discussion Points:**
I'm prepared to discuss:
- How I balanced AI assistance with manual coding
- Specific instances where AI helped vs. where I coded manually
- How I ensured code quality and understanding despite AI assistance
- My thought process in selecting and adapting AI suggestions

---

**Commit Co-Author Format:**
```
Co-authored-by: GitHub Copilot <copilot@github.com>
Co-authored-by: ChatGPT <chatgpt@openai.com>
```

