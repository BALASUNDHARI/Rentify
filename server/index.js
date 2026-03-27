import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import http from 'http';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'DELETE'],
  },
});

const {
  MONGODB_URI,
  JWT_SECRET = 'rentify-dev-secret',
  PORT = 5000,
  CLIENT_ORIGIN = 'http://localhost:5173',
} = process.env;

if (!MONGODB_URI) {
  throw new Error('Missing MONGODB_URI in environment');
}

app.use(cors({ origin: CLIENT_ORIGIN, credentials: false }));
app.use(express.json());

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch((error) => {
    console.error('MongoDB connection failed', error);
    process.exit(1);
  });

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    image: { type: String, default: '' },
    category: { type: String, default: 'Other' },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    ownerEmail: { type: String, required: true },
    ownerAvatar: { type: String, default: '' },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const rentalSchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true },
    itemName: { type: String, required: true },
    itemImage: { type: String, default: '' },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    ownerEmail: { type: String, required: true },
    renterId: { type: String, required: true },
    renterName: { type: String, required: true },
    renterEmail: { type: String, default: '' },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    duration: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, default: 'pending' },
    rated: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const chatMessageSchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true },
    itemName: { type: String, required: true },
    itemImage: { type: String, default: '' },
    ownerId: { type: String, required: true },
    ownerEmail: { type: String, required: true },
    ownerName: { type: String, required: true },
    senderId: { type: String, required: true },
    senderEmail: { type: String, default: '' },
    senderName: { type: String, required: true },
    renterId: { type: String, required: true },
    renterEmail: { type: String, default: '' },
    renterName: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
const Item = mongoose.model('Item', itemSchema);
const Rental = mongoose.model('Rental', rentalSchema);
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

const createToken = (user) =>
  jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  email: user.email,
});

const authMiddleware = (request, response, next) => {
  const header = request.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return response.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const token = header.slice(7);
    request.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return response.status(401).json({ message: 'Invalid token' });
  }
};

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

app.post('/api/auth/signup', async (request, response) => {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({ message: 'Email and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return response.status(409).json({ message: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email: email.toLowerCase(), passwordHash });
    const token = createToken(user);

    response.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    response.status(500).json({ message: 'Failed to create account' });
  }
});

app.post('/api/auth/login', async (request, response) => {
  try {
    const { email, password } = request.body;

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password || '', user.passwordHash);
    if (!passwordMatches) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user);
    response.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    response.status(500).json({ message: 'Failed to login' });
  }
});

app.get('/api/items', async (_request, response) => {
  const items = await Item.find().sort({ createdAt: -1 }).lean();
  response.json(items.map((item) => ({ ...item, id: item._id.toString() })));
});

app.post('/api/items', authMiddleware, async (request, response) => {
  try {
    const item = await Item.create(request.body);
    response.status(201).json({ ...item.toObject(), id: item._id.toString() });
  } catch (error) {
    response.status(400).json({ message: 'Failed to create item' });
  }
});

app.get('/api/rentals', authMiddleware, async (_request, response) => {
  const rentals = await Rental.find().sort({ createdAt: -1 }).lean();
  response.json(rentals.map((rental) => ({ ...rental, id: rental._id.toString() })));
});

app.post('/api/rentals', authMiddleware, async (request, response) => {
  try {
    const rental = await Rental.create(request.body);
    response.status(201).json({ ...rental.toObject(), id: rental._id.toString() });
  } catch (error) {
    response.status(400).json({ message: 'Failed to create rental' });
  }
});

app.delete('/api/rentals/:id', authMiddleware, async (request, response) => {
  await Rental.findByIdAndDelete(request.params.id);
  response.status(204).send();
});

app.get('/api/messages/owner/:ownerId', authMiddleware, async (request, response) => {
  const messages = await ChatMessage.find({ ownerId: request.params.ownerId })
    .sort({ createdAt: -1 })
    .lean();

  response.json(messages.map((message) => ({ ...message, id: message._id.toString() })));
});

app.post('/api/messages', authMiddleware, async (request, response) => {
  try {
    const message = await ChatMessage.create(request.body);
    const payload = { ...message.toObject(), id: message._id.toString() };

    io.to(`owner:${payload.ownerId}`).emit('chat:message', payload);
    response.status(201).json(payload);
  } catch (error) {
    response.status(400).json({ message: 'Failed to save message' });
  }
});

io.on('connection', (socket) => {
  socket.on('owner:join', (ownerId) => {
    socket.join(`owner:${ownerId}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
