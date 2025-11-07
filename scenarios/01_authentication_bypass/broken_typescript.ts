import express from 'express';
import { body, param, validationResult } from 'express-validator';

const router = express.Router();

interface EmailUpdate {
    email: string;
}

router.put(
    '/api/users/:userId/email',
    param('userId').isString(),
    body('email').isEmail(),
    async (req: express.Request, res: express.Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { userId } = req.params;
        const { email } = req.body as EmailUpdate;

        // Update user email
        const result = await db.users.updateOne(
            { _id: userId },
            { $set: { email: email } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ status: 'success', email: email });
    }
);

export default router;
