import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import prisma from '../db/prisma.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

// runs once before all tests — set up test data
beforeAll(async () => {
  // create a test admin user
  const hashedPassword = await bcrypt.hash('test123', 10)
  await prisma.member.create({
    data: {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'admin'
    }
  })
})

// runs once after all tests — clean up test data
afterAll(async () => {
  await prisma.borrow.deleteMany()
  await prisma.book.deleteMany()
  await prisma.member.deleteMany()
  await prisma.$disconnect()
})

// runs before each test — get a fresh admin token
let adminToken

beforeEach(async () => {
  const admin = await prisma.member.findUnique({
    where: { email: 'admin@test.com' }
  })
  adminToken = jwt.sign(
    { userId: admin.id, email: admin.email, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  )
})

// ─── Books tests ───────────────────────────────────────────────

describe('GET /api/books', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await request(app).get('/api/books')
    expect(res.status).toBe(401)
  })

  it('should return all books when admin token is provided', async () => {
    const res = await request(app)
      .get('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})

describe('POST /api/books', () => {
  it('should create a book when valid data and admin token provided', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Things Fall Apart',
        author: 'Chinua Achebe',
        genre: 'Fiction',
        totalCopies: 5,
        availableCopies: 5
      })
    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Things Fall Apart')
    expect(res.body.author).toBe('Chinua Achebe')
  })

  it('should return 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('Content-Type', 'application/json') // ← explicitly set content type
      .send({ title: 'Incomplete Book' }) // missing author, genre, copies
     
    console.log('status:', res.status)
    console.log('body:', res.body)
    
    expect(res.status).toBe(400)
    expect(res.body.errors).toBeDefined()
  })

  it('should return 401 when no token is provided', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({
        title: 'Things Fall Apart',
        author: 'Chinua Achebe',
        genre: 'Fiction',
        totalCopies: 5,
        availableCopies: 5
      })
    expect(res.status).toBe(401)
  })
})

describe('GET /api/books/:id', () => {
  it('should return a book when valid id is provided', async () => {
    // first create a book to fetch
    const created = await prisma.book.create({
      data: {
        title: 'Test Book',
        author: 'Test Author',
        genre: 'Test Genre',
        totalCopies: 3,
        availableCopies: 3
      }
    })

    const res = await request(app)
      .get(`/api/books/${created.id}`)
      .set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(200)
    expect(res.body.id).toBe(created.id)
  })

  it('should return 404 when book does not exist', async () => {
    const res = await request(app)
      .get('/api/books/non-existent-id')
      .set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(404)
  })
})