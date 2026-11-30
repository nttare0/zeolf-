import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '@/store';
import {
  fetchHeroImages,
  addHeroImage,
  updateHeroImage,
  deleteHeroImage,
  selectHeroImages,
  selectHeroImagesStatus,
  selectHeroImagesError,
  type HeroImage
} from '@/slices/heroImagesSlice';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import { AddNewImageButton } from '@/components/ActionButtons';

// Helper function to ensure correct image URL format
const getImageUrl = (imagePath: string) => {
  if (imagePath.startsWith('data:')) return imagePath;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  return `${!imagePath.startsWith('/') ? '/' : ''}${imagePath}`;
};

export function HeroImageManagement() {
  const dispatch: AppDispatch = useDispatch();
  const { toast } = useToast();
  const heroImages = useSelector(selectHeroImages);
  const status = useSelector(selectHeroImagesStatus);
  const error = useSelector(selectHeroImagesError);
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<HeroImage | null>(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  useEffect(() => {
    dispatch(fetchHeroImages());
  }, [dispatch]);
  
  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const resetForm = () => {
    setTitle('');
    setDescription('');
    setImageFile(null);
    setPreviewUrl(null);
    setSelectedImage(null);
  };
  
  const handleAddImage = async () => {
    if (!title || !description || !imageFile) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in all fields and select an image.',
        variant: 'destructive',
      });
      return;
    }
    
    // Create a local copy of the form data to avoid state updates in callbacks
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('image', imageFile);
    
    try {
      await dispatch(addHeroImage(formData)).unwrap();
      // Fetch hero images again after adding a new one
      await dispatch(fetchHeroImages());
      toast({
        title: 'Success',
        description: 'Hero image added successfully',
      });
      setIsAddDialogOpen(false);
      resetForm();
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add hero image',
        variant: 'destructive',
      });
    }
  };
  
  const handleEditImage = (image: HeroImage) => {
    setSelectedImage(image);
    setTitle(image.title);
    setDescription(image.description);
    setPreviewUrl(image.imageUrl);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateImage = async () => {
    if (!selectedImage || !title || !description) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in all fields.',
        variant: 'destructive',
      });
      return;
    }
    
    // Create a local copy of the form data to avoid state updates in callbacks
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    // Store the selected image ID locally to avoid state access in callbacks
    const imageId = selectedImage.id;
    
    try {
      await dispatch(updateHeroImage({ id: imageId, imageData: formData })).unwrap();
      // Fetch hero images again after updating
      await dispatch(fetchHeroImages());
      toast({
        title: 'Success',
        description: 'Hero image updated successfully',
      });
      setIsEditDialogOpen(false);
      resetForm();
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to update hero image',
        variant: 'destructive',
      });
    }
  };
  
  const handleDeleteImage = async (id: string) => {
    if (confirm('Are you sure you want to delete this image?')) {
      // Store the ID locally to avoid state access in callbacks
      const imageId = id;
      
      try {
        await dispatch(deleteHeroImage(imageId)).unwrap();
        // Fetch hero images again after deleting
        await dispatch(fetchHeroImages());
        toast({
          title: 'Success',
          description: 'Hero image deleted successfully',
        });
      } catch (err) {
        toast({
          title: 'Error',
          description: 'Failed to delete hero image',
          variant: 'destructive',
        });
      }
    }
  };
  
  return (
    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg mb-6">
      <CardHeader>
        <CardTitle>Hero Section Images</CardTitle>
        <CardDescription>Manage the images displayed in the homepage hero section</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Current Hero Images</h3>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <AddNewImageButton />
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Hero Image</DialogTitle>
                  <DialogDescription>
                    Upload a new image for the hero section slideshow
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label htmlFor="title" className="text-sm font-medium">Title</label>
                    <Input 
                      id="title" 
                      placeholder="Enter slide title" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="description" className="text-sm font-medium">Description</label>
                    <Textarea 
                      id="description" 
                      placeholder="Enter slide description" 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="image" className="text-sm font-medium">Image</label>
                    <Input 
                      id="image" 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange}
                    />
                  </div>
                  {previewUrl && (
                    <div className="mt-4">
                      <p className="text-sm font-medium mb-2">Preview:</p>
                      <img 
                        src={getImageUrl(previewUrl)}
                        alt="Preview" 
                        className="w-full h-40 object-contain rounded-md"
                      />
                    </div>
                  )}
                  <Button 
                    className="w-full" 
                    onClick={handleAddImage}
                    disabled={status === 'loading'}
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : 'Upload Image'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Hero Image</DialogTitle>
                  <DialogDescription>
                    Update the details for this hero image
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label htmlFor="edit-title" className="text-sm font-medium">Title</label>
                    <Input 
                      id="edit-title" 
                      placeholder="Enter slide title" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="edit-description" className="text-sm font-medium">Description</label>
                    <Textarea 
                      id="edit-description" 
                      placeholder="Enter slide description" 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="edit-image" className="text-sm font-medium">Image (Optional)</label>
                    <Input 
                      id="edit-image" 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange}
                    />
                  </div>
                  {previewUrl && (
                    <div className="mt-4">
                      <p className="text-sm font-medium mb-2">Current Image:</p>
                      <img 
                        src={getImageUrl(previewUrl)}
                        alt="Preview" 
                        className="w-full h-40 object-contain rounded-md"
                      />
                    </div>
                  )}
                  <Button 
                    className="w-full" 
                    onClick={handleUpdateImage}
                    disabled={status === 'loading'}
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : 'Update Image'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          {status === 'loading' && heroImages.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="ml-2 text-gray-600">Loading hero images...</p>
            </div>
          ) : heroImages.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
              <p className="text-gray-500">No hero images found. Add your first image to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {heroImages.map((image) => (
                <Card key={image.id} className="overflow-hidden">
                  <div className="aspect-video relative h-48">
                    <img 
                      src={getImageUrl(image.imageUrl)}
                      alt={image.title} 
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Button 
                        size="icon" 
                        variant="destructive" 
                        className="h-8 w-8 rounded-full"
                        onClick={() => handleDeleteImage(image.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-8 w-8 rounded-full bg-white"
                        onClick={() => handleEditImage(image)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h4 className="font-semibold">{image.title}</h4>
                    <p className="text-sm text-gray-600 truncate">{image.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}