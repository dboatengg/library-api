import prisma from '../db/prisma.js'

async function getBookById(id) {
    const book = await prisma.book.findUnique({where: { id }});
    if (!book) throw new Error("Book not found");
    return book;
}

async function getAllBooks(){
    return await prisma.book.findMany();
}

export { getBookById, getAllBooks };