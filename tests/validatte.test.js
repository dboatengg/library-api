import {describe, it, expect} from 'vitest'
import { validateBook, validateMember, validateBorrowing } from '../utils/validate'

/********************test cases for validateBook************************/
describe('validateBook', () => {
    it('should pass when all fields are valid', () => {
        const result = validateBook({title:"Risk", author: "John Arthur", genre:"literature", totalCopies: 10, availableCopies: 8})
        expect(result.success).toBe(true);
    })

    it ('should fail when availableCopies field is not a number', () => {
        const result = validateBook({title:"Risk", author: "John Arthur", genre:"literature", totalCopies: 10, availableCopies: "8"})
        expect(result.success).toBe(false)
    })

    it ('should fail when totalCopies field is not a number', () => {
        const result = validateBook({title:"Risk", author: "John Arthur", genre:"literature", totalCopies: "10", availableCopies: 8})
        expect(result.success).toBe(false)
    })

    it ('should fail when totalCopies field is a negative number', () => {
        const result = validateBook({title:"Risk", author: "John Arthur", genre:"literature", totalCopies: -10, availableCopies: 8})
        expect(result.success).toBe(false)
    })
})