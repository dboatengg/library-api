import { vi, describe, it, expect, beforeEach } from 'vitest';
import { createRequire } from 'module';

vi.mock('../db/prisma', () => ({
  default: {
    book: {
      findUnique: vi.fn(),
      findMany: vi.fn()
    }
  }
}))

import prisma from '../db/prisma';
import { getBookById , getAllBooks} from '../utils/bookService';

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getBookById', () => {
  it('should return a book when a valid ID is provided', async () => {
    const mockBook = { id: 'uuid-1', title: 'Things Fall Apart', author: 'Chinua Achebe', genre: 'Fiction', available: true, totalCopies: 5, availableCopies: 5}
    prisma.book.findUnique.mockResolvedValue(mockBook)

    const result = await getBookById('1')
    expect(result).toEqual(mockBook)
  })

  it('should throw an error when a book is not found', async () => {
    prisma.book.findUnique.mockResolvedValue(null)
    await expect(getBookById('2')).rejects.toThrow('Book not found')
  })
})

describe('getAllBooks', () => {
  it('should return all books', async () => {
    
    const mockBooks = [
  {
    id: 'uuid-1',
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    genre: 'Fiction',
    available: true,
    totalCopies: 5,
    availableCopies: 5
  },
  {
    id: 'uuid-2',
    title: '1984',
    author: 'George Orwell',
    genre: 'Dystopian',
    available: true,
    totalCopies: 3,
    availableCopies: 2
  },
  {
    id: 'uuid-3',
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-Help',
    available: false,
    totalCopies: 2,
    availableCopies: 0
  }
]
    prisma.book.findMany.mockResolvedValue(mockBooks)

    const result = await getAllBooks()
    expect(result).toEqual(mockBooks)
  })
})