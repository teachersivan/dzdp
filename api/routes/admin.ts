import express from 'express';
import { supabase } from '../db';
import { authenticateToken } from '../middleware/auth';
import { isAdmin } from '../middleware/admin';

const router = express.Router();

// Apply auth and admin middleware to all routes
router.use(authenticateToken, isAdmin);

// Get Dashboard Stats
router.get('/stats', async (req, res) => {
  try {
    const { count: userCount, error: userError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (userError) throw userError;

    const { count: merchantCount, error: merchantError } = await supabase
      .from('merchants')
      .select('*', { count: 'exact', head: true });

    if (merchantError) throw merchantError;

    const { count: reviewCount, error: reviewError } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true });

    if (reviewError) throw reviewError;

    res.json({
      users: userCount,
      merchants: merchantCount,
      reviews: reviewCount
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get all merchants (including inactive)
router.get('/merchants', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('merchants')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update merchant status
router.patch('/merchants/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, is_active } = req.body;

  const updateData: any = {};
  
  // If status is provided, update it and set is_active accordingly
  if (status) {
    updateData.status = status;
    updateData.is_active = status === 'approved';
  }
  
  // Fallback if only is_active is provided (legacy or toggle)
  if (is_active !== undefined) {
    updateData.is_active = is_active;
  }

  try {
    const { data, error } = await supabase
      .from('merchants')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, nickname, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
