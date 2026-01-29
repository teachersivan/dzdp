/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router, Request, Response } from 'express';
import { supabase } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Create review
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  const { merchantId, rating, content, images } = req.body;
  const userId = req.user?.id;

  if (!merchantId || !rating || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert([{
        user_id: userId,
        merchant_id: merchantId,
        rating,
        content,
        images: images ? JSON.stringify(images) : null
      }])
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Update merchant rating and review count (Trigger could handle this, but manual for now)
    // Actually, let's leave it to the frontend or a scheduled job/trigger for now to simplify
    // Or we can do a quick update here
    
    // Simple implementation: Increment review count
    /*
    await supabase.rpc('increment_review_count', { row_id: merchantId });
    */

    res.status(201).json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// List reviews for merchant
router.get('/merchant/:merchantId', async (req: Request, res: Response) => {
  const { merchantId } = req.params;
  const { sort, page = 1, limit = 10 } = req.query;
  
  const from = (Number(page) - 1) * Number(limit);
  const to = from + Number(limit) - 1;

  let query = supabase
     .from('reviews')
     .select('*, users(nickname, avatar_url), review_likes(user_id)', { count: 'exact' })
     .eq('merchant_id', merchantId);

  if (sort === 'rating') {
    query = query.order('rating', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ data, count, page: Number(page), limit: Number(limit) });
});

export default router;
