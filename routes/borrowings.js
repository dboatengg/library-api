import express from 'express'
import prisma from '../db/prisma.js'
import { z } from 'zod'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import AppError from '../utils/AppError.js'

const router = express.Router()

const borrowingSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  memberId: z.string().uuid('Invalid member ID'),
})

const updateBorrowSchema = z.object({
  returned: z.boolean(),
  returnedAt: z.string().datetime().optional()
})

const validateBorrowingData = (req, res, next) => {
  const result = borrowingSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

const validateUpdatedBorrowingData = (req, res, next) => {
  const result = updateBorrowSchema.safeParse(req.body) // fixed: was passing `data` instead of `req.body`
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

// get all borrowings
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const borrowings = await prisma.borrow.findMany()
  res.json(borrowings)
})

// get a single borrowing by ID
router.get('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const borrowing = await prisma.borrow.findUnique({ where: { id } })
  if (!borrowing) throw new AppError('Borrowing not found', 404)
  res.json(borrowing)
})

// create a new borrowing
router.post('/', requireAuth, requireAdmin, validateBorrowingData, async (req, res) => {
  const { bookId, memberId } = req.body

  const book = await prisma.book.findUnique({ where: { id: bookId } })
  if (!book) throw new AppError('Book not found', 404)
  if (book.availableCopies === 0) throw new AppError('No copies available', 400)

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

// update a borrowing by ID — mark as returned
router.put('/:id', requireAuth, requireAdmin, validateUpdatedBorrowingData, async (req, res) => {
  const { id } = req.params

  const borrow = await prisma.borrow.findUnique({ where: { id } })
  if (!borrow) throw new AppError('Borrow record not found', 404)
  if (borrow.returned) throw new AppError('Book already returned', 400)

  const book = await prisma.book.findUnique({ where: { id: borrow.bookId } })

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
  const { id } = req.params
  const borrow = await prisma.borrow.findUnique({ where: { id } })
  if (!borrow) throw new AppError('Borrow record not found', 404)
  await prisma.borrow.delete({ where: { id } })
  res.status(204).send()
})

export default router