import express from 'express';
import prisma from '../db/prisma.js';
import { z }  from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// validation schema for creating a new borrowing
const borrowingSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  memberId: z.string().uuid('Invalid member ID'),
});

// validation schema for updating a borowing
const updateBorrowSchema = z.object({
  returned: z.boolean(),
  returnedAt: z.string().datetime().optional()
})

// function to validate new borrowing data against the schema
const validateBorrowingData = (req, res, next) => {
    const result = borrowingSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ errors: result.error.errors })
    req.body = result.data;
    next();
};

// function to validate updated borrowing data against the schema
const validateUpdatedBorrowingData = (req, res, next) => {
    const result = updateBorrowSchema.safeParse(data);
    if (!result.success) return res.status(400).json({ errors: result.error.errors });
    req.body = result.data
    next();
};

// get all data
router.get('/', requireAdmin, requireAuth, async (req, res) => {
    const borrowings = await prisma.borrow.findMany();
    res.json(borrowings);   
});

// get a single borrowing by ID
router.get('/:id', requireAuth, requireAdmin, async (req, res) => {
    const {id } = req.params;
    const borrowing = await prisma.borrow.findUnique({ where: { id }});
    if (!borrowing) return res.status(404).json({ error: 'Borrowing data not found' });
    res.json(borrowing);
})

// create a new borrowing
router.post('/', requireAuth, requireAdmin, validateBorrowingData, async (req, res) => {
  const { bookId, memberId } = req.body

  // check if book exists and is available
  const book = await prisma.book.findUnique({ where: { id: bookId } })
  if (!book) return res.status(404).json({ error: 'Book not found' })
  if (book.availableCopies === 0) return res.status(400).json({ error: 'No copies available' })

  // create the borrow record and update the book in one transaction
  const [newBorrowing] = await prisma.$transaction([
    prisma.borrow.create({ data: { bookId, memberId } }),
    prisma.book.update({
      where: { id: bookId },
      data: {
        availableCopies: book.availableCopies - 1,
        available: book.availableCopies - 1 > 0
      }
    })
  ])

  res.status(201).json(newBorrowing)
})

// update a borrowing by ID
router.put('/:id', requireAuth, requireAdmin, validateUpdatedBorrowingData, async (req, res) => {
  const { id } = req.params

  // get the borrow record
  const borrow = await prisma.borrow.findUnique({ where: { id } })
  if (!borrow) return res.status(404).json({ error: 'Borrow record not found' })
  if (borrow.returned) return res.status(400).json({ error: 'Book already returned' })

  // get the book
  const book = await prisma.book.findUnique({ where: { id: borrow.bookId } })

  // mark as returned and update book copies in one transaction
  const [updatedBorrowing] = await prisma.$transaction([
    prisma.borrow.update({
      where: { id },
      data: { returned: true, returnedAt: new Date() }
    }),
    prisma.book.update({
      where: { id: borrow.bookId },
      data: {
        availableCopies: book.availableCopies + 1,
        available: true
      }
    })
  ])

  res.json(updatedBorrowing)
})

// delete a borrowing by ID
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    const { id } = req.params;
    await prisma.borrow.delete({ where: { id }});
    res.status(204).send();
});

export default router;