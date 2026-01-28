export interface Task {
  id: string;
  title: string;
  week: 1 | 2 | 3;
  priority: 'critical' | 'high' | 'medium';
  owner: 'you' | 'client' | 'both';
  category: string;
  date: string; // ISO date string YYYY-MM-DD
  iconType?: 'search' | 'rocket' | 'mail' | 'dollar' | 'party' | 'flag';
}

// Campaign starts Feb 3, 2025 (Week 1: Feb 3-7, Week 2: Feb 10-14, Week 3: Feb 17-21)
export const tasks: Task[] = [
  // Week 1: Setup & Discovery (Feb 3-7)
  { id: '1-1', title: 'Finalize brand guidelines and assets', week: 1, priority: 'critical', owner: 'client', category: 'Branding', date: '2025-02-03' },
  { id: '1-2', title: 'Collect product photography', week: 1, priority: 'critical', owner: 'client', category: 'Content', date: '2025-02-03' },
  { id: '1-3', title: 'Set up social media accounts (Instagram, Facebook, TikTok)', week: 1, priority: 'critical', owner: 'client', category: 'Social', date: '2025-02-03' },
  { id: '1-4', title: 'Configure Meta Business Suite', week: 1, priority: 'high', owner: 'you', category: 'Social', date: '2025-02-04' },
  { id: '1-5', title: 'Set up Google Analytics', week: 1, priority: 'high', owner: 'you', category: 'Analytics', date: '2025-02-04' },
  { id: '1-6', title: 'Install Facebook Pixel', week: 1, priority: 'high', owner: 'you', category: 'Analytics', date: '2025-02-04' },
  { id: '1-7', title: 'Define target audience personas', week: 1, priority: 'critical', owner: 'both', category: 'Strategy', date: '2025-02-05' },
  { id: '1-8', title: 'Research competitor social presence', week: 1, priority: 'medium', owner: 'you', category: 'Research', date: '2025-02-05' },
  { id: '1-9', title: 'Identify key hashtags and keywords', week: 1, priority: 'high', owner: 'you', category: 'Strategy', date: '2025-02-05' },
  { id: '1-10', title: 'Set up content calendar template', week: 1, priority: 'medium', owner: 'you', category: 'Planning', date: '2025-02-06' },
  { id: '1-11', title: 'Review and approve brand voice guidelines', week: 1, priority: 'high', owner: 'client', category: 'Branding', date: '2025-02-06' },
  { id: '1-12', title: 'Collect customer testimonials', week: 1, priority: 'medium', owner: 'client', category: 'Content', date: '2025-02-06' },
  { id: '1-13', title: 'Set up email marketing platform', week: 1, priority: 'high', owner: 'you', category: 'Email', date: '2025-02-07' },
  { id: '1-14', title: 'Create email list segments', week: 1, priority: 'medium', owner: 'you', category: 'Email', date: '2025-02-07' },
  { id: '1-15', title: 'Design email templates', week: 1, priority: 'medium', owner: 'you', category: 'Email', date: '2025-02-07' },

  // Week 2: Build & Configure (Feb 10-14)
  { id: '2-3', title: 'Write first 2 weeks of captions', week: 2, priority: 'critical', owner: 'client', category: 'Content', date: '2025-02-10' },
  { id: '2-4', title: 'Schedule launch week posts', week: 2, priority: 'critical', owner: 'you', category: 'Social', date: '2025-02-10' },
  { id: '2-5', title: 'Set up automated posting', week: 2, priority: 'high', owner: 'you', category: 'Automation', date: '2025-02-10' },
  { id: '2-6', title: 'Configure auto-responses for DMs', week: 2, priority: 'medium', owner: 'you', category: 'Automation', date: '2025-02-11' },
  { id: '2-7', title: 'Create welcome email sequence', week: 2, priority: 'high', owner: 'you', category: 'Email', date: '2025-02-11' },
  { id: '2-8', title: 'Review and approve content calendar', week: 2, priority: 'critical', owner: 'client', category: 'Approval', date: '2025-02-11' },
  { id: '2-9', title: 'Film product demo video', week: 2, priority: 'high', owner: 'client', category: 'Content', date: '2025-02-12' },
  { id: '2-10', title: 'Edit and optimize videos', week: 2, priority: 'high', owner: 'you', category: 'Video', date: '2025-02-12' },
  { id: '2-11', title: 'Set up influencer outreach list', week: 2, priority: 'medium', owner: 'client', category: 'Partnerships', date: '2025-02-12' },
  { id: '2-12', title: 'Create affiliate tracking links', week: 2, priority: 'medium', owner: 'you', category: 'Partnerships', date: '2025-02-13' },
  { id: '2-13', title: 'Design promotional graphics', week: 2, priority: 'high', owner: 'you', category: 'Design', date: '2025-02-13' },
  { id: '2-14', title: 'Set up retargeting campaigns', week: 2, priority: 'high', owner: 'you', category: 'Ads', date: '2025-02-13' },
  { id: '2-15', title: 'Configure conversion tracking', week: 2, priority: 'critical', owner: 'you', category: 'Analytics', date: '2025-02-14' },
  { id: '2-16', title: 'Test all automation workflows', week: 2, priority: 'high', owner: 'both', category: 'Testing', date: '2025-02-14' },

  // Week 3: Launch & Activate (Feb 17-21)
  { id: '3-1', title: 'Final review of all scheduled content', week: 3, priority: 'critical', owner: 'both', category: 'Review', date: '2025-02-17', iconType: 'search' },
  { id: '3-2', title: 'Publish launch announcement', week: 3, priority: 'critical', owner: 'both', category: 'Launch', date: '2025-02-17', iconType: 'rocket' },
  { id: '3-3', title: 'Send launch email to subscribers', week: 3, priority: 'critical', owner: 'both', category: 'Email', date: '2025-02-17', iconType: 'mail' },
  { id: '3-4', title: 'Go live with paid ads', week: 3, priority: 'critical', owner: 'you', category: 'Ads', date: '2025-02-17', iconType: 'dollar' },
  { id: '3-5', title: 'Activate influencer partnerships', week: 3, priority: 'high', owner: 'both', category: 'Partnerships', date: '2025-02-18' },
  { id: '3-6', title: 'Monitor and respond to engagement', week: 3, priority: 'critical', owner: 'both', category: 'Community', date: '2025-02-18' },
  { id: '3-7', title: 'Track day 1 analytics', week: 3, priority: 'high', owner: 'you', category: 'Analytics', date: '2025-02-18' },
  { id: '3-8', title: 'Optimize ads based on performance', week: 3, priority: 'high', owner: 'you', category: 'Ads', date: '2025-02-19' },
  { id: '3-9', title: 'Post user-generated content', week: 3, priority: 'medium', owner: 'you', category: 'Content', date: '2025-02-19' },
  { id: '3-10', title: 'Send follow-up email sequence', week: 3, priority: 'high', owner: 'you', category: 'Email', date: '2025-02-19' },
  { id: '3-11', title: 'Create week 1 performance report', week: 3, priority: 'high', owner: 'you', category: 'Reporting', date: '2025-02-20' },
  { id: '3-12', title: 'Client review meeting', week: 3, priority: 'critical', owner: 'both', category: 'Meeting', date: '2025-02-20' },
  { id: '3-13', title: 'Plan month 2 content strategy', week: 3, priority: 'medium', owner: 'both', category: 'Planning', date: '2025-02-21' },
  { id: '3-14', title: 'Set up ongoing reporting dashboard', week: 3, priority: 'medium', owner: 'you', category: 'Analytics', date: '2025-02-21' },
  { id: '3-15', title: 'Document learnings and best practices', week: 3, priority: 'medium', owner: 'you', category: 'Documentation', date: '2025-02-21' },
  { id: '3-16', title: 'Celebrate successful launch!', week: 3, priority: 'high', owner: 'both', category: 'Celebration', date: '2025-02-21', iconType: 'party' },
];

export const weekInfo = {
  1: { name: 'Setup & Discovery', color: 'navy', description: 'Foundation work and research' },
  2: { name: 'Build & Configure', color: 'navy', description: 'Creating content and systems' },
  3: { name: 'Launch & Activate', color: 'green', description: 'Go live and optimize' },
};

// Category colors for calendar events
export const categoryColors: Record<string, { bg: string; border: string }> = {
  'Branding': { bg: 'bg-purple-100 dark:bg-purple-900', border: 'border-l-purple-500' },
  'Content': { bg: 'bg-blue-100 dark:bg-blue-900', border: 'border-l-blue-500' },
  'Social': { bg: 'bg-cyan-100 dark:bg-cyan-900', border: 'border-l-cyan-500' },
  'Analytics': { bg: 'bg-green-100 dark:bg-green-900', border: 'border-l-green-500' },
  'Strategy': { bg: 'bg-amber-100 dark:bg-amber-900', border: 'border-l-amber-500' },
  'Research': { bg: 'bg-slate-100 dark:bg-slate-800', border: 'border-l-slate-500' },
  'Planning': { bg: 'bg-indigo-100 dark:bg-indigo-900', border: 'border-l-indigo-500' },
  'Email': { bg: 'bg-pink-100 dark:bg-pink-900', border: 'border-l-pink-500' },
  'Automation': { bg: 'bg-orange-100 dark:bg-orange-900', border: 'border-l-orange-500' },
  'Approval': { bg: 'bg-emerald-100 dark:bg-emerald-900', border: 'border-l-emerald-500' },
  'Video': { bg: 'bg-red-100 dark:bg-red-900', border: 'border-l-red-500' },
  'Partnerships': { bg: 'bg-violet-100 dark:bg-violet-900', border: 'border-l-violet-500' },
  'Design': { bg: 'bg-fuchsia-100 dark:bg-fuchsia-900', border: 'border-l-fuchsia-500' },
  'Ads': { bg: 'bg-rose-100 dark:bg-rose-900', border: 'border-l-rose-500' },
  'Testing': { bg: 'bg-teal-100 dark:bg-teal-900', border: 'border-l-teal-500' },
  'Review': { bg: 'bg-yellow-100 dark:bg-yellow-900', border: 'border-l-yellow-500' },
  'Launch': { bg: 'bg-lime-100 dark:bg-lime-900', border: 'border-l-lime-500' },
  'Community': { bg: 'bg-sky-100 dark:bg-sky-900', border: 'border-l-sky-500' },
  'Reporting': { bg: 'bg-stone-100 dark:bg-stone-800', border: 'border-l-stone-500' },
  'Meeting': { bg: 'bg-zinc-100 dark:bg-zinc-800', border: 'border-l-zinc-500' },
  'Documentation': { bg: 'bg-neutral-100 dark:bg-neutral-800', border: 'border-l-neutral-500' },
  'Celebration': { bg: 'bg-gradient-to-r from-pink-100 to-yellow-100 dark:from-pink-900 dark:to-yellow-900', border: 'border-l-yellow-500' },
  'Custom': { bg: 'bg-gray-100 dark:bg-gray-800', border: 'border-l-gray-500' },
};
