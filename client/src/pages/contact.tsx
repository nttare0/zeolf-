import ContactSection from "@/components/contact-section";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Clock, Globe, Users } from "lucide-react";

const officeLocations = [
  {
    city: "Kigali",
    address: "KK31Ave, Kicukiro, Kigali Rwanda",
    phone: "+250791566545",
    email: "consult@zeolf.com",
    timezone: "CAT"
  }
];

const contactMethods = [
  {
    icon: Phone,
    title: "Phone Support",
    description: "Speak directly with our R&D experts",
    contact: "+250791566545",
    availability: "Business Hours (CAT)"
  },
  {
    icon: Mail,
    title: "Email Contact",
    description: "Send us detailed project requirements",
    contact: "consult@zeolf.com",
    availability: "Response within 4 hours"
  },
  {
    icon: Users,
    title: "Video Consultation",
    description: "Schedule a detailed discussion with our team",
    contact: "Schedule Online",
    availability: "Available worldwide"
  }
];

const faqs = [
  {
    question: "What industries do you work with?",
    answer: "We work across healthcare, energy, technology, manufacturing, aerospace, and finance sectors, with deep expertise in each domain."
  },
  {
    question: "How long do typical R&D projects take?",
    answer: "Project timelines vary from 3-6 months for research studies to 12-24 months for comprehensive product development initiatives."
  },
  {
    question: "Do you offer international services?",
    answer: "Yes, we serve clients globally with offices in North America, Europe, and partnerships across Asia-Pacific regions."
  },
  {
    question: "What makes TechFlow different from other R&D firms?",
    answer: "Our unique combination of academic partnerships, industry expertise, and proven innovation methodology delivers 95% project success rates."
  }
];

export default function Contact() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-hero py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Globe className="w-16 h-16 text-white mx-auto mb-6" />
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Get in Touch
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
            Ready to accelerate your innovation journey? Our global team of R&D experts is here to help transform your ideas into breakthrough solutions.
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">How to Reach Us</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Multiple ways to connect with our team of innovation experts and start your R&D journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {contactMethods.map((method, index) => {
              const IconComponent = method.icon;
              return (
                <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-8">
                    <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{method.title}</h3>
                    <p className="text-slate-600 mb-4">{method.description}</p>
                    <div className="font-semibold text-primary mb-2">{method.contact}</div>
                    <div className="text-sm text-slate-500">{method.availability}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Contact Form */}
      <ContactSection />

      {/* Office Locations */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Our Location</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Located in Kigali, Rwanda's tech hub, we serve clients across Africa and beyond with cutting-edge R&D solutions and local expertise.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {officeLocations.map((office, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-slate-800 mb-4">{office.city}</h3>
                  <div className="space-y-3 text-slate-600">
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 mr-3 mt-0.5 text-primary flex-shrink-0" />
                      <span>{office.address}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 mr-3 text-primary" />
                      <span>{office.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-5 h-5 mr-3 text-primary" />
                      <span>{office.email}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 mr-3 text-primary" />
                      <span>Business Hours ({office.timezone})</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <div className="w-full h-full min-h-[300px] rounded-lg overflow-hidden shadow-lg">
              <iframe 
                title="ZEOLF TECHNOLOGIES LTD Office Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3987.469593614707!2d30.0738883085385!3d-1.9660683980078488!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19dca3bf5e52d18b%3A0x28c9ec8ebfc398c!2sZEOLF%20TECHNOLOGIES%20LTD!5e0!3m2!1sen!2srw!4v1755067005470!5m2!1sen!2srw" 
                className="w-full h-full border-0"
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Frequently Asked Questions</h2>
            <p className="text-xl text-slate-600">
              Get quick answers to common questions about our R&D services and processes.
            </p>
          </div>

          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold text-slate-800 mb-3">{faq.question}</h3>
                  <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency Contact */}
      <section className="py-20 bg-gradient-to-r from-slate-800 to-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Phone className="w-16 h-16 text-white mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-6">
            Need Immediate Assistance?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            For urgent R&D project needs or time-sensitive opportunities, our emergency response team is available 24/7.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <div className="text-white">
              <div className="text-2xl font-bold">+250791566545</div>
              <div className="text-slate-300">Direct Line</div>
            </div>
            <div className="text-slate-400">or</div>
            <div className="text-white">
              <div className="text-2xl font-bold">consult@zeolf.com</div>
              <div className="text-slate-300">Priority Email Support</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
