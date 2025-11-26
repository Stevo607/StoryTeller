import React, { useState, useEffect, useRef } from 'react';
import { Story } from '../types';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Home, Volume2, VolumeX } from 'lucide-react';
import { playSoundEffect } from '../utils/sound';

interface StoryBookProps {
  story: Story;
  onExit: () => void;
}

const StoryBook: React.FC<StoryBookProps> = ({ story, onExit }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  
  // TTS Refs
  const synth = window.speechSynthesis;
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Derive an image prompt from the text
  const getImageUrl = (text: string, index: number) => {
    // We use Pollinations for specific story-based illustration. 
    // It's stateless and great for demos.
    // Adding seed ensures consistency per page refresh, but variety per story.
    const safePrompt = encodeURIComponent(`children's book illustration, watercolor style, cute, ${text.substring(0, 80)}`);
    return `https://image.pollinations.ai/prompt/${safePrompt}?width=800&height=600&nologo=true&seed=${story.id}_${index}`;
  };

  const stopSpeaking = () => {
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
  };

  const speakText = (text: string) => {
    stopSpeaking();
    if (isMuted) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    // Select a pleasant voice
    const voices = synth.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google US English')) || 
                           voices.find(v => v.name.includes('Samantha')) || 
                           voices.find(v => v.lang.startsWith('en'));
    
    if (preferredVoice) utterance.voice = preferredVoice;
    
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    utterance.onend = () => {
        setIsPlaying(false);
    };

    synth.speak(utterance);
    setIsPlaying(true);
  };

  // Handle Page Changes
  useEffect(() => {
    setImgLoaded(false);
    stopSpeaking();
    setIsPlaying(false);
    playSoundEffect('page');
    
    // Auto-read logic could go here if desired, 
    // currently we wait for user to press play or rely on manual reading.
    
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);


  const handlePlayPause = () => {
    if (isPlaying) {
      synth.pause();
      setIsPlaying(false);
    } else {
      if (synth.paused) {
        synth.resume();
        setIsPlaying(true);
      } else {
        speakText(story.pages[currentPage]);
      }
    }
  };

  const changePage = (delta: number) => {
    const next = currentPage + delta;
    if (next >= 0 && next < story.pages.length) {
      setCurrentPage(next);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-[85vh] flex flex-col relative">
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-4 px-4">
        <button 
          onClick={onExit} 
          className="flex items-center gap-2 text-slate-600 hover:text-purple-600 font-semibold bg-white/50 px-4 py-2 rounded-full transition-all"
        >
          <Home className="w-5 h-5" />
          <span>Library</span>
        </button>
        <div className="text-center">
            <h2 className="text-xl font-bold text-purple-800 line-clamp-1">{story.title}</h2>
            <p className="text-xs text-purple-400 font-medium tracking-wider uppercase">Page {currentPage + 1} of {story.pages.length}</p>
        </div>
        <button 
          onClick={() => setIsMuted(!isMuted)} 
          className="p-2 bg-white/50 rounded-full hover:bg-purple-100 text-purple-600 transition-all"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Book Container */}
      <div className="flex-1 bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border-4 border-white relative ring-4 ring-purple-100/50">
        
        {/* Left: Illustration */}
        <div className="w-full md:w-1/2 h-1/2 md:h-full bg-slate-100 relative overflow-hidden group">
            <div className={`absolute inset-0 bg-purple-50 flex items-center justify-center transition-opacity duration-700 ${imgLoaded ? 'opacity-0' : 'opacity-100'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
            </div>
            <img 
                src={getImageUrl(story.pages[currentPage], currentPage)} 
                alt="Story illustration"
                className={`w-full h-full object-cover transition-transform duration-[20s] ease-linear transform scale-100 group-hover:scale-110 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImgLoaded(true)}
            />
            {/* Overlay gradient for text readability if layout shifts on mobile */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent md:hidden pointer-events-none" />
        </div>

        {/* Right: Text */}
        <div className="w-full md:w-1/2 h-1/2 md:h-full p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-white to-purple-50">
            <p className="text-xl md:text-2xl lg:text-3xl leading-relaxed font-medium text-slate-700 font-[Fredoka]">
                {story.pages[currentPage]}
            </p>
        </div>

        {/* Floating Controls */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-4 md:gap-8 px-4 pointer-events-none">
             <div className="pointer-events-auto flex gap-4 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-purple-100">
                <button 
                    onClick={() => changePage(-1)}
                    disabled={currentPage === 0}
                    className="p-3 rounded-xl hover:bg-purple-100 disabled:opacity-30 disabled:hover:bg-transparent text-purple-700 transition-all"
                >
                    <ChevronLeft className="w-6 h-6" />
                </button>

                <button 
                    onClick={handlePlayPause}
                    className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-200 transition-all transform hover:scale-105 active:scale-95"
                >
                    {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                </button>
                
                <button 
                    onClick={() => {
                        stopSpeaking();
                        speakText(story.pages[currentPage]);
                    }}
                    className="p-3 rounded-xl hover:bg-purple-100 text-purple-700 transition-all"
                    title="Replay"
                >
                    <RotateCcw className="w-6 h-6" />
                </button>

                <button 
                    onClick={() => changePage(1)}
                    disabled={currentPage === story.pages.length - 1}
                    className="p-3 rounded-xl hover:bg-purple-100 disabled:opacity-30 disabled:hover:bg-transparent text-purple-700 transition-all"
                >
                    <ChevronRight className="w-6 h-6" />
                </button>
             </div>
        </div>
      </div>
    </div>
  );
};

export default StoryBook;
