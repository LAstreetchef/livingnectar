export interface Task {
  id: string;
  title: string;
  week: 1 | 2 | 3;
  priority: 'critical' | 'high' | 'medium';
  owner: 'you' | 'client' | 'both';
  category: string;
  iconType?: 'search' | 'rocket' | 'mail' | 'dollar' | 'party' | 'flag';
}

export const tasks: Task[] = [
  // Week 1: Setup & Discovery
  { id: '1-1', title: 'Finalize brand guidelines and assets', week: 1, priority: 'critical', owner: 'client', category: 'Branding' },
  { id: '1-2', title: 'Collect product photography', week: 1, priority: 'critical', owner: 'client', category: 'Content' },
  { id: '1-3', title: 'Set up social media accounts (Instagram, Facebook, TikTok)', week: 1, priority: 'critical', owner: 'client', category: 'Social' },
  { id: '1-4', title: 'Configure Meta Business Suite', week: 1, priority: 'high', owner: 'you', category: 'Social' },
  { id: '1-5', title: 'Set up Google Analytics', week: 1, priority: 'high', owner: 'you', category: 'Analytics' },
  { id: '1-6', title: 'Install Facebook Pixel', week: 1, priority: 'high', owner: 'you', category: 'Analytics' },
  { id: '1-7', title: 'Define target audience personas', week: 1, priority: 'critical', owner: 'both', category: 'Strategy' },
  { id: '1-8', title: 'Research competitor social presence', week: 1, priority: 'medium', owner: 'you', category: 'Research' },
  { id: '1-9', title: 'Identify key hashtags and keywords', week: 1, priority: 'high', owner: 'you', category: 'Strategy' },
  { id: '1-10', title: 'Set up content calendar template', week: 1, priority: 'medium', owner: 'you', category: 'Planning' },
  { id: '1-11', title: 'Review and approve brand voice guidelines', week: 1, priority: 'high', owner: 'client', category: 'Branding' },
  { id: '1-12', title: 'Collect customer testimonials', week: 1, priority: 'medium', owner: 'client', category: 'Content' },
  { id: '1-13', title: 'Set up email marketing platform', week: 1, priority: 'high', owner: 'you', category: 'Email' },
  { id: '1-14', title: 'Create email list segments', week: 1, priority: 'medium', owner: 'you', category: 'Email' },
  { id: '1-15', title: 'Design email templates', week: 1, priority: 'medium', owner: 'you', category: 'Email' },

  // Week 2: Build & Configure
  { id: '2-1', title: 'Create 10 branded post templates', week: 2, priority: 'critical', owner: 'you', category: 'Design' },
  { id: '2-2', title: 'Design Instagram story templates', week: 2, priority: 'high', owner: 'you', category: 'Design' },
  { id: '2-3', title: 'Write first 2 weeks of captions', week: 2, priority: 'critical', owner: 'you', category: 'Content' },
  { id: '2-4', title: 'Schedule launch week posts', week: 2, priority: 'critical', owner: 'you', category: 'Social' },
  { id: '2-5', title: 'Set up automated posting', week: 2, priority: 'high', owner: 'you', category: 'Automation' },
  { id: '2-6', title: 'Configure auto-responses for DMs', week: 2, priority: 'medium', owner: 'you', category: 'Automation' },
  { id: '2-7', title: 'Create welcome email sequence', week: 2, priority: 'high', owner: 'you', category: 'Email' },
  { id: '2-8', title: 'Review and approve content calendar', week: 2, priority: 'critical', owner: 'client', category: 'Approval' },
  { id: '2-9', title: 'Film product demo video', week: 2, priority: 'high', owner: 'client', category: 'Content' },
  { id: '2-10', title: 'Edit and optimize videos', week: 2, priority: 'high', owner: 'you', category: 'Video' },
  { id: '2-11', title: 'Set up influencer outreach list', week: 2, priority: 'medium', owner: 'you', category: 'Partnerships' },
  { id: '2-12', title: 'Create affiliate tracking links', week: 2, priority: 'medium', owner: 'you', category: 'Partnerships' },
  { id: '2-13', title: 'Design promotional graphics', week: 2, priority: 'high', owner: 'you', category: 'Design' },
  { id: '2-14', title: 'Set up retargeting campaigns', week: 2, priority: 'high', owner: 'you', category: 'Ads' },
  { id: '2-15', title: 'Configure conversion tracking', week: 2, priority: 'critical', owner: 'you', category: 'Analytics' },
  { id: '2-16', title: 'Test all automation workflows', week: 2, priority: 'high', owner: 'both', category: 'Testing' },

  // Week 3: Launch & Activate
  { id: '3-1', title: 'Final review of all scheduled content', week: 3, priority: 'critical', owner: 'both', category: 'Review', iconType: 'search' },
  { id: '3-2', title: 'Publish launch announcement', week: 3, priority: 'critical', owner: 'you', category: 'Launch', iconType: 'rocket' },
  { id: '3-3', title: 'Send launch email to subscribers', week: 3, priority: 'critical', owner: 'you', category: 'Email', iconType: 'mail' },
  { id: '3-4', title: 'Go live with paid ads', week: 3, priority: 'critical', owner: 'you', category: 'Ads', iconType: 'dollar' },
  { id: '3-5', title: 'Activate influencer partnerships', week: 3, priority: 'high', owner: 'you', category: 'Partnerships' },
  { id: '3-6', title: 'Monitor and respond to engagement', week: 3, priority: 'critical', owner: 'you', category: 'Community' },
  { id: '3-7', title: 'Track day 1 analytics', week: 3, priority: 'high', owner: 'you', category: 'Analytics' },
  { id: '3-8', title: 'Optimize ads based on performance', week: 3, priority: 'high', owner: 'you', category: 'Ads' },
  { id: '3-9', title: 'Post user-generated content', week: 3, priority: 'medium', owner: 'you', category: 'Content' },
  { id: '3-10', title: 'Send follow-up email sequence', week: 3, priority: 'high', owner: 'you', category: 'Email' },
  { id: '3-11', title: 'Create week 1 performance report', week: 3, priority: 'high', owner: 'you', category: 'Reporting' },
  { id: '3-12', title: 'Client review meeting', week: 3, priority: 'critical', owner: 'both', category: 'Meeting' },
  { id: '3-13', title: 'Plan month 2 content strategy', week: 3, priority: 'medium', owner: 'both', category: 'Planning' },
  { id: '3-14', title: 'Set up ongoing reporting dashboard', week: 3, priority: 'medium', owner: 'you', category: 'Analytics' },
  { id: '3-15', title: 'Document learnings and best practices', week: 3, priority: 'medium', owner: 'you', category: 'Documentation' },
  { id: '3-16', title: 'Celebrate successful launch!', week: 3, priority: 'high', owner: 'both', category: 'Celebration', iconType: 'party' },
];

export const weekInfo = {
  1: { name: 'Setup & Discovery', color: 'navy', description: 'Foundation work and research' },
  2: { name: 'Build & Configure', color: 'navy', description: 'Creating content and systems' },
  3: { name: 'Launch & Activate', color: 'green', description: 'Go live and optimize' },
};
