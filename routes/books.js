import express from 'express';
import prisma from '../db/prisma.js';
import {z} from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import AppError from '../utils/AppError.js';
import { validateBookMiddleware, validateUpdateBookMiddleware } from '../utils/validate.js';

const router = express.Router();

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
router.post('/', requireAuth, requireAdmin, validateBookMiddleware, async (req, res) => { 
    const newBook = await prisma.book.create({ data: req.body });
    res.status(201).json(newBook);
});

// Update a book by ID
router.put('/:id', requireAuth, requireAdmin, validateUpdateBookMiddleware, async (req, res) => {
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