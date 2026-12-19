export type ModuleType = 'theory' | 'installation' | 'practical' | 'exam';

export interface Module {
  id: string;
  title: string;
  type: ModuleType;
  durationMinutes: number;
  completed: boolean;
  content?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  progress: number;
  modules: Module[];
}

export interface ForumPost {
  id: string;
  author: string;
  avatarUrl?: string;
  title: string;
  content: string;
  tags: string[];
  replies: number;
  views: number;
  timestamp: string;
  isPinned?: boolean;
}

export interface UserStats {
  level: number;
  xp: number;
  nextLevelXp: number;
  completedModules: number;
  activeCertifications: number;
  skillRadar: { subject: string; A: number; fullMark: number }[];
}
