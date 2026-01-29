import { Router, Request, Response } from 'express';
import { supabase } from '../db';

const router = Router();

// List categories
router.get('/', async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ data });
});

export default router;
