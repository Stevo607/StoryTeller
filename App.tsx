import React, { useState } from 'react';
import SetupForm from './components/SetupForm';
import StoryBook from './components/StoryBook';
import { Story, StoryConfig } from './types';
import { generateStoryContent } from './services/gemini';
import { playSoundEffect } from './utils/sound';

const App: React.FC = () => {
  const [currentStory, setCurrentStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreateStory = async (config: StoryConfig) => {
    setLoading(true);
    playSoundEffect('magic');
    
    // Simulate a bit of "thinking" time for UX if API is too fast, 
    // or to show the nice animation.
    const minTime = new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const [story] = await Promise.all([
        generateStoryContent(config),
        minTime
      ]);
      setCurrentStory(story);
      playSoundEffect('happy');
    } catch (error) {
      console.error("Failed to generate story", error);
      alert("Oops! The magic wand fizzled out. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExit = () => {
    setCurrentStory(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4 md:p-8">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-10 left-10 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
         <div className="absolute top-10 right-10 w-64 h-64 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
         <div className="absolute -bottom-8 left-20 w-64 h-64 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full relative z-10">
        {!currentStory ? (
          <SetupForm onSubmit={handleCreateStory} isLoading={loading} />
        ) : (
          <StoryBook story={currentStory} onExit={handleExit} />
        )}
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default App;
