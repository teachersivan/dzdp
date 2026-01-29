import { Router, Request, Response } from 'express';
import { supabase } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get current user's merchant info
router.get('/my', authenticateToken, async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { data, error } = await supabase
    .from('merchants')
    .select('*, categories(name)')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    return res.status(500).json({ error: error.message });
  }

  res.json({ data: data || null });
});

// Create or update current user's merchant info
router.post('/my', authenticateToken, async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;
  const userRole = authReq.user?.role;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (userRole !== 'merchant') {
    return res.status(403).json({ error: 'Only merchants can manage stores' });
  }

  const {
    name,
    category_id,
    address,
    phone,
    business_hours,
    avg_price,
    description,
    images
  } = req.body;

  const merchantData = {
    user_id: userId,
    name,
    category_id,
    address,
    phone,
    business_hours,
    avg_price,
    description,
    images,
    updated_at: new Date().toISOString(),
    status: 'pending', // Reset status to pending on update for re-audit
    is_active: false // Deactivate store until re-approved
  };

  // Check if merchant exists
  const { data: existing } = await supabase
    .from('merchants')
    .select('id')
    .eq('user_id', userId)
    .single();

  let result;
  if (existing) {
    // Update
    result = await supabase
      .from('merchants')
      .update(merchantData)
      .eq('user_id', userId)
      .select()
      .single();
  } else {
    // Insert
    result = await supabase
      .from('merchants')
      .insert({ 
        ...merchantData, 
        status: 'pending', // New merchants need approval
        is_active: false 
      })
      .select()
      .single();
  }

  if (result.error) {
    return res.status(500).json({ error: result.error.message });
  }

  res.json({ data: result.data });
});

// List merchants
router.get('/', async (req: Request, res: Response) => {
  const { category, area, sort, page = 1, limit = 20 } = req.query;
  const from = (Number(page) - 1) * Number(limit);
  const to = from + Number(limit) - 1;

  let query = supabase
    .from('merchants')
    .select('*, categories(name)', { count: 'exact' })
    .eq('is_active', true);

  if (category) {
    query = query.eq('category_id', category);
  }
  
  // Area filter (assuming address contains area or exact match)
  if (area) {
    query = query.ilike('address', `%${area}%`);
  }

  // Sort
  if (sort === 'rating') {
    query = query.order('rating', { ascending: false });
  } else if (sort === 'popularity') {
    query = query.order('review_count', { ascending: false });
  } else if (sort === 'price_asc') {
    query = query.order('avg_price', { ascending: true });
  } else if (sort === 'price_desc') {
    query = query.order('avg_price', { ascending: false });
  } else {
    // Default sort by creation
    query = query.order('created_at', { ascending: false });
  }

  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ data, count, page: Number(page), limit: Number(limit) });
});

// Search merchants
router.get('/search', async (req: Request, res: Response) => {
  const { q } = req.query;

  if (!q) {
    return res.json({ data: [] });
  }

  const { data, error } = await supabase
    .from('merchants')
    .select('*, categories(name)')
    .eq('is_active', true)
    .ilike('name', `%${q}%`)
    .limit(20);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ data });
});

// Get merchant detail
router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const { data, error } = await supabase
    .from('merchants')
    .select('*, categories(name)')
    .eq('id', id)
    .single();

  if (error) {
    return res.status(404).json({ error: 'Merchant not found' });
  }

  res.json({ data });
});

// Check if merchant is favorited by user
router.get('/:id/favorite', authenticateToken, async (req: Request, res: Response) => {
  const { id } = req.params;
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('merchant_id', id)
    .single();

  if (error && error.code !== 'PGRST116') {
    return res.status(500).json({ error: error.message });
  }

  res.json({ isFavorited: !!data });
});

// Toggle favorite
router.post('/:id/favorite', authenticateToken, async (req: Request, res: Response) => {
  const { id } = req.params;
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Check if already favorited
  const { data: existing } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('merchant_id', id)
    .single();

  let result;
  let isFavorited = false;

  if (existing) {
    // Remove favorite
    result = await supabase
      .from('favorites')
      .delete()
      .eq('id', existing.id);
    isFavorited = false;
  } else {
    // Add favorite
    result = await supabase
      .from('favorites')
      .insert({ user_id: userId, merchant_id: id });
    isFavorited = true;
  }

  if (result.error) {
    return res.status(500).json({ error: result.error.message });
  }

  // Get updated count
  const { data: merchant } = await supabase
    .from('merchants')
    .select('favorite_count')
    .eq('id', id)
    .single();

  res.json({ success: true, isFavorited, favoriteCount: merchant?.favorite_count || 0 });
});

export default router;
