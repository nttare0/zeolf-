import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronRight, Lightbulb, Users, Award, ArrowLeft, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";

// Import slide images
import slideImage1 from "@assets/025a4e95-1858-4839-82fc-48d488e20b60_1750448166339.jpg";
import slideImage2 from "@assets/dc8be7ae-6212-4b61-9004-f61f2df54afe_1750448240070.jpg";
import slideImage3 from "@assets/IMG_0116_1750449239733.jpg";
import slideImage4 from "@assets/IMG_1198_1750449239734.jpg";
import slideImage5 from "@assets/IMG_0065_1750449239734.jpg";
import slideImage6 from "@assets/IMG_2618_1750449239735.jpg";
import slideImage7 from "@assets/IMG_2611_1750449239735.jpg";

const slides = [
  {
    image: slideImage1,
    title: "Agricultural Innovation",
    description: "Transforming farming with advanced transportation and logistics solutions"
  },
  {
    image: slideImage2,
    title: "Industrial Development",
    description: "Building the infrastructure for tomorrow's manufacturing capabilities"
  },
  {
    image: slideImage3,
    title: "Foundation Engineering",
    description: "Creating robust foundations for sustainable development projects"
  },
  {
    image: slideImage4,
    title: "Transportation Solutions",
    description: "Innovative vehicle solutions for emerging markets and communities"
  },
  {
    image: slideImage5,
    title: "Business Forums",
    description: "Connecting global leaders to drive African development initiatives"
  },
  {
    image: slideImage6,
    title: "Material Innovation",
    description: "Advanced materials research for next-generation applications"
  },
  {
    image: slideImage7,
    title: "Technology Integration",
    description: "Seamlessly integrating cutting-edge technology into traditional industries"
  }
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="absolute inset-0 bg-black/20"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          {/* Content Side */}
          <div className="text-center lg:text-left space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
                Innovation that{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-emerald-200">
                  Transforms Industries
                </span>
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto lg:mx-0">
                ZEOLF pioneers breakthrough R&D solutions that revolutionize traditional industries through cutting-edge technology, sustainable practices, and strategic innovation frameworks.
              </p>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/contact">
                <Button size="lg" className="tech-gradient text-white hover:opacity-90 group">
                  Start Your Innovation Journey
                  <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
                  Explore Solutions
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start mb-2">
                  <Lightbulb className="w-6 h-6 text-blue-300 mr-2" />
                  <h3 className="text-3xl font-bold text-white">500+</h3>
                </div>
                <p className="text-blue-200">Innovation Projects</p>
              </div>
              
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start mb-2">
                  <Users className="w-6 h-6 text-emerald-300 mr-2" />
                  <h3 className="text-3xl font-bold text-white">100+</h3>
                </div>
                <p className="text-blue-200">Expert Researchers</p>
              </div>
              
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start mb-2">
                  <Award className="w-6 h-6 text-orange-300 mr-2" />
                  <h3 className="text-3xl font-bold text-white">50+</h3>
                </div>
                <p className="text-blue-200">Industry Awards</p>
              </div>
            </div>
          </div>

          {/* Image Slideshow Side */}
          <div className="relative">
            <div className="relative h-[600px] w-full rounded-2xl overflow-hidden shadow-2xl">
              {/* Slideshow Container */}
              <div className="relative h-full w-full">
                {slides.map((slide, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                      index === currentSlide ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    
                    {/* Slide Content Overlay */}
                    <div className="absolute bottom-8 left-8 right-8 text-white">
                      <h3 className="text-2xl font-bold mb-2">{slide.title}</h3>
                      <p className="text-sm text-gray-200 opacity-90">{slide.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Controls */}
              <button
                onClick={prevSlide}
                title="Previous Slide"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                title="Next Slide"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
              >
                <ArrowRight className="w-5 h-5" />
              </button>

              {/* Slide Indicators */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    title={`Go to slide ${index + 1}`}
                    className={`w-3 h-3 rounded-full transition-all duration-200 ${
                      index === currentSlide 
                        ? 'bg-white scale-110' 
                        : 'bg-white/50 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Floating Enhancement Elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-emerald-400/20 rounded-full backdrop-blur-sm border border-white/10"></div>
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full backdrop-blur-sm border border-white/10"></div>
          </div>
        </div>
      </div>
    </section>
  );
}