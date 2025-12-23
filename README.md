# Blog Platform

A modern, full-stack blog platform built with React and Flask, featuring user authentication, post management, social interactions, and a beautiful responsive design.

## 🌟 Features

### User Management
- User registration and login
- JWT-based authentication
- Profile management and editing
- User roles (regular users and admins)

### Blog Functionality
- Create, read, update, and delete blog posts
- Rich text content support
- Post visibility controls (public/private)
- Post categorization and tagging
- Search functionality

### Social Features
- Follow/unfollow users
- Like and dislike posts
- Bookmark posts for later reading
- Comment system on posts
- User messaging system

### Admin Panel
- User management
- Content moderation
- Analytics and statistics
- System administration tools

### UI/UX
- Modern, responsive design
- Dark/Light theme support
- Smooth animations and transitions
- Mobile-first approach
- Accessible interface

## 🛠 Tech Stack

### Frontend
- **React** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **React Router** - Client-side routing
- **Context API** - State management

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - ORM for database operations
- **Flask-JWT-Extended** - JWT authentication
- **SQLite** - Database (development)
- **Werkzeug** - Password hashing

### Development Tools
- **Create React App** - Frontend build tool
- **npm** - Package management
- **pip** - Python package management

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- Python (v3.8 or higher)
- pip (Python package manager)
- npm (Node package manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog-platform
   ```

2. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   python run.py
   ```
   The backend will start on `http://127.0.0.1:5000`

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   The frontend will start on `http://localhost:3000`

### Database Setup

The application uses SQLite for development. The database file will be created automatically when you first run the backend.

To populate with sample data:
```bash
cd backend
python scripts/populate_sample_data.py
```

## 📖 Usage

### User Registration & Login
1. Visit the application
2. Click "Register" to create a new account
3. Fill in your details and submit
4. Login with your credentials

### Creating Posts
1. Login to your account
2. Click "Write" in the navigation
3. Fill in the post title and content
4. Choose visibility (public/private)
5. Publish your post

### Interacting with Content
- **Like/Dislike**: Click the heart icon on posts
- **Bookmark**: Click the bookmark icon to save posts
- **Follow Users**: Visit user profiles and click "Follow"
- **Comment**: Click on a post to view and add comments

### Profile Management
1. Click your avatar in the top-right corner
2. Select "Profile" from the dropdown
3. Edit your username and email
4. Save changes

## 🔌 API Endpoints

### Authentication
- `POST /register` - User registration
- `POST /login` - User login
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile

### Posts
- `GET /posts` - Get all posts
- `POST /posts` - Create new post
- `GET /posts/{id}` - Get specific post
- `PUT /posts/{id}` - Update post
- `DELETE /posts/{id}` - Delete post
- `POST /posts/{id}/like` - Like post
- `POST /posts/{id}/dislike` - Dislike post

### Social Features
- `POST /users/{username}/follow` - Follow user
- `POST /users/{username}/unfollow` - Unfollow user
- `POST /bookmarks/posts/{id}/bookmark` - Bookmark post
- `POST /bookmarks/posts/{id}/unbookmark` - Remove bookmark
- `POST /posts/{id}/comments` - Add comment

## 📁 Project Structure

```
blog-platform/
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   └── extensions.py    # Flask extensions
│   ├── scripts/             # Utility scripts
│   ├── requirements.txt     # Python dependencies
│   └── run.py              # Application entry point
├── frontend/
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── App.js          # Main app component
│   └── package.json        # Node dependencies
└── README.md
```

## 🎨 Design System

The application uses a consistent design system with:
- **Colors**: Blue/purple gradient theme with dark mode support
- **Typography**: Clean, readable fonts with proper hierarchy
- **Spacing**: Consistent spacing using Tailwind's spacing scale
- **Components**: Reusable UI components with consistent styling
- **Icons**: Lucide React icons for consistent iconography

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with Werkzeug
- Input validation and sanitization
- CORS protection
- SQL injection prevention through SQLAlchemy

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React and Flask communities
- Tailwind CSS for the amazing utility-first approach
- Lucide for beautiful icons
- All contributors and users

---

**Happy blogging! 📝✨**