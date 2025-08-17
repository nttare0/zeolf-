import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Users, 
  GraduationCap, 
  Building, 
  Globe, 
  Award,
  Handshake,
  ArrowRight,
  CheckCircle,
  Target,
  Lightbulb
} from "lucide-react";

const partnerTypes = [
  {
    icon: GraduationCap,
    title: "Academic Partners",
    description: "Leading universities and research institutions driving fundamental research and innovation.",
    count: "50+",
    examples: ["MIT", "Stanford", "Oxford", "ETH Zurich", "Tokyo University"],
    benefits: ["Access to cutting-edge research", "Top-tier talent pipeline", "Collaborative funding opportunities"]
  },
  {
    icon: Building,
    title: "Industry Partners",
    description: "Fortune 500 companies and innovative startups accelerating technology commercialization.",
    count: "150+",
    examples: ["Technology Giants", "Healthcare Leaders", "Energy Companies", "Manufacturing Firms", "Financial Institutions"],
    benefits: ["Market validation", "Scale-up opportunities", "Industry expertise"]
  },
  {
    icon: Globe,
    title: "Government Partners",
    description: "National laboratories and government agencies supporting strategic research initiatives.",
    count: "25+",
    examples: ["National Labs", "Defense Agencies", "Health Institutes", "Energy Departments", "Space Organizations"],
    benefits: ["Strategic funding", "National priorities alignment", "Regulatory guidance"]
  }
];

const partnershipModels = [
  {
    icon: Handshake,
    title: "Strategic Alliances",
    description: "Long-term partnerships for sustained innovation and market development.",
    features: ["Joint research programs", "Shared IP development", "Co-marketing initiatives", "Technology exchange"]
  },
  {
    icon: Target,
    title: "Project Consortiums",
    description: "Multi-partner collaborations tackling complex industry challenges.",
    features: ["Risk sharing", "Resource pooling", "Accelerated timelines", "Industry standards development"]
  },
  {
    icon: Lightbulb,
    title: "Innovation Networks",
    description: "Dynamic ecosystems fostering continuous innovation and knowledge transfer.",
    features: ["Open innovation platforms", "Talent exchange programs", "Best practice sharing", "Continuous learning"]
  }
];

const successStories = [
  {
    title: "Healthcare Breakthrough Consortium",
    partners: "MIT, Johnson & Johnson, NIH",
    outcome: "Developed revolutionary drug delivery system reducing treatment time by 50%",
    impact: "$500M market opportunity identified",
    timeline: "18 months"
  },
  {
    title: "Clean Energy Innovation Alliance",
    partners: "Stanford, Tesla, DOE",
    outcome: "Created next-generation battery technology with 40% efficiency improvement",
    impact: "Licensed to 10+ manufacturers globally",
    timeline: "24 months"
  },
  {
    title: "AI Ethics Research Network",
    partners: "Oxford, Google, European Commission",
    outcome: "Established industry-wide AI governance framework",
    impact: "Adopted by 100+ organizations worldwide",
    timeline: "12 months"
  }
];

export default function Partners() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-hero py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Users className="w-16 h-16 text-white mx-auto mb-6" />
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Strategic Partnerships
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
            Collaboration amplifies innovation. We partner with leading organizations worldwide to accelerate breakthrough discoveries and bring transformative solutions to market faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-primary hover:bg-blue-50">
                Become a Partner
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/innovation">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Our Innovation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Partner Types */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Our Partner Ecosystem</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              A diverse network of world-class organizations spanning academia, industry, and government, united in driving innovation forward.
            </p>
          </div>

          <div className="space-y-12">
            {partnerTypes.map((partnerType, index) => {
              const IconComponent = partnerType.icon;
              return (
                <Card key={index} className="border-0 shadow-lg overflow-hidden">
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-3 gap-0">
                      <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-8 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 tech-gradient rounded-xl flex items-center justify-center mb-4">
                          <IconComponent className="w-10 h-10 text-white" />
                        </div>
                        <div className="text-3xl font-bold text-primary mb-2">{partnerType.count}</div>
                        <div className="text-slate-600">Active Partners</div>
                      </div>
                      <div className="lg:col-span-2 p-8">
                        <h3 className="text-2xl font-bold text-slate-800 mb-4">{partnerType.title}</h3>
                        <p className="text-slate-600 mb-6">{partnerType.description}</p>
                        
                        <div className="mb-6">
                          <h4 className="font-semibold text-slate-800 mb-3">Partner Examples:</h4>
                          <div className="flex flex-wrap gap-2">
                            {partnerType.examples.map((example, exampleIndex) => (
                              <span key={exampleIndex} className="px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full">
                                {example}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-slate-800 mb-3">Partnership Benefits:</h4>
                          <ul className="space-y-2">
                            {partnerType.benefits.map((benefit, benefitIndex) => (
                              <li key={benefitIndex} className="flex items-center text-slate-600">
                                <CheckCircle className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Partnership Models */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Partnership Models</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Flexible collaboration frameworks designed to maximize innovation outcomes and create mutual value for all partners.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {partnershipModels.map((model, index) => {
              const IconComponent = model.icon;
              return (
                <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mb-4">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl font-bold text-slate-800">
                      {model.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-6">{model.description}</p>
                    <ul className="space-y-2">
                      {model.features.map((feature, featureIndex) => (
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

      {/* Success Stories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Partnership Success Stories</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Real partnerships, real results. Discover how our collaborative approach has delivered breakthrough innovations and measurable impact.
            </p>
          </div>

          <div className="space-y-12">
            {successStories.map((story, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="grid lg:grid-cols-3 gap-8">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-3">{story.title}</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-slate-700">Partners:</span>
                          <span className="text-slate-600 ml-1">{story.partners}</span>
                        </div>
                        <div>
                          <span className="font-medium text-slate-700">Timeline:</span>
                          <span className="text-slate-600 ml-1">{story.timeline}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 mb-2">Outcome:</h4>
                      <p className="text-slate-600 mb-4">{story.outcome}</p>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="font-semibold text-primary">{story.impact}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="w-24 h-24 bg-gradient-to-br from-accent/20 to-accent/30 rounded-full flex items-center justify-center">
                        <Award className="w-12 h-12 text-accent" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Benefits */}
      <section className="py-20 bg-gradient-to-r from-slate-800 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">Why Partner with TechFlow?</h2>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              Join a network of innovators committed to pushing the boundaries of what's possible.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Accelerated Innovation</h3>
              <p className="text-slate-300 text-sm">50% faster time-to-market through collaborative R&D</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Global Reach</h3>
              <p className="text-slate-300 text-sm">Access to worldwide markets and distribution networks</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Expert Network</h3>
              <p className="text-slate-300 text-sm">Connect with 1000+ researchers and industry experts</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Proven Success</h3>
              <p className="text-slate-300 text-sm">200+ successful partnerships and $2B+ value created</p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-slate-800 hover:bg-slate-100">
                Start a Partnership Discussion
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
