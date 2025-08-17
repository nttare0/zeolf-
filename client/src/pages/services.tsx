import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Lightbulb, 
  Beaker, 
  Target, 
  Cpu, 
  Shield, 
  Users,
  CheckCircle,
  ArrowRight 
} from "lucide-react";

const services = [
  {
    icon: Lightbulb,
    title: "Technology Research",
    description: "Advanced research methodologies to explore emerging technologies and identify breakthrough opportunities for your industry.",
    features: [
      "Market Analysis & Trend Identification",
      "Technology Feasibility Studies",
      "Competitive Intelligence",
      "Patent Landscape Analysis",
      "Technology Roadmapping"
    ],
    benefits: [
      "Reduce R&D risks by 40%",
      "Accelerate time-to-market by 30%",
      "Identify new revenue streams"
    ]
  },
  {
    icon: Beaker,
    title: "Product Development",
    description: "End-to-end product development lifecycle management from concept validation to market-ready solutions.",
    features: [
      "Concept Design & Prototyping",
      "Testing & Validation",
      "Scaling & Manufacturing",
      "Quality Assurance",
      "Regulatory Compliance"
    ],
    benefits: [
      "95% success rate in product launches",
      "50% reduction in development costs",
      "Faster regulatory approvals"
    ]
  },
  {
    icon: Target,
    title: "Innovation Strategy",
    description: "Strategic innovation frameworks and methodologies to build sustainable competitive advantages and drive long-term growth.",
    features: [
      "Innovation Roadmapping",
      "Portfolio Management",
      "Partnership Development",
      "Ecosystem Building",
      "Culture Transformation"
    ],
    benefits: [
      "25% increase in innovation ROI",
      "Enhanced market positioning",
      "Improved organizational agility"
    ]
  },
  {
    icon: Cpu,
    title: "Digital Transformation",
    description: "Comprehensive digital transformation strategies leveraging AI, IoT, and emerging technologies to modernize operations.",
    features: [
      "AI & Machine Learning Integration",
      "IoT Solutions & Implementation",
      "Process Automation",
      "Data Analytics Platforms",
      "Digital Twin Development"
    ],
    benefits: [
      "60% operational efficiency gains",
      "Real-time decision making",
      "Predictive maintenance capabilities"
    ]
  },
  {
    icon: Shield,
    title: "IP & Patents",
    description: "Intellectual property strategy and patent portfolio management to protect innovations and maximize commercial value.",
    features: [
      "Patent Research & Filing",
      "IP Portfolio Management",
      "Licensing & Monetization",
      "Freedom to Operate Analysis",
      "IP Valuation & Strategy"
    ],
    benefits: [
      "200+ patents filed annually",
      "Enhanced IP portfolio value",
      "Reduced litigation risks"
    ]
  },
  {
    icon: Users,
    title: "Research Partnerships",
    description: "Strategic research collaborations with leading universities, research institutions, and technology partners worldwide.",
    features: [
      "Academic Collaborations",
      "Industry Consortiums",
      "Joint Ventures",
      "Technology Transfer",
      "Talent Exchange Programs"
    ],
    benefits: [
      "Access to cutting-edge research",
      "Shared development costs",
      "Accelerated innovation cycles"
    ]
  }
];

export default function Services() {
  return (
    <div className="min-h-screen">
      {/* Hero Section with Video Background */}
      <section className="relative py-20 overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 w-full h-full">
          <iframe
            className="absolute inset-0 w-full h-full object-cover"
            src="https://www.youtube.com/embed/ExE71CjBVwQ?autoplay=1&mute=1&loop=1&playlist=ExE71CjBVwQ&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1"
            title="ZEOLF Background Video"
            allow="autoplay; encrypted-media"
            style={{ 
              minWidth: '100%', 
              minHeight: '100%',
              transform: 'scale(1.1)',
              filter: 'brightness(0.7)'
            }}
          />
          {/* White Overlay with 50% opacity */}
          <div className="absolute inset-0 bg-white bg-opacity-50"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 mb-6">
            Comprehensive R&D Services
          </h1>
          <p className="text-xl text-slate-700 max-w-3xl mx-auto mb-8">
            From initial research to market-ready solutions, we provide end-to-end R&D services that drive innovation and accelerate your competitive advantage.
          </p>
          <Link href="/contact">
            <Button size="lg" className="bg-primary text-white hover:bg-primary/90">
              Start Your Project
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Services Detail Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {services.map((service, index) => {
              const IconComponent = service.icon;
              const isEven = index % 2 === 0;
              
              return (
                <div key={index} className={`grid lg:grid-cols-2 gap-12 items-center ${!isEven ? 'lg:grid-flow-col-dense' : ''}`}>
                  <div className={isEven ? '' : 'lg:col-start-2'}>
                    <Card className="p-8 border-0 shadow-lg">
                      <CardHeader className="p-0 mb-6">
                        <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mb-4">
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <CardTitle className="text-2xl font-bold text-slate-800">
                          {service.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <p className="text-slate-600 mb-6">{service.description}</p>
                        
                        <div className="mb-6">
                          <h4 className="font-semibold text-slate-800 mb-3">Key Features:</h4>
                          <ul className="space-y-2">
                            {service.features.map((feature, featureIndex) => (
                              <li key={featureIndex} className="flex items-center text-sm text-slate-600">
                                <CheckCircle className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mb-6">
                          <h4 className="font-semibold text-slate-800 mb-3">Benefits:</h4>
                          <ul className="space-y-2">
                            {service.benefits.map((benefit, benefitIndex) => (
                              <li key={benefitIndex} className="flex items-center text-sm text-primary font-medium">
                                <ArrowRight className="w-4 h-4 mr-2 flex-shrink-0" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Link href="/contact">
                          <Button className="tech-gradient text-white">
                            Learn More
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className={`${isEven ? '' : 'lg:col-start-1 lg:row-start-1'} bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-8 flex items-center justify-center min-h-[400px]`}>
                    <div className="text-center">
                      <div className="w-32 h-32 tech-gradient rounded-full flex items-center justify-center mx-auto mb-6">
                        <IconComponent className="w-16 h-16 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">{service.title}</h3>
                      <p className="text-slate-600">Professional R&D Solutions</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-6">
            Ready to Transform Your R&D Capabilities?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Let's discuss how our comprehensive R&D services can accelerate your innovation goals and drive competitive advantage.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="tech-gradient text-white">
                Schedule Consultation
              </Button>
            </Link>
            <Link href="/resources">
              <Button size="lg" variant="outline">
                Download Resources
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
