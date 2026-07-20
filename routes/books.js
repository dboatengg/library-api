import express from 'express';
import prisma from '../db/prisma.js';
import {z} from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import AppError from '../utils/AppError.js';

const router = express.Router();

// validation schema for creating a new book
const bookSchema = z.object({
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(255),
  genre: z.string().trim().min(1).max(255),
  available: z.boolean().default(true),
  totalCopies: z.number().int().nonnegative(),
  availableCopies: z.number().int().nonnegative()
});

// function to validate creating new book against the schema
const validateBookData = (req, res, next) => {
    const result = bookSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ errors: result.error.errors});
    req.body = result.data;
    next();
};

// validation for updating a book
const updateBookSchema = bookSchema.partial();

// function to validate updating a book
const validateUpdateBookData = (req, res, next) => {
    const result = updateBookSchema.safeParse(req.body);
    if(!result.success) return res.status(400).json({errors: result.error.errors});
    req.body = result.data;
    next();
}

// Get all books
router.get('/', requireAuth, requireAdmin, async (req, res) => {
    const books = await prisma.book.findMany();
    res.json(books);
});

// Get a single book by ID
router.get('/:id', requireAuth, async (req, res) => {
    const { id } = req.params;
    const book = await prisma.book.findUnique({ where: { id }});
    if (!book) throw new AppError("Book not found", 404)    
    res.json(book);
});

// Create a new book
router.post('/', requireAuth, validateBookData, async (req, res) => { 
    const newBook = await prisma.book.create({ data: req.body });
    res.status(201).json(newBook);
});

// Update a book by ID
router.put('/:id', requireAuth, requireAdmin, validateUpdateBookData, async (req, res) => {
  const { id } = req.params
  const book = await prisma.book.findUnique({ where: { id } })
  if (!book) throw new AppError('Book not found', 404) 
  const updatedBook = await prisma.book.update({ where: { id }, data: req.body })
  res.json(updatedBook)
});

// Delete a book by ID
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const book = await prisma.book.findUnique({ where: { id } })
  if (!book) throw new AppError('Book not found', 404) 
  await prisma.book.delete({ where: { id } })
  res.status(204).send()
})

export default router;