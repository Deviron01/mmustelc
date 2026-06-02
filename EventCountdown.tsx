import { useState, useEffect } from 'react';
import { Timer, Clock } from 'lucide-react';

interface EventCountdownProps {
  eventDate: string;
  isPassed?: boolean;
  compact?: boolean;
}

export default function EventCountdown({ eventDate, isPassed = false, compact = false }: EventCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isOver: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const targetTime = new Date(eventDate).getTime();
      const now = Date.now();
      const difference = targetTime - now;

      if (difference <= 0 || isPassed) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 65)) / 1000) % 60, // Safe second limit wrap
        isOver: false
      };
    };

    // Calculate immediately
    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [eventDate, isPassed]);

  if (timeLeft.isOver) {
    return (
      <div 
        id={`countdown-over-${eventDate}`}
        className="inline-flex items-center space-x-1.5 bg-zinc-50 border border-zinc-200 text-zinc-600 rounded-lg px-2.5 py-1 text-[11px] font-mono font-medium"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
        <span>Concluded / Ongoing</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div 
        id={`countdown-compact-${eventDate}`}
        className="inline-flex items-center space-x-1.5 bg-orange-50 text-equity-amber border border-orange-100 rounded-lg px-2.5 py-1 text-[11px] font-mono font-bold"
      >
        <Clock className="w-3.5 h-3.5 animate-pulse text-equity-amber" />
        <span>
          {timeLeft.days > 0 ? `${timeLeft.days}d ` : ''}
          {String(timeLeft.hours).padStart(2, '0')}h:
          {String(timeLeft.minutes).padStart(2, '0')}m
        </span>
      </div>
    );
  }

  return (
    <div 
      id={`countdown-banner-${eventDate}`}
      className="bg-[#FCFAF6] border border-orange-100 rounded-2xl p-3.5 space-y-2 mt-3 shadow-xs"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-equity-brown font-mono font-bold uppercase tracking-wider flex items-center space-x-1">
          <Timer className="w-3.5 h-3.5 text-equity-amber animate-spin-slow" />
          <span>Event Countdown</span>
        </span>
        <span className="text-gray-400 font-semibold font-sans">Time Remaining</span>
      </div>
      
      <div className="grid grid-cols-4 gap-2 text-center text-gray-800">
        <div className="bg-white border border-orange-50/50 rounded-xl p-1.5 shadow-xs">
          <div className="text-sm font-extrabold font-mono text-equity-brown">{timeLeft.days}</div>
          <div className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Days</div>
        </div>
        <div className="bg-white border border-orange-50/50 rounded-xl p-1.5 shadow-xs">
          <div className="text-sm font-extrabold font-mono text-equity-brown">
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <div className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Hrs</div>
        </div>
        <div className="bg-white border border-orange-50/50 rounded-xl p-1.5 shadow-xs">
          <div className="text-sm font-extrabold font-mono text-equity-brown">
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <div className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Min</div>
        </div>
        <div className="bg-white border border-orange-50/50 rounded-xl p-1.5 shadow-xs">
          <div className="text-sm font-extrabold font-mono text-equity-amber">
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <div className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Sec</div>
        </div>
      </div>
    </div>
  );
}
