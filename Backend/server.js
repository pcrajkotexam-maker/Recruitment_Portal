import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import defaultJobUpdates from './data/defaultJobUpdates.js';
import JobUpdate from './models/JobUpdate.js';
import createJobApplicationRoutes from './routes/jobApplicationRoutes.js';

const PORT = Number(process.env.PORT || 5000);
const COOKIE_NAME = 'admin_token';
const TOKEN_LIFETIME = 8 * 60 * 60 * 1000;
const allowedOrigins = (process.env.FRONTEND_ORIGIN ||
  'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
}
const cookieSameSite = process.env.COOKIE_SAME_SITE || 'strict';
const allowedColors = new Set([
  'header-rrb',
  'header-result',
  'header-call',
  'header-gsssb',
  'header-ojas',
  'header-pink',
  'header-red',
  'header-teal',
  'header-light-blue',
  'header-purple',
  'header-bmc',
]);

for (const name of ['MONGODB_URI', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'JWT_SECRET']) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

const app = express();
app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

function safeEqual(first, second) {
  const firstHash = crypto.createHash('sha256').update(first).digest();
  const secondHash = crypto.createHash('sha256').update(second).digest();
  return crypto.timingSafeEqual(firstHash, secondHash);
}

function requireAdmin(request, response, next) {
  const token = request.cookies[COOKIE_NAME];
  if (!token) {
    return response.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.sub !== process.env.ADMIN_USERNAME) {
      return response.status(401).json({ message: 'Unauthorized' });
    }
    return next();
  } catch {
    return response.status(401).json({ message: 'Unauthorized' });
  }
}

app.use('/api', createJobApplicationRoutes(requireAdmin));

function validLink(value) {
  if (value === '#') return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateUpdate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object.';
  }
  const fields = ['category', 'action', 'title', 'details', 'color', 'link'];
  for (const field of fields) {
    if (typeof body[field] !== 'string') {
      return `The ${field} field must be text.`;
    }
  }
  if (!body.category.trim() || !body.action.trim() || !body.title.trim()) {
    return 'Category, action, and title are required.';
  }
  if (body.category.length > 80 || body.action.length > 30 || body.title.length > 200 ||
      body.details.length > 2000 || body.link.length > 500) {
    return 'One or more fields exceed the allowed length.';
  }
  if (!allowedColors.has(body.color)) {
    return 'Choose a valid card color.';
  }
  if (!validLink(body.link)) {
    return 'Link must be an http(s) URL or #.';
  }
  if (typeof body.publishedAt !== 'string' || Number.isNaN(Date.parse(body.publishedAt))) {
    return 'Choose a valid published date.';
  }
  return '';
}

function toResponse(update) {
  return {
    id: update._id.toString(),
    category: update.category,
    action: update.action,
    title: update.title,
    details: update.details,
    color: update.color,
    link: update.link,
    publishedAt: update.publishedAt,
  };
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again later.' },
});

app.get('/api/updates', async (request, response, next) => {
  try {
    const updates = await JobUpdate.find()
      .sort({ publishedAt: -1, createdAt: -1, _id: -1 })
      .lean();
    response.json(updates.map(toResponse));
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/login', loginLimiter, (request, response) => {
  const username = typeof request.body.username === 'string' ? request.body.username : '';
  const password = typeof request.body.password === 'string' ? request.body.password : '';

  if (!safeEqual(username, process.env.ADMIN_USERNAME) ||
      !safeEqual(password, process.env.ADMIN_PASSWORD)) {
    return response.status(401).json({ message: 'Invalid username or password.' });
  }

  const token = jwt.sign(
    { sub: process.env.ADMIN_USERNAME },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
  response.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: cookieSameSite,
    secure: process.env.NODE_ENV === 'production' || cookieSameSite === 'none',
    maxAge: TOKEN_LIFETIME,
    path: '/',
  });
  return response.json({ authenticated: true });
});

app.get('/api/admin/session', requireAdmin, (request, response) => {
  response.json({ authenticated: true });
});

app.post('/api/admin/logout', (request, response) => {
  response.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: cookieSameSite,
    secure: process.env.NODE_ENV === 'production' || cookieSameSite === 'none',
    path: '/',
  });
  response.json({ authenticated: false });
});

app.post('/api/updates', requireAdmin, async (request, response, next) => {
  const validationError = validateUpdate(request.body);
  if (validationError) return response.status(400).json({ message: validationError });

  try {
    const update = await JobUpdate.create({
      ...request.body,
      category: request.body.category.trim(),
      action: request.body.action.trim(),
      title: request.body.title.trim(),
      details: request.body.details.trim(),
      link: request.body.link.trim(),
      publishedAt: new Date(request.body.publishedAt),
    });
    return response.status(201).json(toResponse(update));
  } catch (error) {
    return next(error);
  }
});

app.put('/api/updates/:id', requireAdmin, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid job update ID.' });
  }
  const validationError = validateUpdate(request.body);
  if (validationError) return response.status(400).json({ message: validationError });

  try {
    const update = await JobUpdate.findByIdAndUpdate(
      request.params.id,
      {
        ...request.body,
        category: request.body.category.trim(),
        action: request.body.action.trim(),
        title: request.body.title.trim(),
        details: request.body.details.trim(),
        link: request.body.link.trim(),
        publishedAt: new Date(request.body.publishedAt),
      },
      { new: true, runValidators: true }
    );
    if (!update) return response.status(404).json({ message: 'Job update not found.' });
    return response.json(toResponse(update));
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/updates/:id', requireAdmin, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid job update ID.' });
  }
  try {
    const update = await JobUpdate.findByIdAndDelete(request.params.id);
    if (!update) return response.status(404).json({ message: 'Job update not found.' });
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
});

app.use((error, request, response, next) => {
  console.error(error);
  if (response.headersSent) return next(error);
  return response.status(500).json({ message: 'The server could not complete the request.' });
});

let initializationPromise;

export async function initializeDatabase() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      await mongoose.connect(process.env.MONGODB_URI);
      if (await JobUpdate.countDocuments() === 0) {
        const now = Date.now();
        await JobUpdate.insertMany(defaultJobUpdates.map((update, index) => ({
          ...update,
          publishedAt: new Date(now - index),
        })));
        console.log(`Seeded ${defaultJobUpdates.length} sample job updates.`);
      }
    })();
  }
  return initializationPromise;
}

export { app };

const isDirectRun = process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isDirectRun) {
  initializeDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Job updates API listening on http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Unable to start the API:', error);
      process.exitCode = 1;
    });
}
