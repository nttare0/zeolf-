import React, { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { addResource, updateResource, deleteResource, publishResource, unpublishResource } from "@/slices/resourcesSlice";
import { useToast } from "@/hooks/use-toast";
import { AddResourceButton } from "@/components/ActionButtons";

interface Resource {
  id?: string;
  title: string;
  description: string;
  status?: 'draft' | 'published';
  createdAt?: number;
  updatedAt?: number;
}

interface ResourceManagementProps {
  resources: Resource[];
}

const ResourceManagement: React.FC<ResourceManagementProps> = ({ resources }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [editingResources, setEditingResources] = useState<any>({});
  const [newResource, setNewResource] = useState<Resource>({ title: "", description: "" });

  const handleSave = async (id: string) => {
    const data = editingResources[id];
    if (data && data.title && data.description) {
      try {
        await dispatch(updateResource({ id, ...data }) as any).unwrap();
        // Refresh resources after updating
        await dispatch({ type: 'resources/fetchResources' });
        setEditingResources((prev: any) => ({ ...prev, [id]: undefined }));
        toast({
          title: "Success",
          description: "Resource updated successfully",
        });
      } catch (error) {
        console.error('Failed to update resource:', error);
        toast({
          title: "Error",
          description: "Failed to update resource",
          variant: "destructive",
        });
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteResource(id)).unwrap();
      // Refresh resources after deleting
      await dispatch({ type: 'resources/fetchResources' });
      toast({
        title: "Success",
        description: "Resource deleted successfully",
      });
    } catch (error) {
      console.error('Failed to delete resource:', error);
      toast({
        title: "Error",
        description: "Failed to delete resource",
        variant: "destructive",
      });
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await dispatch(publishResource(id)).unwrap();
      toast({
        title: "Success",
        description: "Resource published successfully",
      });
    } catch (error) {
      console.error('Failed to publish resource:', error);
      toast({
        title: "Error",
        description: "Failed to publish resource",
        variant: "destructive",
      });
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      await dispatch(unpublishResource(id)).unwrap();
      toast({
        title: "Success",
        description: "Resource unpublished successfully",
      });
    } catch (error) {
      console.error('Failed to unpublish resource:', error);
      toast({
        title: "Error",
        description: "Failed to unpublish resource",
        variant: "destructive",
      });
    }
  };

  const handleCancel = (id: string) => {
    setEditingResources((prev: any) => ({ ...prev, [id]: undefined }));
  };

  const handleAddResource = async () => {
    if (newResource.title && newResource.description) {
      try {
        // Disable form during submission to prevent multiple clicks
        const addButton = document.querySelector('.add-resource-button');
        if (addButton instanceof HTMLButtonElement) {
          addButton.disabled = true;
        }
        
        await dispatch(addResource({ 
          title: newResource.title, 
          description: newResource.description,
          status: 'draft'
        } as any)).unwrap();
        
        // Refresh resources after adding
        await dispatch({ type: 'resources/fetchResources' });
        setNewResource({ title: "", description: "" });
        toast({
          title: "Success",
          description: "Resource added successfully",
        });
      } catch (error) {
        console.error('Failed to add resource:', error);
        toast({
          title: "Error",
          description: "Failed to add resource",
          variant: "destructive",
        });
      } finally {
        // Re-enable the button
        const addButton = document.querySelector('.add-resource-button');
        if (addButton instanceof HTMLButtonElement) {
          addButton.disabled = false;
        }
      }
    } else {
      // Provide feedback if fields are empty
      toast({
        title: "Validation Error",
        description: "Title and description are required",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900 mb-2">Edit Resources</h2>
      <div className="mb-6 p-4 bg-gray-50 rounded shadow">
        <h3 className="font-semibold mb-2">Add New Resource</h3>
        <Input
          value={newResource.title}
          placeholder="Title"
          onChange={e => setNewResource({ ...newResource, title: e.target.value })}
          className="mb-2"
        />
        <Textarea
          value={newResource.description}
          placeholder="Description"
          onChange={e => setNewResource({ ...newResource, description: e.target.value })}
          className="mb-2"
        />
        <AddResourceButton onClick={handleAddResource} className="add-resource-button" />
      </div>
      {resources.length === 0 && (
        <p className="text-gray-600">No resources found.</p>
      )}
      {resources.map((resource: any) => (
        <Card key={resource.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-col gap-2">
              <Input
                value={editingResources[resource.id]?.title ?? resource.title ?? ""}
                placeholder="Title"
                onChange={e => setEditingResources((prev: any) => ({ ...prev, [resource.id]: { ...prev[resource.id], title: e.target.value } }))}
                className="mb-2"
              />
              <Textarea
                value={editingResources[resource.id]?.description ?? resource.description ?? ""}
                placeholder="Description"
                onChange={e => setEditingResources((prev: any) => ({ ...prev, [resource.id]: { ...prev[resource.id], description: e.target.value } }))}
                className="mb-2"
              />
              <select
                aria-label="Resource status"
                value={editingResources[resource.id]?.status ?? resource.status ?? "draft"}
                onChange={e => setEditingResources((prev: any) => ({ ...prev, [resource.id]: { ...prev[resource.id], status: e.target.value } }))}
                className="mb-2 p-2 border rounded"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" onClick={() => handleSave(resource.id)}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleCancel(resource.id)}>
                  Cancel
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDelete(resource.id)}>
                  Delete
                </Button>
                {resource.status === "draft" ? (
                  <Button size="sm" onClick={() => handlePublish(resource.id)}>
                    Publish
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => handleUnpublish(resource.id)}>
                    Unpublish
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ResourceManagement;
