import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

// This component file contains action buttons used throughout the application
// Each button handles click events via the onClick prop passed from parent components

interface ActionButtonProps {
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

export const AddResourceButton: React.FC<ActionButtonProps> = ({ onClick, className }) => {
  // Safe click handler to prevent blank screens
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (onClick) {
        // Pass the event to the onClick handler
        onClick(e);
      }
    } catch (error) {
      console.error('AddResourceButton click error:', error);
      // Prevent the error from causing a blank screen
    }
  };
  
  return (
    <Button 
      size="sm" 
      onClick={handleClick} 
      className={`flex items-center gap-2 ${className || ''}`}
      type="button" // Explicitly set button type
    >
      <Plus className="w-4 h-4" />
      Add Resource
    </Button>
  );
};

export const CreatePostButton: React.FC<ActionButtonProps> = ({ onClick, className }) => {
  // Safe click handler to prevent blank screens
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (onClick) {
        // Pass the event to the onClick handler
        onClick(e);
      }
    } catch (error) {
      console.error('CreatePostButton click error:', error);
      // Prevent the error from causing a blank screen
    }
  };
  
  return (
    <Button 
      className={`tech-gradient text-white flex items-center gap-2 ${className || ''}`} 
      onClick={handleClick}
      type="button" // Explicitly set button type
    >
      <Plus className="w-4 h-4" />
      Create Post
    </Button>
  );
};

export const NewAppointmentButton: React.FC<ActionButtonProps> = ({ onClick, className }) => {
  // Safe click handler to prevent blank screens
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (onClick) {
        // Pass the event to the onClick handler
        onClick(e);
      }
    } catch (error) {
      console.error('NewAppointmentButton click error:', error);
      // Prevent the error from causing a blank screen
    }
  };
  
  return (
    <Button 
      onClick={handleClick} 
      className={`flex items-center gap-2 ${className || ''}`}
      type="button" // Explicitly set button type
    >
      <Plus className="w-4 h-4" />
      New Appointment
    </Button>
  );
};

export const AddNewImageButton: React.FC<ActionButtonProps> = ({ onClick, className }) => {
  // Safe click handler to prevent blank screens
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (onClick) {
        // Pass the event to the onClick handler
        onClick(e);
      }
    } catch (error) {
      console.error('AddNewImageButton click error:', error);
      // Prevent the error from causing a blank screen
    }
  };
  
  return (
    <Button 
      className={`flex items-center gap-2 ${className || ''}`} 
      onClick={handleClick}
      type="button" // Explicitly set button type
    >
      <Plus className="w-4 h-4" />
      Add New Image
    </Button>
  );
};