import { Router, Request, Response } from 'express';
import { UserModel } from '../db/models/User';

const router = Router();

// Get all users
router.get('/', async (req: Request, res: Response) => {
  try {
    const users = await UserModel.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
});

// Get user by email
router.get('/:email', async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findOne({ email: req.params.email });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
});

// Create user
router.post('/', async (req: Request, res: Response) => {
  try {
    const user = new UserModel(req.body);
    const savedUser = await user.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(400).json({ message: 'Error creating user', error });
  }
});

// Update user
router.put('/:email', async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findOneAndUpdate(
      { email: req.params.email },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: 'Error updating user', error });
  }
});

// Delete user
router.delete('/:email', async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findOneAndDelete({ email: req.params.email });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error });
  }
});

export default router;
