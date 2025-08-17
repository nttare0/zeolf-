import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Lightbulb, 
  Target, 
  Rocket, 
  Users, 
  Award, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Globe,
  Zap
} from "lucide-react";

const innovationPillars = [
  {
    icon: Lightbulb,
    title: "Research Excellence",
    description: "Fundamental research drives breakthrough innovations",
    metrics: "500+ Research Projects"
  },
  {
    icon: Target,
    title: "Strategic Focus",
    description: "Targeted innovation aligned with market needs",
    metrics: "95% Success Rate"
  },
  {
    icon: Rocket,
    title: "Rapid Prototyping",
    description: "Fast iteration cycles accelerate development",
    metrics: "60% Faster TTM"
  },
  {
    icon: Users,
    title: "Collaborative Approach",
    description: "Cross-functional teams drive innovation",
    metrics: "150+ Expert Network"
  }
];

const innovationProcess = [
  {
    step: "01",
    title: "Discovery & Ideation",
    description: "Identify opportunities through market research, trend analysis, and collaborative brainstorming sessions.",
    deliverables: ["Market opportunity assessment", "Technology landscape analysis", "Innovation roadmap"]
  },
  {
    step: "02",
    title: "Concept Development",
    description: "Transform ideas into viable concepts through feasibility studies and preliminary design work.",
    deliverables: ["Concept validation", "Technical feasibility studies", "Business case development"]
  },
  {
    step: "03",
    title: "Prototyping & Testing",
    description: "Build and test prototypes to validate concepts and refine solutions before full development.",
    deliverables: ["Functional prototypes", "Performance validation", "User feedback integration"]
  },
  {
    step: "04",
    title: "Development & Scale",
    description: "Full-scale development with rigorous testing, quality assurance, and preparation for market launch.",
    deliverables: ["Production-ready solutions", "Quality certifications", "Go-to-market strategy"]
  }
];

const innovations = [
  {
    title: "science publication",
    category: "Material science",
    impact: "60% faster diagnosis times",
    description: "Study of materials’ properties, structures, and performance to innovate and improve scientific application."
  },
  {
    title: "Hydrogen Fuel Cell Technology",
    category: "Energy",
    impact: "40% energy density increase",
    description: "Breakthrough HFC technology leveraging hydrogen effects for superior energy storage and energy material."
  },
  {
    title: "Smart Manufacturing System",
    category: "Industry 4.0",
    impact: "45% throughput improvement",
    description: "Integrated IoT and AI solution that optimizes manufacturing processes in real-time."
  }
];

export default function Innovation() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-hero py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                Innovation That Transforms Industries
              </h1>
              <p className="text-xl text-blue-100 mb-8">
                We don't just research – we revolutionize. Our innovation methodology combines cutting-edge research with practical application to create solutions that redefine what's possible.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/contact">
                  <Button size="lg" className="bg-white text-primary hover:bg-blue-50">
                    Start Innovating
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                    Our Approach
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="w-80 h-80 gradient-hero rounded-full opacity-20 absolute -top-10 -right-10"></div>
                <div className="w-64 h-64 bg-white/10 rounded-full backdrop-blur-sm border border-white/20 flex items-center justify-center">
                  <Zap className="w-32 h-32 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Innovation Pillars */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Our Innovation Pillars</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Four core principles that drive our innovation success and deliver transformative results for our clients.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {innovationPillars.map((pillar, index) => {
              const IconComponent = pillar.icon;
              return (
                <Card key={index} className="text-center p-6 border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-0">
                    <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{pillar.title}</h3>
                    <p className="text-slate-600 mb-4">{pillar.description}</p>
                    <div className="bg-slate-50 py-2 px-4 rounded-lg">
                      <span className="text-primary font-semibold">{pillar.metrics}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Innovation Process */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Our Innovation Process</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              A proven methodology that takes ideas from concept to commercialization with precision and speed.
            </p>
          </div>

          <div className="space-y-12">
              {innovationProcess.map((process, index) => (
                <Card key={index} className="border-0 shadow-lg overflow-hidden">
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-3 gap-0">
                      <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-8 text-white">
                        <div className="text-4xl font-bold mb-2">{process.step}</div>
                        <h3 className="text-2xl font-bold mb-4">{process.title}</h3>
                        <p className="text-blue-100">{process.description}</p>
                      </div>
                      <div className="lg:col-span-2 p-8">
                        <h4 className="font-semibold text-slate-800 mb-4">Key Deliverables:</h4>
                        <ul className="space-y-3">
                          {process.deliverables.map((deliverable, deliverableIndex) => (
                            <li key={deliverableIndex} className="flex items-center text-slate-600">
                              <CheckCircle className="w-5 h-5 text-accent mr-3 flex-shrink-0" />
                              {deliverable}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      </section>

      {/* Recent Innovations */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Recent Breakthrough Innovations</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Showcasing our latest innovations that are transforming industries and creating new market opportunities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {innovations.map((innovation, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <span className={
                      ["Material science", "Energy", "Industry 4.0"].includes(innovation.category)
                        ? "px-3 py-1 bg-primary/10 text-blue-700 text-sm font-medium rounded-full"
                        : "px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full"
                    }>
                      {innovation.category}
                    </span>
                    <Award className="w-5 h-5 text-accent" />
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-800">
                    {innovation.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">{innovation.description}</p>
                  <div className="flex items-center text-blue-700 font-semibold">
                    <TrendingUp className="w-4 h-4 mr-2 text-blue-700" />
                    {innovation.impact}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Global Impact */}
      <section className="py-20 bg-gradient-to-r from-slate-800 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Globe className="w-16 h-16 text-white mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-6">Global Innovation Impact</h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-12">
            Our innovations reach across continents, transforming industries and improving lives worldwide.
          </p>
          
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">5+</div>
              <div className="text-slate-300">Countries Served</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">10+</div>
              <div className="text-slate-300">Patents Filed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">$2M+</div>
              <div className="text-slate-300">Market Value Created</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">1M+</div>
              <div className="text-slate-300">Lives Impacted</div>
            </div>
          </div>

          <Link href="/contact">
            <Button size="lg" className="bg-white text-slate-800 hover:bg-slate-100">
              Join Our Innovation Journey
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
