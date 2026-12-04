import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { storage as dbStorage, initDb } from '../storage/sqlite-new';
import { getUploadsDir } from '../db-path';

// Initialize the database
initDb();

const router = express.Router();

// Set up multer for file uploads
const multerStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = getUploadsDir();
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with original extension
    const uniqueFilename = `${uuidv4()}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  }
});

const upload = multer({ 
  storage: multerStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
      return cb(new Error('Only image files are allowed!') as any, false);
    }
    cb(null, true);
  }
});

// Define HeroImage interface
interface HeroImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

// Initialize database with sample data if empty
(function initSampleData() {
  const existingImages = dbStorage.getHeroImages();
  
  if (existingImages.length === 0) {
    // Sample data
    const sampleImages = [
      {
        id: '1',
        title: 'Agricultural Innovation',
        description: 'Transforming farming with advanced transportation and logistics solutions',
        imageUrl: '/assets/025a4e95-1858-4839-82fc-48d488e20b60_1750448166339.jpg'
      },
      {
        id: '2',
        title: 'Industrial Development',
        description: 'Building the infrastructure for tomorrow\'s manufacturing capabilities',
        imageUrl: '/assets/dc8be7ae-6212-4b61-9004-f61f2df54afe_1750448240070.jpg'
      },
      {
        id: '3',
        title: 'Technology Solutions',
        description: 'Innovative technology solutions for modern business challenges',
        imageUrl: '/assets/a3ce910a-f415-49bf-b25b-3be20b43d32f_1756303996858.png'
      }
    ];
    
    // Add sample images to database
    sampleImages.forEach(image => {
      dbStorage.addHeroImage(image);
    });
  }
})();

// GET all hero images
router.get('/', (req: Request, res: Response) => {
  try {
    const images = dbStorage.getHeroImages();
    res.json(images);
  } catch (error) {
    console.error('Error fetching hero images:', error);
    res.status(500).json({ message: 'Failed to fetch hero images', error: (error as Error).message });
  }
});

// GET a single hero image by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const image = dbStorage.getHeroImageById(req.params.id);
    if (!image) {
      return res.status(404).json({ message: 'Hero image not found' });
    }
    res.json(image);
  } catch (error) {
    console.error('Error fetching hero image:', error);
    res.status(500).json({ message: 'Failed to fetch hero image', error: (error as Error).message });
  }
});

// Extend Express Request to include file from multer
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// POST a new hero image
router.post('/', upload.single('image'), (req: MulterRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    const { title, description } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // Create relative URL path for the image
    const imageUrl = `/assets/${req.file.filename}`;
    
    const newImageData = {
      id: uuidv4(),
      title,
      description,
      imageUrl
    };

    const newImage = dbStorage.addHeroImage(newImageData);
    res.status(201).json(newImage);
  } catch (error) {
    console.error('Error adding hero image:', error);
    res.status(500).json({ message: 'Failed to add hero image', error: (error as Error).message });
  }
});

// PUT (update) an existing hero image
router.put('/:id', upload.single('image'), (req: MulterRequest, res: Response) => {
  try {
    const { title, description } = req.body;
    const id = req.params.id;
    
    // Check if image exists
    const existingImage = dbStorage.getHeroImageById(id);
    if (!existingImage) {
      return res.status(404).json({ message: 'Hero image not found' });
    }
    
    // Prepare updates
    const updates: { title?: string; description?: string; imageUrl?: string } = {};
    
    if (title) updates.title = title;
    if (description) updates.description = description;
    
    // If a new image was uploaded, update the imageUrl
    if (req.file) {
      updates.imageUrl = `/assets/${req.file.filename}`;
      
      // Optionally: Delete the old image file if it's not a default image
      // This would require tracking the old filename or parsing it from the URL
    }
    
    const updatedImage = dbStorage.updateHeroImage(id, updates);
    if (!updatedImage) {
      return res.status(500).json({ message: 'Failed to update hero image' });
    }
    
    res.json(updatedImage);
  } catch (error) {
    console.error('Error updating hero image:', error);
    res.status(500).json({ message: 'Failed to update hero image', error: (error as Error).message });
  }
});

// DELETE a hero image
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    
    // Check if image exists
    const existingImage = dbStorage.getHeroImageById(id);
    if (!existingImage) {
      return res.status(404).json({ message: 'Hero image not found' });
    }
    
    // Delete from database
    const deleted = dbStorage.deleteHeroImage(id);
    if (!deleted) {
      return res.status(500).json({ message: 'Failed to delete hero image' });
    }
    
    // Optionally: Delete the image file if it's not a default image
    // This would require parsing the filename from the URL and checking if it should be deleted
    
    res.json({ message: 'Hero image deleted successfully', id });
  } catch (error) {
    console.error('Error deleting hero image:', error);
    res.status(500).json({ message: 'Failed to delete hero image', error: (error as Error).message });
  }
});

export default router;