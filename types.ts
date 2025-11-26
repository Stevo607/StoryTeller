export interface StoryConfig {
  childName: string;
  age: number;
  interests: string;
  theme: 'adventure' | 'fantasy' | 'space' | 'animals';
}

export interface StoryPage {
  text: string;
  imagePrompt: string; // derived from text for consistency
}

export interface Story {
  id: string;
  title: string;
  pages: string[]; // Raw text per page
  config: StoryConfig;
  timestamp: number;
}

export interface VoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
}
