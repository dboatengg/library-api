import express from 'express'
import prisma from '../db/prisma.js'
import { z } from 'zod'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import AppError from '../utils/AppError.js'
import { validateBorrowingMiddleware, validateUpdatedBorrowingMiddleware } from '../utils/validate.js'

const router = express.Router()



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
router.post('/', requireAuth, requireAdmin, validateBorrowingMiddleware, async (req, res) => {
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
router.put('/:id', requireAuth, requireAdmin, validateUpdatedBorrowingMiddleware, async (req, res) => {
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