import { v4 as uuidv4 } from 'uuid';

export type IdeaStatus = 'Draft' | 'Submitted' | 'Sedang Ditinjau' | 'Diterima' | 'Selesai';
export type IdeaCategory = 'Produksi' | 'Safety' | 'Cost Reduction' | 'Maintenance' | 'Efisiensi' | 'Kualitas' | 'Lingkungan' | 'Lainnya';

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  name: string;
  dataUrl: string;
  size: number;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  targetMonth: string; // format: "2026-04"
  category: IdeaCategory;
  status: IdeaStatus;
  media: MediaItem[];
  accessCode: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'ideavault_ideas';

function generateAccessCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function getAllIdeas(): Idea[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Idea[];
  } catch {
    return [];
  }
}

export function getIdeaById(id: string): Idea | null {
  const ideas = getAllIdeas();
  return ideas.find((i) => i.id === id) ?? null;
}

export function getIdeaByAccessCode(code: string): Idea | null {
  const ideas = getAllIdeas();
  return ideas.find((i) => i.accessCode === code.toUpperCase()) ?? null;
}

export function createIdea(data: Omit<Idea, 'id' | 'accessCode' | 'createdAt' | 'updatedAt'>): Idea {
  const ideas = getAllIdeas();
  const now = new Date().toISOString();
  const newIdea: Idea = {
    ...data,
    id: uuidv4(),
    accessCode: generateAccessCode(),
    createdAt: now,
    updatedAt: now,
  };
  ideas.push(newIdea);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
  return newIdea;
}

export function updateIdea(id: string, data: Partial<Omit<Idea, 'id' | 'accessCode' | 'createdAt'>>): Idea | null {
  const ideas = getAllIdeas();
  const idx = ideas.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  ideas[idx] = { ...ideas[idx], ...data, updatedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
  return ideas[idx];
}

export function deleteIdea(id: string): boolean {
  const ideas = getAllIdeas();
  const filtered = ideas.filter((i) => i.id !== id);
  if (filtered.length === ideas.length) return false;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

export function getIdeasGroupedByMonth(): Record<string, Idea[]> {
  const ideas = getAllIdeas();
  const grouped: Record<string, Idea[]> = {};
  for (const idea of ideas) {
    if (!grouped[idea.targetMonth]) grouped[idea.targetMonth] = [];
    grouped[idea.targetMonth].push(idea);
  }
  // Sort months desc
  const sorted: Record<string, Idea[]> = {};
  Object.keys(grouped)
    .sort((a, b) => b.localeCompare(a))
    .forEach((k) => (sorted[k] = grouped[k]));
  return sorted;
}

export const STATUS_COLORS: Record<IdeaStatus, string> = {
  Draft: 'bg-gray-100 text-gray-600 border-gray-200',
  Submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  'Sedang Ditinjau': 'bg-amber-50 text-amber-700 border-amber-200',
  Diterima: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Selesai: 'bg-purple-50 text-purple-700 border-purple-200',
};

export const CATEGORY_COLORS: Record<IdeaCategory, string> = {
  Produksi: 'bg-cyan-50 text-cyan-700',
  Safety: 'bg-red-50 text-red-700',
  'Cost Reduction': 'bg-yellow-50 text-yellow-700',
  Maintenance: 'bg-orange-50 text-orange-700',
  Efisiensi: 'bg-green-50 text-green-700',
  Kualitas: 'bg-indigo-50 text-indigo-700',
  Lingkungan: 'bg-teal-50 text-teal-700',
  Lainnya: 'bg-slate-50 text-slate-700',
};

export const ALL_CATEGORIES: IdeaCategory[] = [
  'Produksi', 'Safety', 'Cost Reduction', 'Maintenance',
  'Efisiensi', 'Kualitas', 'Lingkungan', 'Lainnya',
];

export const ALL_STATUSES: IdeaStatus[] = [
  'Draft', 'Submitted', 'Sedang Ditinjau', 'Diterima', 'Selesai',
];

export function formatMonth(monthStr: string): string {
  const [year, month] = monthStr.split('-');
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  return `${months[parseInt(month) - 1]} ${year}`;
}

export function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
