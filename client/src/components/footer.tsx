import { Link } from "wouter";
import { Zap } from "lucide-react";
import { FaInstagram, FaTwitter, FaLinkedin } from "react-icons/fa";
import zeolfLogo from "@assets/zeolf_1750447603922.png";

const footerSections = [
  {
    title: "Services",
    links: [
      { label: "Technology Research", href: "/services" },
      { label: "Product Development", href: "/services" },
      { label: "Innovation Strategy", href: "/services" },
      { label: "Digital Transformation", href: "/services" },
      { label: "IP & Patents", href: "/services" },
    ]
  },
  {
    title: "Industries",
    links: [
      { label: "Healthcare", href: "/industries" },
      { label: "Energy", href: "/industries" },
      { label: "Technology", href: "/industries" },
      { label: "Manufacturing", href: "/industries" },
      { label: "Aerospace", href: "/industries" },
    ]
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/innovation" },
      { label: "Careers", href: "/resources" },
      { label: "News & Insights", href: "/resources" },
      { label: "Partners", href: "/partners" },
      { label: "Contact", href: "/contact" },
    ]
  }
];

export default function Footer() {
  return (
    <footer className="bg-slate-800 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <Link href="/" className="flex items-center mb-4">
              <div className="w-8 h-8 flex items-center justify-center">
                <img 
                  src={zeolfLogo} 
                  alt="ZEOLF Logo" 
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = target.nextElementSibling as HTMLDivElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="w-8 h-8 tech-gradient rounded-lg hidden items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="ml-2 text-xl font-bold">ZEOLF</span>
            </Link>
            <p className="text-slate-300 mb-4">Pioneering R&D solutions for tomorrow's innovations.</p>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/zeolf_team/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors duration-200" title="Instagram">
                <FaInstagram className="w-5 h-5" />
              </a>
              <a href="https://x.com/zeolf_team" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors duration-200" title="Twitter">
                <FaTwitter className="w-5 h-5" />
              </a>
              <a href="https://www.linkedin.com/company/zeolf?originalSubdomain=rw" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors duration-200" title="LinkedIn">
                <FaLinkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section, index) => (
            <div key={index}>
              <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2 text-slate-300">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link href={link.href}>
                      <span className="hover:text-white transition-colors duration-200">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-slate-700 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-400 text-sm">
            © 2017 ZEOLF. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors duration-200">
              Privacy Policy
            </a>
            <Link href="/terms-of-service" className="text-slate-400 hover:text-white text-sm transition-colors duration-200">
              Terms of Service
            </Link>
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors duration-200">
              Cookie Policy
            </a>
            <Link href="/login">
              <span className="text-slate-500 hover:text-slate-300 text-xs transition-colors duration-200">
                Admin
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}