export type NavScreen =
  | 'home'
  | 'analyzer'
  | 'results'
  | 'history'
  | 'chat'
  | 'profile';

export type ThemeMode = 'light' | 'dark';

export interface UserProfileSettings {
  name: string;
  email: string;
  roleTitle: string;
  location: string;
  targetSeniority: 'Entry-Level' | 'Mid-Level' | 'Senior' | 'Lead';
  autoSaveHistory: boolean;
  highlightMissingKeywords: boolean;
  emailAlerts: boolean;
  upskillReminders: boolean;
  roleMatchDigest: boolean;
  anonymizeExports: boolean;
  retainLocalSession: boolean;
  theme: ThemeMode;
}
