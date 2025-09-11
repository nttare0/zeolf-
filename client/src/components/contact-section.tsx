import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Mail, MapPin, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


export default function ContactSection() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    industry: "",
    message: ""
  });
  const [isChecked, setIsChecked] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.message) {
      toast({
        title: "Appointment Validation Error",
        description: "Please fill in all required fields to schedule your appointment.",
        variant: "destructive"
      });
      return;
    }
    if (!isChecked) {
      toast({
        title: "Appointment Confirmation Required",
        description: "Please confirm your appointment details are correct before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Get current date and add 1 day for scheduling
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + 1);
    scheduledDate.setHours(10, 0, 0, 0); // Set to 10 AM next day

    // Prepare appointment data to match admin panel format exactly
    const appointmentData = {
      clientName: `${formData.firstName} ${formData.lastName}`,
      clientEmail: formData.email,
      company: formData.company || '',
      appointmentType: formData.industry || 'consultation',
      date: scheduledDate.toISOString(),
      duration: 60, // 1 hour default duration
      status: 'scheduled',
      notes: `[Contact Form] ${formData.message}`,
      assignedTo: null
    };

    try {
      // Get the API base URL from the current window location
      const apiBaseUrl = window.location.hostname === 'localhost' 
        ? `http://${window.location.hostname}:3000` 
        : window.location.origin;
      
      const response = await fetch(`${apiBaseUrl}/api/appointments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include', // Include cookies for session handling
        body: JSON.stringify(appointmentData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('Appointment creation failed:', {
          status: response.status,
          statusText: response.statusText,
          error: data
        });
        throw new Error(data.details || data.message || 'Failed to create appointment');
      }
      toast({
        title: "Appointment Submitted!",
        description: "Thank you for scheduling an appointment. We'll confirm your booking within 24 hours.",
      });
      // Reset form
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        industry: "",
        message: ""
      });
      setIsChecked(false);
    } catch (error) {
      console.error('Error details:', error);
      toast({
        title: "Appointment Submission Failed",
        description: error instanceof Error ? error.message : "There was a problem scheduling your appointment. Please try again later or contact us directly.",
        variant: "destructive"
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const contactInfo = [
    {
      icon: Phone,
      title: "Phone",
      content: "+250791566545"
    },
    {
      icon: Mail,
      title: "Email",
      content: "consult@zeolf.com"
    },
    {
      icon: MapPin,
      title: "Office",
      content: "KK31Ave, Kicukiro, Kigali Rwanda"
    }
  ];

  const features = [
    "Free Consultation",
    "24/7 Support",
    "Global Reach",
    "Proven Results"
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Contact Information */}
          <div>
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Schedule Your Appointment</h2>
            <p className="text-xl text-slate-600 mb-8">
              Ready to discuss your needs? Schedule an appointment with our experts and let ZEOLF help transform your ideas into market-leading solutions.
            </p>

            {/* Contact Info */}
            <div className="space-y-6 mb-8">
              {contactInfo.map((info, index) => {
                const IconComponent = info.icon;
                return (
                  <div key={index} className="flex items-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{info.title}</h3>
                      <p className="text-slate-600">{info.content}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center text-sm text-slate-600">
                  <CheckCircle className="w-4 h-4 text-accent mr-2" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <Card className="bg-slate-50">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      placeholder="John"
                      className="mt-2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      placeholder="Doe"
                      className="mt-2"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="john.doe@company.com"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => handleInputChange("company", e.target.value)}
                    placeholder="Your Company Name"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Select value={formData.industry} onValueChange={(value) => handleInputChange("industry", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select Industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="bg-white rounded shadow-md">
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="energy">Energy</SelectItem>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="aerospace">Aerospace</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </div>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="message">Appointment Details *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    placeholder="Tell us about your appointment purpose and any specific requirements..."
                    className="mt-2"
                    rows={4}
                    required
                  />
                </div>

                {/* Confirmation Checkbox */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="confirmDetails"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                    className="accent-primary w-4 h-4"
                    title="Confirm the details provided are correct"
                  />
                  
                  <Label htmlFor="confirmDetails" className="text-sm select-none cursor-pointer">
                    I confirm the details provided are correct
                  </Label>
                </div>

                <Button 
                  type="submit" 
                  className="w-full tech-gradient text-white py-4 px-6 text-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  disabled={!isChecked}
                  onClick={(e) => {
                    // Ensure the form submission is triggered
                    const form = e.currentTarget.closest('form');
                    if (form) {
                      form.requestSubmit();
                    }
                  }}
                >
                  Submit Appointment
                </Button>

                <p className="text-sm text-slate-500 text-center">
                  By submitting this appointment request, you agree to our{" "}
                  <a href="#" className="text-primary hover:underline">Privacy Policy</a> and{" "}
                  <a href="#" className="text-primary hover:underline">Terms of Service</a>.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
