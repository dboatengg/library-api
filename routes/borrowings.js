import express from 'express';
import prisma from '../db/prisma.js';
import { z }  from 'zod';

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
    if (!result.success) {
        return res.status(400).json({ error: error.errors.map(e => e.message).join(', ') });
    }
    req.body = result.data
    next();
};

// get all data
router.get('/', async (req, res) => {
    const borrowings = await prisma.borrow.findMany();
    res.json(borrowings);   
});

// get a single borrowing by ID
router.get('/:id', async (req, res) => {
    const {id } = req.params;
    const borrowing = await prisma.borrow.findUnique({ where: { id }});
    if (!borrowing) {
        return res.status(404).json({ error: 'Borrowing data not found' });
    }
    res.json(borrowing);
})

// create a new borrowing
router.post('/', validateBorrowingData, async (req, res) => {
    const newBorrowing = await prisma.borrow.create({ data: req.body });
    res.status(201).json(newBorrowing);
});

// update a borrowing by ID
router.put('/:id', validateUpdatedBorrowingData, async (req, res) => {
    const { id } = req.params;
    const updatedBorrowing = await prisma.borrow.update({ where: { id }, data: req.body });
    res.json(updatedBorrowing);
});

// delete a borrowing by ID
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    await prisma.borrow.delete({ where: { id }});
    res.status(204).send();
});

export default router;