import { describe, it, expect } from 'vitest';

describe('API Routes', () => {
    it('should respond with a 200 status for the root route', async () => {
        const response = await fetch('/api');
        expect(response.status).toBe(200);
    });

    it('should return JSON data for the /api/data route', async () => {
        const response = await fetch('/api/data');
        const data = await response.json();
        expect(response.status).toBe(200);
        expect(data).toHaveProperty('key');
    });
});