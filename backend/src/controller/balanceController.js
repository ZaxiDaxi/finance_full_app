import pool from '../config/database.js';
import { readBalance } from '../utils/balance.js';

export async function getBalance(req, res) {
    try {
        const data = await readBalance(pool, req.user.userId);
        return res.json({ message: 'Balance retrieved successfully', data });
    } catch (error) {
        console.error('Error retrieving balance:', error);
        return res.status(500).json({ error: 'Unable to retrieve balance' });
    }
}
