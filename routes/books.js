import express from 'express';
import prisma from '../db/prisma.js';
import {z} from 'zod';

const router = express.Router();

// validation schema for book
const bookSchema = z.object({
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(255),
  genre: z.string().trim().min(1).max(255),
  available: z.boolean().default(true),
  totalCopies: z.number().int().nonnegative(),
  availableCopies: z.number().int().nonnegative()
});

// function to validate book data against the schema
const validateBookData = (req, res, next) => {
    const result = bookSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ error: error.errors.map(e => e.message).join(', ') });
    }
    next();
    req.body = result.data;
};


// Get all books
router.get('/', async (req, res) => {
    const books = await prisma.book.findMany();
    res.json(books);
});

// Get a single book by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const book = await prisma.book.findUnique({ where: { id }});
    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
});

// Create a new book
router.post('/', validateBookData, async (req, res) => { 
    const newBook = await prisma.book.create({ data: req.body });
    res.status(201).json(newBook);
});

// Update a book by ID
router.put('/:id', validateBookData, async (req, res) => {
    const { id } = req.params;
    const { title, author, genre, available, totalCopies, availableCopies } = req.body;
    const updatedBook = await prisma.book.update({
        where: { id },
        data: req.body
    });
    res.json(updatedBook);
});

// Delete a book by ID
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    await prisma.book.delete({ where: { id } });
    res.status(204).send();
});

export default router;