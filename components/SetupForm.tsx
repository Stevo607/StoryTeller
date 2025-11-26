import React, { useState } from 'react';
import { StoryConfig, IllustrationStyle } from '../types';
import { Sparkles, Wand2, Star, Rocket, TreePine, PawPrint, Brush, Paintbrush, Grid, Camera, PencilRuler } from 'lucide-react';

interface SetupFormProps {
  onSubmit: (config: StoryConfig) => void;
  isLoading: boolean;
}

const SetupForm: React.FC<SetupFormProps> = ({ onSubmit, isLoading }) => {
  const [config, setConfig] = useState<StoryConfig>({
    childName: '',
    age: 6,
    interests: '',
    theme: 'fantasy',
    illustrationStyle: 'watercolor'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (config.childName.trim()) {
      onSubmit(config);
    }
  };

  const themes = [
    { id: 'fantasy', label: 'Fantasy', icon: <Wand2 className="w-5 h-5" /> },
    { id: 'space', label: 'Space', icon: <Rocket className="w-5 h-5" /> },
    { id: 'adventure', label: 'Adventure', icon: <TreePine className="w-5 h-5" /> },
    { id: 'animals', label: 'Animals', icon: <PawPrint className="w-5 h-5" /> },
  ];

  const illustrationStyles = [
      { id: 'watercolor', label: 'Watercolor', icon: <Brush className="w-5 h-5" /> },
      { id: 'cartoon', label: 'Cartoon', icon: <Paintbrush className="w-5 h-5" /> },
      { id: 'pixel_art', label: 'Pixel Art', icon: <Grid className="w-5 h-5" /> },
      { id: 'photo', label: 'Photo', icon: <Camera className="w-5 h-5" /> },
      { id: 'fantasy', label: 'Fantasy', icon: <Sparkles className="w-5 h-5" /> },
      { id: 'minimalist', label: 'Minimalist', icon: <PencilRuler className="w-5 h-5" /> },
  ];

  return (
    <div className="w-full max-w-lg mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-purple-100 p-8">
      <div className="text-center mb-8">
        <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-purple-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Magic Storyteller</h1>
        <p className="text-slate-500">Create a unique story just for you!</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="childName" className="block text-sm font-semibold text-slate-700 mb-2">Child's Name</label>
          <input 
            id="childName"
            type="text" 
            required
            value={config.childName} 
            onChange={(e) => setConfig({...config, childName: e.target.value})}
            placeholder="e.g. Maya"
            className="w-full px-4 py-3 bg-white border-2 border-purple-100 rounded-xl focus:border-purple-400 focus:ring focus:ring-purple-200 transition-all outline-none text-lg"
          />
        </div>

        <div>
          <label htmlFor="age" className="block text-sm font-semibold text-slate-700 mb-2">Age: <span className="text-purple-600">{config.age}</span></label>
          <input 
            id="age"
            type="range" 
            min="3" 
            max="12" 
            value={config.age} 
            onChange={(e) => setConfig({...config, age: parseInt(e.target.value)})}
            className="w-full h-3 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>3 years</span>
            <span>12 years</span>
          </div>
        </div>

        <div>
          <label htmlFor="interests" className="block text-sm font-semibold text-slate-700 mb-2">Favorite Things</label>
          <input 
            id="interests"
            type="text" 
            value={config.interests} 
            onChange={(e) => setConfig({...config, interests: e.target.value})}
            placeholder="e.g. dinosaurs, ice cream, flying"
            className="w-full px-4 py-3 bg-white border-2 border-purple-100 rounded-xl focus:border-purple-400 focus:ring focus:ring-purple-200 transition-all outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">Choose a Theme</label>
          <div className="grid grid-cols-2 gap-3">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setConfig({...config, theme: t.id as any})}
                className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${config.theme === t.id ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-slate-100 bg-white text-slate-600 hover:border-purple-200'}`}
              >
                {t.icon}
                <span className="font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3" id="illustration-style-label">Choose an Illustration Style</label>
            <div className="grid grid-cols-3 gap-3" role="group" aria-labelledby="illustration-style-label">
            {illustrationStyles.map((style) => (
                <button
                key={style.id}
                type="button"
                onClick={() => setConfig({ ...config, illustrationStyle: style.id as any })}
                className={`flex flex-col items-center justify-center text-center gap-2 p-3 rounded-xl border-2 transition-all ${config.illustrationStyle === style.id ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-slate-100 bg-white text-slate-600 hover:border-purple-200'}`}
                >
                {style.icon}
                <span className="font-medium text-sm">{style.label}</span>
                </button>
            ))}
            </div>
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold text-xl shadow-lg shadow-purple-200 hover:shadow-purple-300 transform hover:-translate-y-1 transition-all disabled:opacity-70 disabled:transform-none flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Dreaming...
            </>
          ) : (
            <>
                <Star className="w-6 h-6 fill-yellow-300 stroke-yellow-300" />
                Make Magic!
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default SetupForm;
