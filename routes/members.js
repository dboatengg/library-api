import express from "express";
import prisma from '../db/prisma.js'
import { z } from 'zod';
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();

// schema for creating a new member
const memberSchema = z.object({
  name: z.string().min(1, 'Name is required').regex(/^[a-zA-Z\s]+$/, 'Name must contain only letters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

// function to validate new member data against schema
const validateMemberData = (req, res, next) => {
    const result = memberSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ errors: result.error.errors })
    req.body = result.data
    next()
}

// schema for updating a member
const updateMemberSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional()
});

// function to validate updated member data against schema
const validateUpdateMemberData = (req, res, next) => {
    const result = updateMemberSchema.safeParse(req.body);
    if(!result.success) return res.status(400).json({errors:result.error.errors})
    req.body = result.data;
    next();
}

// get all members
router.get('/', requireAuth, requireAdmin, async (req, res) =>{

    const members = await prisma.member.findMany({  select: {id: true, name: true, email: true, phone: true, location: true, role: true, createdAt: true, updatedAt: true,}});
    res.json(members);
})

// get specific member by ID
router.get('/:id', requireAuth, requireAdmin, async (req, res) => {
    const { id } = req.params;

    const member = await prisma.member.findUnique({ where: { id }, select: { id: true, name: true, email: true, phone: true, location: true, role: true, createdAt: true, updatedAt: true,},});
    if (!member) return res.status(404).json({error: "Member not found"})
    res.json(member)
});

// create new member
router.post('/', validateMemberData, requireAuth, requireAdmin, async (req, res) => {
    const newMember = await prisma.member.create({data: req.body})
    res.status(201).json(newMember)
})

// update member
router.put('/:id', validateUpdateMemberData, requireAuth, requireAdmin, async (req, res) => {
    const { id } = req.params;
    
    // Allow admins
    if (req.member.role !== "admin" && req.member.memberId !== id) {
        return res.status(403).json({ error: "Forbidden" });
    }

    const updatedMember = await prisma.member.update({where: {id}, data: req.body});
    res.json(updatedMember); 
})

// delete a member
router.delete('/:id',requireAuth, requireAdmin, async(req, res) =>{
    const {id} = req.params;
    await prisma.member.delete({where: {id}})
    res.status(204).send();
})

export default router;