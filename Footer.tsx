import { Landmark, Mail, Phone, MapPin, Twitter, Linkedin, Youtube, Facebook, ArrowUpRight } from 'lucide-react';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-equity-dark text-gray-300 pt-16 pb-8 border-t-4 border-equity-amber" id="chapter-main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Chapter Bio Column */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-equity-brown rounded-lg flex items-center justify-center text-white">
                <Landmark className="w-5.5 h-5.5 text-equity-amber" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-bold text-base text-white tracking-wider">MMUST ELC</span>
                <span className="text-[9px] font-mono tracking-wider font-semibold text-equity-amber uppercase">
                  Equity Leaders Chapter
                </span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Comprising topmost KCSE academic stars and Wings to Fly alumni at Masinde Muliro University of Science and Technology, dedicated to transforming communities and championing ethical leadership.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-3 pt-2" id="footer-social-links">
              <a
                href="https://twitter.com/"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full bg-gray-800 hover:bg-equity-amber hover:text-equity-dark flex items-center justify-center transition-colors duration-200"
                title="Telegram"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full bg-gray-800 hover:bg-equity-amber hover:text-equity-dark flex items-center justify-center transition-colors duration-200"
                title="Whatsapp Channel"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full bg-gray-800 hover:bg-equity-amber hover:text-equity-dark flex items-center justify-center transition-colors duration-200"
                title="Instagram"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full bg-gray-800 hover:bg-equity-amber hover:text-equity-dark flex items-center justify-center transition-colors duration-200"
                title="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider border-b border-gray-700 pb-2">
              Explore
            </h3>
            <ul className="space-y-2 text-xs">
              {[
                { id: 'home', label: 'Home Page' },
                { id: 'about', label: 'About & Motto' },
                { id: 'events', label: 'Chapter Activities' },
                { id: 'leadership', label: 'Executive Committee' },
                { id: 'forum', label: 'Scholars Bulletin' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => setCurrentTab(link.id)}
                    className="hover:text-equity-amber transition-colors duration-150 flex items-center space-x-1"
                  >
                    <span>&rsaquo;</span>
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details Column */}
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider border-b border-gray-700 pb-2">
              Contact Us
            </h3>
            <ul className="space-y-3 text-xs text-gray-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-equity-amber mt-0.5 flex-shrink-0" />
                <span>
                  MMUST Main Campus<br />
                  Kakamega-Webuye Highway, Kakamega, Kenya
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-equity-amber flex-shrink-0" />
                <a href="mailto:mmustequityleaderschapterelp@gmail.com" className="hover:text-equity-amber transition">
                  mmustequityleaderschapterelp@gmail.com
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-equity-amber flex-shrink-0" />
                <a href="tel:+254711025000" className="hover:text-equity-amber transition">
                  +254 (0) 711 025 000
                </a>
              </li>
            </ul>
          </div>

          {/* External Affiliation Column */}
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider border-b border-gray-700 pb-2">
              Our Affiliates
            </h3>
            <div className="space-y-3 text-xs bg-gray-900 p-4 rounded-xl border border-gray-800">
              <p className="text-[11px] leading-relaxed text-gray-400">
                In partnership with the <strong>Equity Group Foundation (EGF)</strong> and <strong>Masinde Muliro University</strong> Dean of Students office.
              </p>
              <a
                href="https://equitygroupfoundation.com"
                target="_blank"
                referrerPolicy="no-referrer"
                className="inline-flex items-center space-x-1 text-xs text-equity-amber font-semibold hover:underline"
              >
                <span>Equity Group Foundation</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p id="copyright-text">
            &copy; {currentYear} MMUST Equity Leaders Chapter. All Rights Reserved.
          </p>
          <p className="mt-2 sm:mt-0 flex items-center space-x-1">
            <span>Made with Integrity by EGF Scholars &bull; Kakamega Branch</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
