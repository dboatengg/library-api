import express from 'express'
import prisma from '../db/prisma.js'
import { z } from 'zod'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import AppError from '../utils/AppError.js'
import bcrypt from 'bcrypt'
import {validateMemberMiddleware, validateUpdateMemberMiddleware} from '../utils/validate.js'

const router = express.Router()

const memberSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  location: true,
  role: true,
  createdAt: true,
  updatedAt: true
}

// get all members
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const members = await prisma.member.findMany({ select: memberSelect })
  res.json(members)
})

// get single member
router.get('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const member = await prisma.member.findUnique({ where: { id }, select: memberSelect })
  if (!member) throw new AppError('Member not found', 404)
  res.json(member)
})

// create member
router.post('/', requireAuth, requireAdmin, validateMemberMiddleware, async (req, res) => {
  const { name, email, password, phone, location, role } = req.body

  const hashedPassword = await bcrypt.hash(password, 10);

  const newMember = await prisma.member.create({ data: { name, email, password: hashedPassword, phone, location, role }, select: memberSelect });
  res.status(201).json(newMember);
})

// update member
router.put('/:id', requireAuth, requireAdmin, validateUpdateMemberMiddleware, async (req, res) => {
  const { id } = req.params
  const member = await prisma.member.findUnique({ where: { id } })
  if (!member) throw new AppError('Member not found', 404)
  const updatedMember = await prisma.member.update({
    where: { id },
    data: req.body,
    select: memberSelect
  })
  res.json(updatedMember)
})

// delete member
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const member = await prisma.member.findUnique({ where: { id } })
  if (!member) throw new AppError('Member not found', 404)
  await prisma.member.delete({ where: { id } })
  res.status(204).send()
})

export default router