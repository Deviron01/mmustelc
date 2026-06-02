import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, Award, HelpCircle, Users, TreePine, GraduationCap } from 'lucide-react';

interface HeroProps {
  onJoinUs: () => void;
  onExploreEvents: () => void;
  isLoggedIn: boolean;
}

export default function Hero({ onJoinUs, onExploreEvents, isLoggedIn }: HeroProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const backgroundImages = [
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1920&auto=format&fit=crop', // Scholars Collaborating
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1920&auto=format&fit=crop', // Leadership Workshop
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1920&auto=format&fit=crop', // Community Volunteers
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1920&auto=format&fit=crop', // Mentorship / Youth Scholars
    'https://images.unsplash.com/photo-1525921429624-479b6c294521?q=80&w=1920&auto=format&fit=crop'  // Team Achievement
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % backgroundImages.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [backgroundImages.length]);
  
  const stats = [
    {
      id: 'stat-scholars',
      value: '250+',
      label: 'W2f & Elimu Scholars',
      description: 'Actively studying at MMUST',
      icon: Users,
      color: 'bg-orange-50 text-equity-amber'
    },
    {
      id: 'stat-hours',
      value: '120+ hr/year',
      label: 'Volunteer Hours',
      description: 'Dedicated to community service',
      icon: TreePine,
      color: 'bg-red-50 text-equity-brown'
    },
    {
      id: 'stat-events',
      value: '24+',
      label: 'Annual Outreaches',
      description: 'Seminars, planting & charity',
      icon: Award,
      color: 'text-amber-700 bg-amber-50'
    },
    {
      id: 'stat-mentees',
      value: '500+',
      label: 'High School Mentees',
      description: 'Wings to Fly & local outreach',
      icon: GraduationCap,
      color: 'bg-stone-100 text-stone-800'
    }
  ];

  return (
    <div className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 min-h-[620px] flex flex-col justify-center" id="hero-banner">
      {/* Background Image Carousel - Sliding Left */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-stone-900">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={currentImageIndex}
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: '0%', opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            <div className="absolute inset-0 bg-equity-brown/60 z-10" />
            <img
              src={backgroundImages[currentImageIndex]}
              alt={`Scenic EGF Leadership Background ${currentImageIndex + 1}`}
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </AnimatePresence>
        
        {/* Elegant backdrop overlay inspired by the official equitygroupfoundation.com portal */}
        {/* Keeps high legibility on the left text side and opens up into beautiful clear image visibility on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-white/10 lg:from-[#FCFAF6] lg:via-[#FCFAF6]/75 lg:to-transparent z-10 pointer-events-none" />
      </div>

      {/* Decorative ambient blobs (positioned above slider overlay, below text content) */}
      <div className="absolute top-1/4 left-10 w-72 h-72 bg-orange-200/20 rounded-full blur-3xl z-10 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-equity-brown/5 rounded-full blur-3xl z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-center">
          
          {/* Main Copy Area */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 bg-amber-100/50 border border-amber-200 rounded-full px-4 py-1.5 text-xs font-semibold text-equity-brown"
            >
              <Sparkles className="w-3.5 h-3.5 text-equity-amber" />
              <span>Wings To Fly & Equity Leaders Program</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 tracking-tight leading-tight"
            >
              MMUST <br />
              <span className="text-equity-brown">Equity Leaders</span> Chapter
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white/95 border-l-4 border-equity-amber p-4 rounded-r-2xl shadow-xs max-w-xl mx-auto lg:mx-0"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#231F20]/60 font-mono">
                Chapter Motto
              </p>
              <p className="text-lg font-heading font-semibold text-equity-brown italic mt-1">
                &ldquo;An Epitome Of Leadership&rdquo;
              </p>
            </motion.div>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              Welcome to the elite community of high-potential university students in Kakamega. Powered by the Equity Group Foundation, we synergize academic rigor with social action, bringing positive mentorship, medical outreach, and financial literacy to Western Kenya.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <button
                id="hero-register-btn"
                onClick={onJoinUs}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-equity-brown hover:bg-amber-900 text-white font-semibold py-3 px-6 rounded-xl transition duration-200 transform active:scale-95 shadow-lg shadow-equity-brown/20"
              >
                <span>{isLoggedIn ? 'Access Scholar Dashboard' : 'Register as Scholar'}</span>
                <ArrowRight className="w-4 h-4 text-equity-amber" />
              </button>

              <button
                id="hero-events-btn"
                onClick={onExploreEvents}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white hover:bg-orange-50/50 text-equity-brown font-semibold py-3 px-6 rounded-xl border border-orange-200/70 transition duration-200 transform active:scale-95"
              >
                <span>Explore Activities</span>
              </button>
            </motion.div>
          </div>

          {/* Graphical/Illustrative Area */}
          <div className="mt-12 lg:mt-0 lg:col-span-5 relative">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="bg-white/90 backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-orange-100 shadow-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-mono tracking-wider font-bold text-equity-brown uppercase bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                  About Our Network
                </span>
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-start space-x-3.5 pb-4 border-b border-gray-100">
                  <div className="p-2 rounded-lg bg-orange-50 text-equity-brown">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-sm text-gray-800">Equity Leaders Program</h4>
                    <p className="text-xs text-gray-500 leading-snug">
                      Nurtures the top-selected academic students through university and aligns them with global career options.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5 pb-4 border-b border-gray-100">
                  <div className="p-2 rounded-lg bg-amber-50 text-equity-amber">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-sm text-gray-800">Social Impact Pillars</h4>
                    <p className="text-xs text-gray-500 leading-snug">
                      Academic Excellence, Leadership Development, Community Outreaches, and Financial Education.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="p-2 rounded-lg bg-red-50 text-red-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-sm text-gray-800 font-sans">EGF & Wings To Fly</h4>
                    <p className="text-xs text-gray-500 leading-snug">
                      Partnered with Equity Group Foundation for permanent community mentorship models.
                    </p>
                  </div>
                </div>
              </div>

              {/* Dynamic Chapter Card Overlay decorative badge */}
              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                <div className="flex -space-x-2">
                  <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150" alt="Avatar 1" />
                  <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150" alt="Avatar 2" />
                  <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150" alt="Avatar 3" />
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-equity-brown text-white text-[10px] font-bold flex items-center justify-center">
                    +150
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-800">Weekly Assembly</p>
                  <p className="text-[10px] text-gray-400">At MMUST MCU, Wed 5PM</p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Statistical Metrics Block */}
        <div className="mt-16 sm:mt-24" id="chapter-scaffolded-stats">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * idx }}
                  className="bg-white/80 border border-orange-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl sm:text-3xl font-heading font-extrabold text-gray-900 tracking-tight">
                      {stat.value}
                    </span>
                    <div className={`p-2 rounded-lg ${stat.color}`}>
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-gray-800 tracking-tight line-clamp-1">
                      {stat.label}
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                      {stat.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Navigation Indicators */}
        <div id="slide-indicators" className="mt-10 flex justify-center items-center space-x-2.5 relative z-20">
          {backgroundImages.map((_, idx) => (
            <button
              key={`indicator-${idx}`}
              onClick={() => setCurrentImageIndex(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer ${
                currentImageIndex === idx 
                  ? 'bg-equity-brown w-9' 
                  : 'bg-equity-brown/20 hover:bg-equity-brown/40 w-2.5'
              }`}
              title={`View slide ${idx + 1}`}
              aria-label={`Go to background slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
