import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/database';
import bookRoutes from './routes/bookRoutes';
import reservationRoutes from './routes/reservationRoutes';
import authRoutes from './routes/authRoutes'; // ✨ เพิ่มใหม่
import userRoutes from './routes/userRoutes'; // ✨ เพิ่มใหม่

dotenv.config();
connectDB();

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/books', bookRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/auth', authRoutes); // ✨ เพิ่มใหม่
app.use('/api/users', userRoutes); // ✨ เพิ่มใหม่

// Route หน้าแรก
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Library API with Authentication & Authorization',
    version: '3.0.0',
    status: 'Running',
    endpoints: {
      // Authentication
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      getMe: 'GET /api/auth/me [Private]',
      updateProfile: 'PUT /api/auth/updateprofile [Private]',
      changePassword: 'PUT /api/auth/changepassword [Private]',
      
      // Users (Admin only)
      getAllUsers: 'GET /api/users [Admin]',
      getUserById: 'GET /api/users/:id [Admin]',
      updateUser: 'PUT /api/users/:id [Admin]',
      deleteUser: 'DELETE /api/users/:id [Admin]',
      
      // Books
      getAllBooks: 'GET /api/books',
      getBookById: 'GET /api/books/:id',
      createBook: 'POST /api/books [Admin]',
      updateBook: 'PUT /api/books/:id [Admin]',
      deleteBook: 'DELETE /api/books/:id [Admin]',
      
      // Reservations
      getAllReservations: 'GET /api/reservations',
      getReservationById: 'GET /api/reservations/:id',
      getReservationsByEmail: 'GET /api/reservations/user/:email',
      createReservation: 'POST /api/reservations [Private]',
      cancelReservation: 'PUT /api/reservations/:id/cancel [Private]',
      deleteReservation: 'DELETE /api/reservations/:id [Admin]',
    },
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('========================================');
  console.log(`Server is running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
  console.log(`Auth: http://localhost:${PORT}/api/auth`);
  console.log(`Users: http://localhost:${PORT}/api/users`);
  console.log(`Books: http://localhost:${PORT}/api/books`);
  console.log(`Reservations: http://localhost:${PORT}/api/reservations`);
  console.log('========================================');
});
