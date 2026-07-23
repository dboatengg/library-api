import express from 'express';
import prisma from '../db/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const router = express.Router()

// validation schemas
const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required')
})

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ errors: result.error.errors })
  req.body = result.data
  next()
}

// REGISTER
// router.post('/register', validate(registerSchema), async (req, res) => {
//     const { name, email, password } = req.body

//     // check if email already exists
//     const existingMember = await prisma.member.findUnique({ where: { email } })
//     if (existingMember) {
//       return res.status(409).json({ error: 'Email already in use' })
//     }

//     // hash the password
//     const hashedPassword = await bcrypt.hash(password, 10)

//     // create the member
//     const member = await prisma.member.create({
//       data: { name, email, password: hashedPassword }
//     })

//     // create and sign a JWT
//     const token = jwt.sign(
//       { memberId: member.id, email: member.email, role: member.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '7d' } // token expires in 7 days
//     )

//     // return member (without password) and token
//     res.status(201).json({
//       member: { id: member.id, name: member.name, email: member.email, role: member.role },
//       token
//     })
// })

router.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.body

  const existingUser = await prisma.member.findUnique({ where: { email } })
  if (existingUser) throw new AppError('Email already in use', 400)

  const hashedPassword = await bcrypt.hash(password, 10)

  // wrap in transaction — if token signing fails, member creation rolls back
  const result = await prisma.$transaction(async (tx) => {
    const member = await tx.member.create({
      data: { name, email, password: hashedPassword }
    })

    const token = jwt.sign(
      { userId: member.id, email: member.email, role: member.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    return { member, token }
  })

  res.status(201).json({
    user: {
      id: result.member.id,
      name: result.member.name,
      email: result.member.email,
      role: result.member.role
    },
    token: result.token
  })
})

// LOGIN
router.post('/login', validate(loginSchema), async (req, res) => {
    const { email, password } = req.body

    // find the member
    const member = await prisma.member.findUnique({ where: { email } })
    if (!member) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    // compare password with stored hash
    const isValid = await bcrypt.compare(password, member.password)
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    // create and sign a JWT
    const token = jwt.sign(
      { memberId: member.id, email: member.email, role: member.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      member: { id: member.id, name: member.name, email: member.email, role: member.role },
      token
    })
})

export default router;