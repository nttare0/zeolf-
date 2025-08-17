import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Beaker, Target, Cpu, Shield, Users, CheckCircle } from "lucide-react";

const services = [
  {
    icon: Lightbulb,
    title: "Technology Research",
    description: "Advanced research methodologies to explore emerging technologies and identify breakthrough opportunities for your industry.",
    features: [
      "Market Analysis & Trend Identification",
      "Technology Feasibility Studies",
      "Competitive Intelligence"
    ],
    gradient: "service-gradient-1",
    iconGradient: "tech-gradient"
  },
  {
    icon: Beaker,
    title: "Product Development",
    description: "End-to-end product development lifecycle management from concept validation to market-ready solutions.",
    features: [
      "Concept Design & Prototyping",
      "Testing & Validation",
      "Scaling & Manufacturing"
    ],
    gradient: "service-gradient-2",
    iconGradient: "bg-gradient-to-br from-emerald-500 to-emerald-600"
  },
  {
    icon: Target,
    title: "Innovation Strategy",
    description: "Strategic innovation frameworks and methodologies to build sustainable competitive advantages and drive long-term growth.",
    features: [
      "Innovation Roadmapping",
      "Portfolio Management",
      "Partnership Development"
    ],
    gradient: "service-gradient-3",
    iconGradient: "bg-gradient-to-br from-purple-500 to-purple-600"
  },
  {
    icon: Cpu,
    title: "Digital Transformation",
    description: "Comprehensive digital transformation strategies leveraging AI, IoT, and emerging technologies to modernize operations.",
    features: [
      "AI & Machine Learning Integration",
      "IoT Solutions & Implementation",
      "Process Automation"
    ],
    gradient: "service-gradient-4",
    iconGradient: "bg-gradient-to-br from-orange-500 to-red-500"
  },
  {
    icon: Shield,
    title: "IP & Patents",
    description: "Intellectual property strategy and patent portfolio management to protect innovations and maximize commercial value.",
    features: [
      "Patent Research & Filing",
      "IP Portfolio Management",
      "Licensing & Monetization"
    ],
    gradient: "service-gradient-5",
    iconGradient: "bg-gradient-to-br from-teal-500 to-cyan-500"
  },
  {
    icon: Users,
    title: "Research Partnerships",
    description: "Strategic research collaborations with leading universities, research institutions, and technology partners worldwide.",
    features: [
      "Academic Collaborations",
      "Industry Consortiums",
      "Joint Ventures"
    ],
    gradient: "service-gradient-6",
    iconGradient: "bg-gradient-to-br from-indigo-500 to-primary"
  }
];

export default function ServicesSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-800 mb-6">Our R&D Services</h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Comprehensive research and development solutions designed to accelerate your innovation pipeline and establish sustainable competitive advantages in rapidly evolving markets.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card 
                key={index}
                className={`${service.gradient} p-8 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105 border border-slate-100`}
              >
                <CardContent className="p-0">
                  <div className={`w-16 h-16 ${service.iconGradient} rounded-xl flex items-center justify-center mb-6`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-4">{service.title}</h3>
                  <p className="text-slate-600 mb-6">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
