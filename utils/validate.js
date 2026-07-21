import { z } from 'zod'

/*****************************Book**************************************/
// creating a new book schema 
const bookSchema = z.object({
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(255),
  genre: z.string().trim().min(1).max(255),
  available: z.boolean().default(true),
  totalCopies: z.number().int().nonnegative(),
  availableCopies: z.number().int().nonnegative()
});

const updateBookSchema = bookSchema.partial();

export const validateBook = (data) => {
    return bookSchema.safeParse(data);
}

export const validateUpdateBook = (data) => {
    return updateBookSchema.safeParse(data)
}

export const validateBookMiddleware = (req, res, next) => {
  const result = validateBook(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

export const validateUpdateBookMiddleware = (req, res, next) => {
  const result = validateUpdateBook(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

/*********************************Members***************************************/
const memberSchema = z.object({
  name: z.string().min(1, 'Name is required').regex(/^[a-zA-Z\s]+$/, 'Name must contain only letters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

const updateMemberSchema = memberSchema.partial()

export const validateMember = (data) => { return memberSchema.safeParse(data) };
export const validateUpdateMember = (data) => { return updateMemberSchema.safeParse(data) }

export const validateMemberMiddleware = (req, res, next) => {
  const result = validateMember(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

export const validateUpdateMemberMiddleware = (req, res, next) => {
  const result = valideUpdateMember(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

/**************************************Borrowings***************************************/
const borrowingSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  memberId: z.string().uuid('Invalid member ID'),
})

const updateBorrowSchema = z.object({
  returned: z.boolean(),
  returnedAt: z.string().datetime().optional()
})

// pure functions
export const validateBorrowing = (data) => {
    return borrowingSchema.safeParse(data)
}

export const validateUpdateBorrowing = (data) => {
    return updateBookSchema.safeParse(data);
}

// Middlewares
export const validateBorrowingMiddleware = (req, res, next) => {
  const result = validateBorrowing(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

export const validateUpdatedBorrowingMiddleware = (req, res, next) => {
  const result = validateUpdateBorrowing(req.body) 
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}