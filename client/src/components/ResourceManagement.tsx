import React, { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { addResource, updateResource } from "@/slices/resourcesSlice";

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
  const [editingResources, setEditingResources] = useState<any>({});
  const [newResource, setNewResource] = useState<Resource>({ title: "", description: "" });

  const handleSave = async (id: string) => {
    const data = editingResources[id];
    if (data && data.title && data.description) {
      try {
        await dispatch(updateResource({ id, ...data }) as any).unwrap();
        setEditingResources((prev: any) => ({ ...prev, [id]: undefined }));
      } catch (error) {
        console.error('Failed to update resource:', error);
      }
    }
  };

  const handleCancel = (id: string) => {
    setEditingResources((prev: any) => ({ ...prev, [id]: undefined }));
  };

  const handleAddResource = async () => {
    if (newResource.title && newResource.description) {
      try {
        console.log('Attempting to add resource:', newResource);
        await dispatch(addResource({ 
          title: newResource.title, 
          description: newResource.description,
          status: 'draft'
        } as any)).unwrap();
        console.log('Resource added successfully');
        setNewResource({ title: "", description: "" });
      } catch (error) {
        console.error('Failed to add resource:', error);
      }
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
        <Button size="sm" onClick={handleAddResource}>
          Add Resource
        </Button>
      </div>
      {resources.length === 0 && (
        <p className="text-gray-600">No resources found.</p>
      )}
      {resources.map((resource: any) => (
        <Card key={resource.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-4" style={{ backgroundColor: '#fff', boxShadow: '0 4px 32px rgba(0,0,0,0.15)', borderRadius: '1rem', color: '#222' }}>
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
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleSave(resource.id)}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleCancel(resource.id)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ResourceManagement;
