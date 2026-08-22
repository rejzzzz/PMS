import { describe, it, expect } from 'vitest';
import { parseCSV, suggestMapping, castStudentFieldValue, parseMapping } from '@/app/api/students/upload/csvUtils';

describe('csvUtils', () => {
    describe('parseCSV', () => {
        it('should parse standard comma-separated input', () => {
            const csv = 'Name,Roll,Email\nJohn,123,john@test.com\nJane,456,jane@test.com';
            const result = parseCSV(csv);
            
            expect(result).toEqual([
                ['Name', 'Roll', 'Email'],
                ['John', '123', 'john@test.com'],
                ['Jane', '456', 'jane@test.com']
            ]);
        });

        it('should handle quoted fields with commas inside', () => {
            const csv = 'Name,Description\nJohn,"A nice guy, really"\nJane,Standard';
            const result = parseCSV(csv);
            
            expect(result).toEqual([
                ['Name', 'Description'],
                ['John', 'A nice guy, really'],
                ['Jane', 'Standard']
            ]);
        });

        it('should handle Windows style line endings (\\r\\n)', () => {
            const csv = 'Name,Roll\r\nJohn,123\r\nJane,456';
            const result = parseCSV(csv);
            
            expect(result).toEqual([
                ['Name', 'Roll'],
                ['John', '123'],
                ['Jane', '456']
            ]);
        });

        it('should skip empty lines', () => {
            const csv = 'Name,Roll\n\nJohn,123\n\n';
            const result = parseCSV(csv);
            
            expect(result).toEqual([
                ['Name', 'Roll'],
                ['John', '123']
            ]);
        });
    });

    describe('suggestMapping', () => {
        it('should map exact header matches', () => {
            const headers = ['name', 'rollNumber', 'email'];
            const mapping = suggestMapping(headers);
            
            expect(mapping).toEqual({
                name: 'name',
                rollNumber: 'rollNumber',
                email: 'email'
            });
        });

        it('should map alias headers', () => {
            const headers = ['Student Name', 'Roll No', 'Mail'];
            const mapping = suggestMapping(headers);
            
            expect(mapping).toEqual({
                name: 'Student Name',
                rollNumber: 'Roll No',
                email: 'Mail'
            });
        });

        it('should handle missing headers', () => {
            const headers = ['Student Name', 'Random Column'];
            const mapping = suggestMapping(headers);
            
            expect(mapping).toEqual({
                name: 'Student Name'
            });
            // rollNumber and email should not be present
            expect(mapping.rollNumber).toBeUndefined();
        });
    });

    describe('castStudentFieldValue', () => {
        it('should cast numbers correctly', () => {
            expect(castStudentFieldValue('passingOutYear', '2024')).toBe(2024);
            expect(castStudentFieldValue('backlogs', '2')).toBe(2);
            expect(castStudentFieldValue('cgpa', '8.5')).toBe(8.5);
            expect(castStudentFieldValue('attendance', '75.5')).toBe(75.5);
        });

        it('should return raw value if number parsing fails', () => {
            expect(castStudentFieldValue('passingOutYear', 'invalid')).toBe('invalid');
        });

        it('should cast booleans correctly', () => {
            expect(castStudentFieldValue('placementOpted', 'yes')).toBe(true);
            expect(castStudentFieldValue('placementOpted', 'true')).toBe(true);
            expect(castStudentFieldValue('placementOpted', 'y')).toBe(true);
            expect(castStudentFieldValue('placementOpted', '1')).toBe(true);
            
            expect(castStudentFieldValue('placementOpted', 'no')).toBe(false);
            expect(castStudentFieldValue('placementOpted', 'false')).toBe(false);
            expect(castStudentFieldValue('placementOpted', '0')).toBe(false);
        });

        it('should normalize branches', () => {
            expect(castStudentFieldValue('branch', 'AI&DS')).toBe('AI/DS');
            expect(castStudentFieldValue('branch', 'aids')).toBe('AI/DS');
            expect(castStudentFieldValue('branch', 'ai / ds')).toBe('AI/DS');
            expect(castStudentFieldValue('branch', ' cse ')).toBe('CSE');
            expect(castStudentFieldValue('branch', 'ece')).toBe('ECE');
            expect(castStudentFieldValue('branch', 'Mechanical')).toBe('Mechanical'); // untouched if unknown
        });

        it('should return undefined for empty strings', () => {
            expect(castStudentFieldValue('name', '   ')).toBeUndefined();
            expect(castStudentFieldValue('name', '')).toBeUndefined();
        });
    });

    describe('parseMapping', () => {
        it('should parse valid JSON mapping', () => {
            const raw = JSON.stringify({ name: 'Student Name', rollNumber: 'Roll' });
            const mapping = parseMapping(raw);
            
            expect(mapping).toEqual({
                name: 'Student Name',
                rollNumber: 'Roll'
            });
        });

        it('should throw on non-string input', () => {
            expect(() => parseMapping(null)).toThrow('Missing mapping');
            expect(() => parseMapping({})).toThrow('Missing mapping');
        });

        it('should throw on invalid JSON', () => {
            expect(() => parseMapping('invalid json')).toThrow('Mapping must be valid JSON');
        });

        it('should filter out unknown fields', () => {
            const raw = JSON.stringify({ name: 'Name', unknownField: 'Column' });
            const mapping = parseMapping(raw);
            
            expect(mapping).toEqual({ name: 'Name' });
            expect((mapping as any).unknownField).toBeUndefined();
        });
    });
});
