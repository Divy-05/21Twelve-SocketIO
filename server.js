import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/userroutes.js';
import { addUser, removeUser, getUserSocket } from './utils/socketUsers.js';

dotenv.config(); 

const app = express();
const server = http.createServer(app);  
const io = new Server(server, {
  cors: {
    origin: '*',  
  },
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(express.urlencoded({ extended: true }));

app.use('/auth', authRoutes); 

connectDB();

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log('New user connected: ' + socket.id);

  // When a user logs in, add their userId and socketId to the users list
  socket.on('add_user', (userId) => {
    addUser(userId, socket.id);
    console.log('User added: ', userId);
  });

  // When a user sends a message, forward the message to the receiver's socket
  socket.on('send_message', ({ senderId, receiverId, message }) => {
    const receiverSocketId = getUserSocket(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_message', { senderId, message });
    } else {
      console.log('Receiver is offline!');
    }
  });

  // When the user disconnects, remove them from the users list
  socket.on('disconnect', () => {
    removeUser(socket.id);
    console.log('User disconnected: ' + socket.id);
  });
});

// Start the server
server.listen(process.env.PORT || 5000, () => {
  console.log('Server running on port', process.env.PORT || 5000);
});
