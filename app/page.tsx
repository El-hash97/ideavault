'use client';
import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import IdeaCard from '@/components/IdeaCard';
import Toast, { useToast } from '@/components/Toast';
import {
  getAllIdeas, getIdeasGroupedByMonth, deleteIdea,
  Idea, IdeaCategory, IdeaStatus, ALL_CATEGORIES, ALL_STATUSES,
  STATUS_COLORS, CATEGORY_COLORS, formatMonth
} from '@/lib/store';
import {
  Search, Plus, Lightbulb, TrendingUp, CheckCircle2, Clock, FileText,
  ChevronDown, Filter, X
} from 'lucide-react';
import Link from 'next/link';

function StatCard({ label, value, sub, colorClass, icon: Icon }: {
  label: string; value: number | string; sub?: string; colorClass: string; icon: React.ElementType;
}) {
  return (
    <div className={`glass-card ${colorClass}`} style={{ padding: '20px 24px' }}>
      <div className="flex items-start justify-between">
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
          <p className="gradient-text" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1, marginTop: 6 }}>{value}</p>
          {sub && <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>{sub}</p>}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: 'rgba(79,110,247,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} style={{ color: 'var(--accent-primary)' }} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<IdeaCategory | ''>('');
  const [filterStatus, setFilterStatus] = useState<IdeaStatus | ''>('');
  const [showFilter, setShowFilter] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast, show: showToast, hide: hideToast } = useToast();

  const loadIdeas = useCallback(() => {
    setIdeas(getAllIdeas());
  }, []);

  useEffect(() => {
    setMounted(true);
    loadIdeas();
  }, [loadIdeas]);

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus ide ini?')) return;
    deleteIdea(id);
    loadIdeas();
    showToast('Ide berhasil dihapus.', 'success');
  };

  const filtered = ideas.filter((i) => {
    const matchSearch = !search || i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || i.category === filterCategory;
    const matchStatus = !filterStatus || i.status === filterStatus;
    return matchSearch && matchCat && matchStatus;
  });

  const grouped: Record<string, Idea[]> = {};
  for (const idea of [...filtered].sort((a, b) => b.targetMonth.localeCompare(a.targetMonth))) {
    if (!grouped[idea.targetMonth]) grouped[idea.targetMonth] = [];
    grouped[idea.targetMonth].push(idea);
  }

  const approved = ideas.filter((i) => i.status === 'Diterima' || i.status === 'Selesai').length;
  const inReview = ideas.filter((i) => i.status === 'Sedang Ditinjau').length;
  const thisMonth = ideas.filter((i) => {
    const now = new Date();
    return i.targetMonth === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }).length;

  const hasFilters = filterCategory || filterStatus;

  if (!mounted) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 256, flex: 1, padding: '0 32px 48px' }}>
        <div style={{ padding: '40px 0 32px' }}>
          <div className="flex items-start justify-between">
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6 }}>
                Innovation <span className="gradient-text">Dashboard</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                Dokumentasi ide dan inovasi perbaikan kerja Anda
              </p>
            </div>
            <Link href="/idea/new">
              <button className="btn-primary">
                <Plus size={16} />
                Tambah Ide
              </button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8 lg:grid-cols-4">
          <StatCard label="Total Ide" value={ideas.length} sub="semua waktu" colorClass="stat-card-blue" icon={Lightbulb} />
          <StatCard label="Bulan Ini" value={thisMonth} sub="ide baru" colorClass="stat-card-purple" icon={TrendingUp} />
          <StatCard label="Diterima" value={approved} sub="disetujui" colorClass="stat-card-emerald" icon={CheckCircle2} />
          <StatCard label="Ditinjau" value={inReview} sub="menunggu" colorClass="stat-card-amber" icon={Clock} />
        </div>

        <div className="glass-card mb-6" style={{ padding: '16px 20px' }}>
          <div className="flex gap-3 items-center flex-wrap">
            <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
              <Search size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-muted)', pointerEvents: 'none',
              }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau deskripsi ide..."
                className="input-field"
                style={{ paddingLeft: 36 }}
                id="search-ideas"
              />
            </div>
            <button
              id="toggle-filter"
              className={hasFilters ? 'btn-secondary' : 'btn-ghost'}
              onClick={() => setShowFilter(!showFilter)}
              style={{ gap: 8, whiteSpace: 'nowrap', padding: '10px 16px' }}
            >
              <Filter size={15} />
              Filter
              {hasFilters && (
                <span style={{
                  background: 'var(--accent-primary)', color: 'white',
                  borderRadius: 20, padding: '1px 7px', fontSize: 11, fontWeight: 700
                }}>
                  {[filterCategory, filterStatus].filter(Boolean).length}
                </span>
              )}
              <ChevronDown size={14} style={{ transform: showFilter ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {hasFilters && (
              <button
                className="btn-ghost"
                onClick={() => { setFilterCategory(''); setFilterStatus(''); }}
                style={{ padding: '10px 12px', gap: 6 }}
                id="clear-filter"
              >
                <X size={14} /> Reset
              </button>
            )}
          </div>

          {showFilter && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Kategori</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        id={`filter-cat-${cat.replace(/\s/g, '-')}`}
                        onClick={() => setFilterCategory(filterCategory === cat ? '' : cat)}
                        className={`tag-pill ${CATEGORY_COLORS[cat]}`}
                        style={{ border: filterCategory === cat ? '1px solid currentColor' : '1px solid transparent' }}
                      >{cat}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Status</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_STATUSES.map((st) => (
                      <button
                        key={st}
                        id={`filter-status-${st.replace(/\s/g, '-')}`}
                        onClick={() => setFilterStatus(filterStatus === st ? '' : st)}
                        className={`status-badge ${STATUS_COLORS[st]}`}
                        style={{ cursor: 'pointer', border: filterStatus === st ? '1px solid currentColor' : undefined }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card" style={{ padding: 64, textAlign: 'center' }}>
            <Lightbulb size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
            <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {ideas.length === 0 ? 'Belum ada ide tersimpan' : 'Tidak ada ide yang cocok'}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
              {ideas.length === 0
                ? 'Mulai tambahkan ide inovasi dan perbaikan kerja Anda.'
                : 'Coba ubah kata pencarian atau filter.'}
            </p>
            {ideas.length === 0 && (
              <Link href="/idea/new"><button className="btn-primary"><Plus size={16} /> Tambah Ide Pertama</button></Link>
            )}
          </div>
        ) : (
          Object.entries(grouped).map(([month, monthIdeas]) => (
            <div key={month}>
              <div className="month-divider">
                <span>{formatMonth(month)}</span>
              </div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {monthIdeas.map((idea, i) => (
                  <IdeaCard key={idea.id} idea={idea} onDelete={handleDelete} animationDelay={i * 60} />
                ))}
              </div>
            </div>
          ))
        )}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
