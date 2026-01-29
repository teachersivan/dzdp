
import { Router, Request, Response } from 'express';
import multer from 'multer';
import { supabase } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Configure Multer (Memory Storage)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  },
});

// Upload Endpoint
router.post('/', authenticateToken, upload.single('file'), async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const file = req.file;
  const fileExt = file.originalname.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  const bucketName = 'merchants';

  try {
    // Ensure bucket exists (best effort, ideally created via migration/dashboard)
    const { data: bucketData, error: bucketError } = await supabase.storage.getBucket(bucketName);
    
    if (bucketError && bucketError.message.includes('not found')) {
       // Try to create if not found (requires service role)
       await supabase.storage.createBucket(bucketName, { public: true });
    }

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: true
      });

    if (error) {
      throw error;
    }

    // Get Public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    res.json({
      success: true,
      url: publicUrlData.publicUrl
    });

  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message || 'Upload failed' });
  }
});

export default router;
