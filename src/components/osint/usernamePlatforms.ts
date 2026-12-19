export interface OsintPlatform {
  id: string;
  name: string;
  category: 'Developer' | 'Social' | 'Community' | 'Gaming' | 'Chat';
  urlPattern: string; // e.g. https://github.com/{username}
  checkUrl: string;
  iconName: string;
  color: string;
}

export interface UsernameScanResult {
  platform: OsintPlatform;
  url: string;
  status: 'FOUND' | 'NOT_FOUND' | 'CLAIMED' | 'CHECKING';
  confidence: number;
}

export const OSINT_PLATFORMS: OsintPlatform[] = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'Developer',
    urlPattern: 'https://github.com/{username}',
    checkUrl: 'https://api.github.com/users/{username}',
    iconName: 'Github',
    color: '#00f3ff',
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'Developer',
    urlPattern: 'https://gitlab.com/{username}',
    checkUrl: 'https://gitlab.com/{username}',
    iconName: 'Code',
    color: '#fc6d26',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'Community',
    urlPattern: 'https://www.reddit.com/user/{username}',
    checkUrl: 'https://www.reddit.com/user/{username}/about.json',
    iconName: 'MessageSquare',
    color: '#ff4500',
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    category: 'Social',
    urlPattern: 'https://x.com/{username}',
    checkUrl: 'https://x.com/{username}',
    iconName: 'Twitter',
    color: '#1da1f2',
  },
  {
    id: 'telegram',
    name: 'Telegram Public',
    category: 'Chat',
    urlPattern: 'https://t.me/{username}',
    checkUrl: 'https://t.me/{username}',
    iconName: 'Send',
    color: '#0088cc',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social',
    urlPattern: 'https://www.instagram.com/{username}/',
    checkUrl: 'https://www.instagram.com/{username}/',
    iconName: 'Camera',
    color: '#e1306c',
  },
  {
    id: 'hackernews',
    name: 'Hacker News',
    category: 'Community',
    urlPattern: 'https://news.ycombinator.com/user?id={username}',
    checkUrl: 'https://hacker-news.firebaseio.com/v0/user/{username}.json',
    iconName: 'Terminal',
    color: '#ff6600',
  },
  {
    id: 'medium',
    name: 'Medium',
    category: 'Community',
    urlPattern: 'https://medium.com/@{username}',
    checkUrl: 'https://medium.com/@{username}',
    iconName: 'BookOpen',
    color: '#00ab6c',
  },
  {
    id: 'devto',
    name: 'Dev.to',
    category: 'Developer',
    urlPattern: 'https://dev.to/{username}',
    checkUrl: 'https://dev.to/api/users/by_username?url={username}',
    iconName: 'FileCode',
    color: '#0a0a0a',
  },
  {
    id: 'keybase',
    name: 'Keybase PGP',
    category: 'Developer',
    urlPattern: 'https://keybase.io/{username}',
    checkUrl: 'https://keybase.io/_/api/1.0/user/lookup.json?usernames={username}',
    iconName: 'Shield',
    color: '#ff6f21',
  },
  {
    id: 'steam',
    name: 'Steam Community',
    category: 'Gaming',
    urlPattern: 'https://steamcommunity.com/id/{username}',
    checkUrl: 'https://steamcommunity.com/id/{username}',
    iconName: 'Gamepad2',
    color: '#171a21',
  },
  {
    id: 'spotify',
    name: 'Spotify User',
    category: 'Social',
    urlPattern: 'https://open.spotify.com/user/{username}',
    checkUrl: 'https://open.spotify.com/user/{username}',
    iconName: 'Music',
    color: '#1db954',
  },
  {
    id: 'pastebin',
    name: 'Pastebin Author',
    category: 'Developer',
    urlPattern: 'https://pastebin.com/u/{username}',
    checkUrl: 'https://pastebin.com/u/{username}',
    iconName: 'FileText',
    color: '#02456c',
  },
  {
    id: 'dockerhub',
    name: 'Docker Hub',
    category: 'Developer',
    urlPattern: 'https://hub.docker.com/u/{username}',
    checkUrl: 'https://hub.docker.com/v2/users/{username}',
    iconName: 'Container',
    color: '#0db7ed',
  },
];
