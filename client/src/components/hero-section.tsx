import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronRight, Lightbulb, Users, Award, ArrowLeft, ArrowRight } from "lucide-react";
import type { useState as UseState, useEffect as UseEffect } from "react";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchHeroImages, selectHeroImages } from "@/slices/heroImagesSlice";
import type { AppDispatch } from "@/store";

// Fallback SVG for image loading errors
const fallbackSvg = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22800%22%20height%3D%22600%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22%23CCCCCC%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22300%22%20font-family%3D%22Arial%22%20font-size%3D%2236%22%20text-anchor%3D%22middle%22%20fill%3D%22%23666666%22%3EImage%20Not%20Found%3C%2Ftext%3E%3C%2Fsvg%3E';

// Fallback slides if no images are in the store
const fallbackSlides = [
  {
    image: "http://localhost:3000/assets/zeolf_1750447603922.png", // Use absolute URL to server
    title: "Agricultural Innovation",
    description: "Transforming farming with advanced transportation and logistics solutions"
  },
  {
    image: "http://localhost:3000/assets/zeolf_1750447603922.png", // Use absolute URL to server
    title: "Industrial Development",
    description: "Building the infrastructure for tomorrow's manufacturing capabilities"
  }
];

// Construct image URL with proper base URL
const getImageUrl = (imagePath: string) => {
  // If it's a data URL, return as is
  if (imagePath.startsWith('data:')) return imagePath;
  
  // If it's an absolute URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  
  // If it's a relative path starting with /src, it's a local asset in the client
  if (imagePath.startsWith('/src')) return imagePath;
  
  // Get the API base URL from the current window location
  const apiBaseUrl = window.location.hostname === 'localhost' 
    ? `http://${window.location.hostname}:3000` 
    : window.location.origin;
  
  // For server assets, ensure they have the correct path format
  // The server is serving assets from /assets route
  if (imagePath.startsWith('/assets')) {
    return `${apiBaseUrl}${imagePath}`;
  }
  
  // For any other path, assume it's a server asset
  return `${apiBaseUrl}/assets${!imagePath.startsWith('/') ? '/' : ''}${imagePath}`;
};

export default function HeroSection() {
  const dispatch: AppDispatch = useDispatch();
  const heroImages = useSelector(selectHeroImages);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Use heroImages from Redux store if available, otherwise use fallback slides
  const slides = heroImages.length > 0 
    ? heroImages.map(img => ({
        image: img.imageUrl,
        title: img.title,
        description: img.description
      }))
    : fallbackSlides;
    
  console.log('Slides:', slides);

  useEffect(() => {
    // Fetch hero images from the API
    dispatch(fetchHeroImages());
  }, [dispatch]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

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
                <Button 
                  size="lg" 
                  className="tech-gradient text-white hover:opacity-90 group"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = '/contact';
                  }}
                >
                  Start Your Innovation Journey
                  <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/services">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = '/services';
                  }}
                >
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
                      src={getImageUrl(slide.image)}
                      alt={slide.title || 'Hero Image'}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        console.error('Failed to load image:', slide.image);
                        e.currentTarget.src = fallbackSvg;
                      }}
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