// named imports, so only the icons used here are bundled
import {
  ArrowUpRight, Award, Boxes, Brain, Briefcase, Building2, ChartColumn, ClipboardCheck, Compass, Crown, Drama, Eye, FileText, FlaskConical, Gift, Globe, GraduationCap, HandHeart, Handshake, HeartHandshake, House, Images, Landmark, Lightbulb, Mail, MapPin, Megaphone, MessagesSquare, Mic, PackageSearch, PanelLeft, Plane, Presentation, Puzzle, Rocket, ScrollText, Search, ShieldCheck, Sparkles, Swords, Target, Ticket, Timer, Trophy, UserPlus, UserRound, UserRoundPlus, Users, Vote,
} from 'lucide-static';

// One icon set (Lucide), looked up by content id where there is one and by position where there isn't.
const byId = {
  'core-community': 'Mic', professionals: 'Briefcase', 'fluency-weekend': 'MessagesSquare', nutrients: 'Lightbulb', 'live-projects': 'ClipboardCheck',
  inspiretalk: 'Crown', theatre: 'Drama', branding: 'UserRoundPlus', blueprint: 'Puzzle', startup: 'Rocket', connect: 'HeartHandshake', social: 'HandHeart', international: 'Globe',
  'connect-circle': 'HeartHandshake', 'fluency-sessions': 'Mic', 'linkedin-branding': 'UserRoundPlus', 'mind-nutrients': 'Brain', 'startup-group': 'Rocket',
  'blueprint-syndicate': 'Puzzle', 'theatre-group': 'Drama', 'interactup-social': 'HandHeart', 'weekend-sessions': 'Swords',
  'index.html': 'House', 'immersion.html': 'GraduationCap', 'index.html#booth-panel': 'Mic', 'gallery.html': 'Images', 'streak.html': 'Trophy', 'matchmaker.html': 'HeartHandshake',
  'announcements.html': 'Megaphone', 'committee.html': 'Users', 'startup.html': 'Rocket', 'nutrients.html': 'Brain', 'impact.html': 'ChartColumn',
  'mystery-audit': 'Eye', 'fixed-asset-audit': 'Boxes', 'stock-audit': 'PackageSearch', 'market-research': 'Search', 'campus-activation': 'Megaphone', 'managed-competitions': 'Trophy',
};
const sets = {
  benefits: ['Trophy', 'FlaskConical', 'Building2', 'GraduationCap', 'Plane', 'Users', 'Gift'],
  collab: ['GraduationCap', 'ClipboardCheck', 'Trophy'],
  stages: ['Target', 'MessagesSquare', 'Eye', 'FileText'],
  workshops: ['Crown', 'Megaphone', 'Presentation', 'Mic'],
  member: ['Mail', 'ScrollText', 'Award', 'Vote', 'Landmark', 'ShieldCheck', 'Handshake'],
  pillars: ['Mic', 'HeartHandshake', 'Briefcase', 'Compass'],
  fame: ['Trophy', 'Globe', 'Presentation'],
  news: ['Ticket', 'MapPin', 'Sparkles'],
  forms: ['Timer', 'Rocket', 'Lightbulb', 'HeartHandshake', 'Briefcase', 'Swords', 'Users', 'Handshake', 'FileText'],
  comps: ['Swords', 'Mic', 'Award'],
};
const L = {
  ArrowUpRight, Award, Boxes, Brain, Briefcase, Building2, ChartColumn, ClipboardCheck, Compass, Crown, Drama, Eye, FileText, FlaskConical, Gift, Globe, GraduationCap, HandHeart, Handshake, HeartHandshake, House, Images, Landmark, Lightbulb, Mail, MapPin, Megaphone, MessagesSquare, Mic, PackageSearch, PanelLeft, Plane, Presentation, Puzzle, Rocket, ScrollText, Search, ShieldCheck, Sparkles, Swords, Target, Ticket, Timer, Trophy, UserPlus, UserRound, UserRoundPlus, Users, Vote,
};
const svg = (name) => `<span class="ico" aria-hidden="true">${L[name].replace(/<!--[\s\S]*?-->/, '')}</span>`;
export const iconFor = (id) => svg(byId[id] || 'Sparkles');
export const iconAt = (set, i) => svg(sets[set][i % sets[set].length]);
export const arrow = () => svg('ArrowUpRight');
export const panelToggle = () => svg('PanelLeft');
export const joinIcon = () => svg('UserPlus');
export const audienceIcon = () => svg('UserRound');
