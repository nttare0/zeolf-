import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NewAppointmentButton } from "@/components/ActionButtons";
import { Calendar, User, Mail, Building, Clock, CheckCircle, XCircle, Edit2, Plus } from "lucide-react";
import type { Appointment } from "../../../shared/types";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface SimpleAppointmentListProps {
  appointments: Appointment[];
  isLoading: boolean;
}

interface NewAppointmentFormProps {
  onClose: () => void;
}

function NewAppointmentForm({ onClose }: NewAppointmentFormProps) {
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    company: "",
    appointmentType: "Consultation",
    date: new Date().toISOString().split('T')[0],
    time: "10:00",
    duration: 30,
    notes: "[Admin]"
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) || 30 : value
    }));
  };
  
  const validateForm = () => {
    if (!formData.clientName.trim()) {
      toast({
        title: "Validation Error",
        description: "Client name is required",
        variant: "destructive"
      });
      return false;
    }
    if (!formData.clientEmail.trim()) {
      toast({
        title: "Validation Error",
        description: "Client email is required",
        variant: "destructive"
      });
      return false;
    }
    if (!formData.date) {
      toast({
        title: "Validation Error",
        description: "Date is required",
        variant: "destructive"
      });
      return false;
    }
    if (!formData.time) {
      toast({
        title: "Validation Error",
        description: "Time is required",
        variant: "destructive"
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      // Combine date and time for the API - ensure timezone-safe
      const dateTime = new Date(`${formData.date}T${formData.time}:00`);

      const appointmentData = {
        ...formData,
        date: dateTime.toISOString(),
        status: "pending"
      };

      await apiRequest("POST", "/api/appointments", appointmentData);

      toast({
        title: "Success",
        description: "New appointment created successfully"
      });

      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create appointment. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Client Name</label>
          <input 
            type="text" 
            name="clientName" 
            value={formData.clientName} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            required 
            aria-label="Client Name"
            title="Client Name"
            placeholder="Enter client name"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Client Email</label>
          <input 
            type="email" 
            name="clientEmail" 
            value={formData.clientEmail} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            required 
            aria-label="Client Email"
            title="Client Email"
            placeholder="Enter client email"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Company (Optional)</label>
          <input 
            type="text" 
            name="company" 
            value={formData.company} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            aria-label="Company"
            title="Company"
            placeholder="Enter company (optional)"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Appointment Type</label>
          <select 
            name="appointmentType" 
            value={formData.appointmentType} 
            onChange={handleChange} 
            className="w-full p-2 border rounded"
            aria-label="Appointment Type"
            title="Appointment Type"
          >
            <option value="Consultation">Consultation</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Demo">Demo</option>
            <option value="Other">Other</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Date</label>
          <input 
            type="date" 
            name="date" 
            value={formData.date} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            required 
            aria-label="Date"
            title="Date"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Time</label>
          <input 
            type="time" 
            name="time" 
            value={formData.time} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            required 
            aria-label="Time"
            title="Time"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Duration (minutes)</label>
          <input 
            type="number" 
            name="duration" 
            value={formData.duration} 
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            min="15" 
            step="15" 
            required 
            aria-label="Duration in minutes"
            title="Duration in minutes"
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="w-full p-2 border rounded h-24"
          aria-label="Notes"
          title="Notes"
          placeholder="Enter any additional notes"
        />
      </div>
      
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit">Create Appointment</Button>
      </div>
    </form>
  );
}

export function SimpleAppointmentList({ appointments, isLoading }: SimpleAppointmentListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isNewAppointmentDialogOpen, setIsNewAppointmentDialogOpen] = useState(false);
  
  const handleConfirm = async (appointmentId: number) => {
    try {
      await apiRequest("POST", `/api/admin/appointments/${appointmentId}/confirm`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Success",
        description: "Appointment confirmed successfully"
      });
    } catch (error) {
      console.error("Failed to confirm appointment:", error);
      toast({
        title: "Error",
        description: "Failed to confirm appointment. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  const handleCancel = async (appointmentId: number) => {
    try {
      await apiRequest("POST", `/api/admin/appointments/${appointmentId}/cancel`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Success",
        description: "Appointment cancelled successfully"
      });
    } catch (error) {
      console.error("Failed to cancel appointment:", error);
      toast({
        title: "Error",
        description: "Failed to cancel appointment. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  const handleDelete = async (appointmentId: number) => {
    if (!confirm("Are you sure you want to delete this appointment? This action cannot be undone.")) {
      return;
    }

    try {
      await apiRequest("DELETE", `/api/admin/appointments/${appointmentId}`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Success",
        description: "Appointment deleted successfully"
      });
    } catch (error) {
      console.error("Failed to delete appointment:", error);
      toast({
        title: "Error",
        description: "Failed to delete appointment. Please try again.",
        variant: "destructive"
      });
    }
  };
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading appointments...</p>
      </div>
    );
  }

  if (!appointments || appointments.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 text-lg mb-2">No appointments found</p>
        <p className="text-gray-500 text-sm">Appointments will appear here once created</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Appointments</h2>
        <Dialog open={isNewAppointmentDialogOpen} onOpenChange={setIsNewAppointmentDialogOpen}>
          <DialogTrigger asChild>
            <NewAppointmentButton />
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Appointment</DialogTitle>
            </DialogHeader>
            <NewAppointmentForm onClose={() => setIsNewAppointmentDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid gap-4">
        {appointments.map((appointment) => (
          <Card key={appointment.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-blue-600" />
                    <span className="font-medium">{appointment.clientName}</span>
                    <Badge variant={
                      appointment.status === "confirmed" ? "default" :
                      appointment.status === "cancelled" ? "destructive" : 
                      "secondary"
                    }>
                      {appointment.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 mt-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">{appointment.clientEmail}</span>
                    </div>
                    
                    {appointment.company && (
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">{appointment.company}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">{appointment.duration} minutes</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600 font-medium">Type:</span>
                      <span className="text-gray-600">{appointment.appointmentType}</span>
                    </div>
                    
                    <div className="col-span-2 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">
                        {new Date(appointment.date).toLocaleString()}
                      </span>
                    </div>
                    
                    {appointment.notes && (
                      <div className="col-span-2 mt-2">
                        <p className="text-gray-600 italic">"{appointment.notes}"</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  {appointment.status === "pending" && (
                    <Button 
                      size="sm" 
                      variant="default" 
                      className="w-full"
                      onClick={() => handleConfirm(appointment.id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" /> Confirm
                    </Button>
                  )}
                  
                  {appointment.status !== "cancelled" && (
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="w-full"
                      onClick={() => handleCancel(appointment.id)}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> Cancel
                    </Button>
                  )}
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleDelete(appointment.id)}
                  >
                    <XCircle className="w-4 h-4 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}