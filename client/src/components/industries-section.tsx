import { Card, CardContent } from "@/components/ui/card";
import { Heart, Zap, Cpu, Cog, Plane, Sprout } from "lucide-react";

const industries = [
  {
    icon: Heart,
    title: "Healthcare",
    description: "Biomaterials, cosmetic materials, nanomaterials",
    gradient: "tech-gradient"
  },
  {
    icon: Zap,
    title: "Energy",
    description: "Renewable energy, smart grids, electric mobility",
    gradient: "bg-gradient-to-br from-emerald-500 to-emerald-600"
  },
  {
    icon: Cpu,
    title: "Nanotechnology",
    description: "Nanosheet, nanotube, nanoparticles",
    gradient: "bg-gradient-to-br from-purple-500 to-purple-600"
  },
  {
    icon: Cog,
    title: "Manufacturing",
    description: "Automation, Industry 4.0, materials science",
    gradient: "bg-gradient-to-br from-orange-500 to-red-500"
  },
  {
    icon: Plane,
    title: "Aerospace",
    description: "Defense, aviation, space technology",
    gradient: "bg-gradient-to-br from-teal-500 to-cyan-500"
  },
  {
    icon: Sprout,
    title: "Agriculture",
    description: "Smart farming, precision agriculture, biotechnology",
    gradient: "bg-gradient-to-br from-green-500 to-green-600"
  }
];

export default function IndustriesSection() {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-800 mb-6">Industries We Serve</h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Our expertise spans across diverse sectors, delivering tailored R&D solutions that address industry-specific challenges and opportunities.
          </p>
        </div>

        {/* Industries Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {industries.map((industry, index) => {
            const IconComponent = industry.icon;
            return (
              <Card 
                key={index}
                className="bg-white hover:shadow-lg transition-all duration-300 text-center border border-slate-100 hover:border-primary"
              >
                <CardContent className="p-6">
                  <div className={`w-12 h-12 ${industry.gradient} rounded-lg flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">{industry.title}</h3>
                  <p className="text-sm text-slate-600">{industry.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
