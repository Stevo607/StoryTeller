export type IllustrationStyle = 'watercolor' | 'cartoon' | 'pixel_art' | 'photo' | 'fantasy' | 'minimalist';

export interface StoryConfig {
  childName: string;
  age: number;
  interests: string;
  theme: 'adventure' | 'fantasy' | 'space' | 'animals';
  illustrationStyle: IllustrationStyle;
}

export interface StoryPage {
  text: string;
  imagePrompt: string;
}

export interface Story {
  id: string;
  title: string;
  pages: StoryPage[];
  config: StoryConfig;
  timestamp: number;
}

export interface VoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
}
