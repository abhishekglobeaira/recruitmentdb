import { Router, Request, Response } from 'express';
import { CandidateModel } from '../db/models/Candidate';

const router = Router();

// Get all candidates
router.get('/', async (req: Request, res: Response) => {
  try {
    const candidates = await CandidateModel.find();
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching candidates', error });
  }
});

// Get candidate by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const candidate = await CandidateModel.findOne({ id: req.params.id });
    if (!candidate) {
      res.status(404).json({ message: 'Candidate not found' });
      return;
    }
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching candidate', error });
  }
});

// Create candidate
router.post('/', async (req: Request, res: Response) => {
  try {
    const candidate = new CandidateModel(req.body);
    const savedCandidate = await candidate.save();
    res.status(201).json(savedCandidate);
  } catch (error) {
    res.status(400).json({ message: 'Error creating candidate', error });
  }
});

// Update candidate
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const candidate = await CandidateModel.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!candidate) {
      res.status(404).json({ message: 'Candidate not found' });
      return;
    }
    res.json(candidate);
  } catch (error) {
    res.status(400).json({ message: 'Error updating candidate', error });
  }
});

// Delete candidate
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const candidate = await CandidateModel.findOneAndDelete({ id: req.params.id });
    if (!candidate) {
      res.status(404).json({ message: 'Candidate not found' });
      return;
    }
    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting candidate', error });
  }
});

export default router;
