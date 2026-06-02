import { motion } from 'motion/react';
import { Target, Compass, Sparkles, Award, ShieldCheck, HeartHandshake } from 'lucide-react';

export default function AboutSection() {
  const values = [
    {
      title: 'Ethical Leadership',
      description: 'Nurturing sound character, responsibility, and transparent governance modeled around Equity standards.',
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-emerald-700'
    },
    {
      title: 'Social Transformation',
      description: 'Caring for local Kakamega societies through targeted volunteer missions and green policies.',
      icon: HeartHandshake,
      color: 'bg-red-50 text-red-600'
    },
    {
      title: 'Innovation & Growth',
      description: 'Fostering peer research, coding competence, and future-ready financial literacies.',
      icon: Sparkles,
      color: 'bg-teal-50 text-teal-700'
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-white" id="chapter-about-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* About Info & Motto Header Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
          
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 text-xs font-mono tracking-widest font-semibold uppercase text-equity-amber">
              <span>Chapter Foundations</span>
            </div>
            
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              About MMUST <span className="text-equity-brown">Equity Leaders Chapter</span>
            </h2>
            
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              The Masinde Muliro University of Science and Technology (MMUST) Equity Leaders Chapter (ELC)
               is a student-led organization uniting beneficiaries of the prestigious <strong>Wings to Fly program</strong> and the <strong>Equity Leaders Program (ELP)</strong>.
                Under the patronage of the Equity Group Foundation (EGF), our chapter serves as a regional locus for leadership, social transformation, and academic mentorship.
            </p>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We seek to convert elite academic success into practical, sustainable initiatives that meet localized developmental goals in Kakamega. Our members hold workshops, guide local schools, and create peer groups designed to maximize high university retention rates.
            </p>
          </div>

          <div className="lg:col-span-6 bg-orange-50/50 rounded-3xl p-6 sm:p-10 border border-orange-100 flex flex-col justify-between h-full relative">
            <div className="absolute top-6 right-6 text-equity-brown/10">
              <Compass className="w-24 h-24 stroke-1" />
            </div>

            <div className="space-y-6 relative z-10">
              <span className="text-[10px] font-mono tracking-widest uppercase bg-equity-brown text-white font-semibold px-3 py-1 rounded-full">
                Core Compass Guide
              </span>
              
              <div className="space-y-3">
                <h3 className="font-heading font-extrabold text-[#231F20] text-3xl leading-snug">
                  Our Chapter Motto
                </h3>
                <p className="text-xl font-medium text-equity-brown italic font-sans leading-relaxed">
                  &ldquo;An Epitome Of Leadership&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-orange-200/50 text-xs text-gray-500">
                This motto drives every community cleanup, high-school mentorship visit,
                 peer tutoring workshop, and academic debate organized by our chapter members.
              </div>
            </div>
          </div>

        </div>

        {/* Mission & Vision Statements cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20" id="mission-vision-statements">
          
          {/* Mission Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-xs hover:shadow-lg transition duration-300 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
            
            <div className="w-14 h-14 bg-equity-brown rounded-2xl flex items-center justify-center text-white mb-6 shadow-md">
              <Target className="w-7 h-7 text-equity-amber" />
            </div>

            <h3 className="font-heading font-extrabold text-[#231F20] text-2xl mb-4">
              Our Chapter Mission
            </h3>
            
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We strive to produce responsible transformative all rounded leaders that serve as an example and
              motivation to young people in our society and Africa as a whole.
            </p>
          </div>

          {/* Vision Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-xs hover:shadow-lg transition duration-300 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50/50 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
            
            <div className="w-14 h-14 bg-equity-amber rounded-2xl flex items-center justify-center text-equity-dark mb-6 shadow-md">
              <Compass className="w-7 h-7 text-equity-brown" />
            </div>

            <h3 className="font-heading font-extrabold text-[#231F20] text-2xl mb-4">
              Our Vision
            </h3>
            
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              To nurture and mentor a network of Leaders that will champion the socio-economic
              transformation of Africa.
            </p>
          </div>

        </div>

        {/* Core Values Section */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="font-heading font-extrabold text-2xl text-gray-900 tracking-tight">
              Our Shared Objectives
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-2">
              Our everyday actions as EGF scholars within Masinde Muliro University are guided by solid pillars of social impact.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div
                  key={i}
                  className="bg-[#FCFAF6] border border-orange-50 rounded-2xl p-6 hover:translate-y-[-4px] transition-transform duration-200"
                >
                  <div className={`p-3 rounded-xl w-fit mb-4 ${v.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-gray-800 text-base mb-2">
                    {v.title}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {v.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
