import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Heart, 
  Zap, 
  Cpu, 
  Cog, 
  Plane, 
  Sprout,
  CheckCircle,
  ArrowRight,
  TrendingUp
} from "lucide-react";

const industries = [
  {
    icon: Heart,
    title: "Healthcare",
    description: "Advancing medical innovation through cutting-edge R&D in cosmetic materials, biomaterials, and nanomaterials.",
    specializations: [
      "Biomaterial Development",
      "Cosmetic Material Research",
      "Nanomaterial Solutions",
      "Medical Tools Development",
      "Regulatory Compliance"
    ],
    achievements: [
      "30+ Cosmetic industry support",
      "25+ pharmaceutical partnerships",
      "40% faster clinical trial timelines"
    ],
    caseStudy: "Our developed process of kaolin clay locally reduces costs by 60%"
  },
  {
    icon: Zap,
    title: "Energy",
    description: "Driving the future of energy through renewable technologies, smart grid solutions, and electric mobility innovations.",
    specializations: [
      "Renewable Energy Systems",
      "Smart Grid Technology",
      "Energy Storage Solutions",
      "Electric Mobility Solutions",
      "Carbon Capture Technologies"
    ],
    achievements: [
      "15+ Electric mobility projects operational",
      "Developed Hydrogen Fuel cells technology",
      "60% reduction in carbon footprint"
    ],
    caseStudy: "Created breakthrough battery technology increasing energy density by 40%"
  },
  {
    icon: Cpu,
    title: "Nanotechnology",
    description: "Pioneering advanced nanotechnology solutions including nanosheet development, nanotube engineering, and nanoparticle research.",
    specializations: [
      "Nanosheet Technology",
      "Nanotube Engineering",
      "Nanoparticle Research",
      "Nanomaterial Synthesis",
      "Nano-scale Manufacturing"
    ],
    achievements: [],
    caseStudy: ""
  },
  {
    icon: Cog,
    title: "Manufacturing",
    description: "Transforming manufacturing through Industry 4.0, automation, and advanced materials science.",
    specializations: [
      "Industrial Automation",
      "IoT Manufacturing Systems",
      "Advanced Materials",
      "Predictive Maintenance",
      "Quality Control Systems"
    ],
    achievements: [
      "70% production efficiency gains",
      "90% reduction in defect rates",
      "50% decrease in maintenance costs"
    ],
    caseStudy: "Implemented smart factory solution increasing throughput by 45%"
  },
  {
    icon: Plane,
    title: "Aerospace",
    description: "Advancing aerospace and defense technologies for aviation, space exploration, and national security.",
    specializations: [
      "Aircraft Systems Design",
      "Space Technology",
      "Defense Solutions",
      "Propulsion Systems",
      "Navigation & Control"
    ],
    achievements: [
      "15+ successful space missions",
      "30% fuel efficiency improvements",
      "Zero safety incidents"
    ],
    caseStudy: "Designed next-gen propulsion system reducing fuel consumption by 35%"
  },
  {
    icon: Sprout,
    title: "Agriculture",
    description: "Transforming agriculture through smart farming technologies, precision agriculture, and sustainable biotechnology solutions.",
    specializations: [
      "Precision Agriculture Systems",
      "Smart Irrigation Technology",
      "Crop Monitoring & Analytics",
      "Biotechnology Solutions",
      "Sustainable Farming Practices"
    ],
    achievements: [
      "50% increase in crop yields",
      "30% reduction in water usage",
      "60% decrease in pesticide use"
    ],
    caseStudy: "Developed IoT-based precision farming system increasing crop yields by 40% while reducing resource consumption"
  }
];

export default function Industries() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-hero py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Industry Expertise
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
            Deep domain knowledge across diverse industries, delivering tailored R&D solutions that address sector-specific challenges and unlock new opportunities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-primary hover:bg-blue-50">
                Discuss Your Industry
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Explore Services
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Industries Overview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Our Industry Focus</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              We combine deep industry knowledge with cutting-edge R&D capabilities to deliver transformative solutions across key sectors.
            </p>
          </div>

          <div className="space-y-20">
            {industries.map((industry, index) => {
              const IconComponent = industry.icon;
              const isEven = index % 2 === 0;
              
              return (
                <div key={index} className={`grid lg:grid-cols-2 gap-12 items-start ${!isEven ? 'lg:grid-flow-col-dense' : ''}`}>
                  <div className={isEven ? '' : 'lg:col-start-2'}>
                    <Card className="p-8 border-0 shadow-lg h-full">
                      <CardHeader className="p-0 mb-6">
                        <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mb-4">
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <CardTitle className="text-3xl font-bold text-slate-800">
                          {industry.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0 space-y-6">
                        <p className="text-slate-600 text-lg">{industry.description}</p>
                        
                        <div>
                          <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                            <Cpu className="w-5 h-5 mr-2 text-primary" />
                            Our Specializations:
                          </h4>
                          <ul className="space-y-2">
                            {industry.specializations.map((spec, specIndex) => (
                              <li key={specIndex} className="flex items-center text-slate-600">
                                <CheckCircle className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
                                {spec}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {industry.achievements && industry.achievements.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                              <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                              Key Achievements:
                            </h4>
                            <ul className="space-y-2">
                              {industry.achievements.map((achievement, achievementIndex) => (
                                <li key={achievementIndex} className="flex items-center text-primary font-medium">
                                  <ArrowRight className="w-4 h-4 mr-2 flex-shrink-0" />
                                  {achievement}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {industry.caseStudy && industry.caseStudy.trim() !== "" && (
                          <div className="bg-slate-50 p-4 rounded-lg">
                            <h5 className="font-semibold text-slate-800 mb-2">Success Story:</h5>
                            <p className="text-slate-600 italic">{industry.caseStudy}</p>
                          </div>
                        )}

                        <Link href="/contact">
                          <Button className="tech-gradient text-white">
                            Explore {industry.title} Solutions
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className={`${isEven ? '' : 'lg:col-start-1 lg:row-start-1'} bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-8 flex items-center justify-center min-h-[500px]`}>
                    <div className="text-center">
                      <div className="w-40 h-40 tech-gradient rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                        <IconComponent className="w-20 h-20 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800 mb-4">{industry.title}</h3>
                      <p className="text-slate-600 mb-6">Innovation Leader</p>
                      <div className="bg-white p-4 rounded-lg shadow-md">
                        <div className="text-3xl font-bold text-primary mb-1">
                          {index === 0 && "50+"}
                          {index === 1 && "200+"}
                          {index === 2 && "100+"}
                          {index === 3 && "70%"}
                          {index === 4 && "15+"}
                          {index === 5 && "$10M+"}
                        </div>
                        <div className="text-sm text-slate-600">
                          {index === 0 && "FDA Approvals"}
                          {index === 1 && "MW Capacity"}
                          {index === 2 && "AI Patents"}
                          {index === 3 && "Efficiency Gains"}
                          {index === 4 && "Space Missions"}
                          {index === 5 && "Transactions"}
                        </div>
                      </div>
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
            Don't See Your Industry?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Our adaptable R&D methodologies and cross-industry expertise enable us to tackle challenges across any sector. Let's discuss your specific needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="tech-gradient text-white">
                Start a Conversation
              </Button>
            </Link>
            <Link href="/partners">
              <Button size="lg" variant="outline">
                View Our Partners
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
