'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false, loading: () => <div className="tiptap-editor" style={{minHeight: 220, display:'flex', alignItems:'center', justifyContent:'center'}}><span style={{color:'var(--text-muted)', fontSize:13}}>Memuat editor...</span></div> });
import MediaUpload from '@/components/MediaUpload';
import Toast, { useToast } from '@/components/Toast';
import {
  getIdeaById, updateIdea, MediaItem, IdeaCategory, IdeaStatus,
  ALL_CATEGORIES, CATEGORY_COLORS, Idea, ALL_STATUSES, STATUS_COLORS
} from '@/lib/store';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function EditIdeaPage() {
  const params = useParams();
  const router = useRouter();
  const { toast, show: showToast, hide: hideToast } = useToast();
  const id = params.id as string;

  const [idea, setIdea] = useState<Idea | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('Produksi');
  const [status, setStatus] = useState<IdeaStatus>('Draft');
  const [targetMonth, setTargetMonth] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const found = getIdeaById(id);
    if (!found) { router.replace('/'); return; }
    setIdea(found);
    setTitle(found.title);
    setDescription(found.description);
    setCategory(found.category);
    setStatus(found.status);
    setTargetMonth(found.targetMonth);
    setMedia(found.media);
  }, [id, router]);

  const handleSave = () => {
    if (!title.trim()) { showToast('Judul ide tidak boleh kosong.', 'error'); return; }
    setSaving(true);
    try {
      updateIdea(id, { title: title.trim(), description, category, status, targetMonth, media });
      showToast('Ide berhasil diperbarui!', 'success');
      setTimeout(() => router.push(`/idea/${id}`), 800);
    } catch {
      showToast('Gagal memperbarui ide.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!mounted || !idea) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 256, flex: 1, padding: '0 32px 80px' }}>
        <div style={{ padding: '40px 0 32px' }}>
          <Link href={`/idea/${id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Kembali ke Detail
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>
                Edit <span className="gradient-text">Ide</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Perbarui detail ide inovasi Anda</p>
            </div>
            <button className="btn-primary" onClick={handleSave} disabled={saving} id="btn-update-idea">
              <Save size={16} />
              {saving ? 'Menyimpan...' : 'Perbarui Ide'}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Judul Ide *
              </label>
              <input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
                style={{ fontSize: 16, fontWeight: 600 }}
                maxLength={120}
              />
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, textAlign: 'right' }}>{title.length}/120</p>
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Detail & Deskripsi Ide
              </label>
              <RichTextEditor content={description} onChange={setDescription} />
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Media Pendukung
              </label>
              <MediaUpload media={media} onChange={setMedia} />
            </div>
          </div>

          <div className="space-y-5">
            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Bulan Periode
              </label>
              <input
                type="month"
                id="edit-month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Status
              </label>
              <div className="space-y-2">
                {ALL_STATUSES.map((s) => (
                  <button
                    key={s}
                    id={`edit-status-${s.replace(/\s/g, '-')}`}
                    onClick={() => setStatus(s)}
                    className={`status-badge ${STATUS_COLORS[s]}`}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 8, textAlign: 'left',
                      cursor: 'pointer', border: status === s ? '1px solid currentColor' : '1px solid var(--border-subtle)',
                      background: status === s ? undefined : '#f8f9fc',
                      justifyContent: 'flex-start',
                      fontWeight: status === s ? 700 : 400,
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 8, flexShrink: 0 }} />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Kategori
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    id={`edit-cat-${cat.replace(/\s/g, '-')}`}
                    onClick={() => setCategory(cat)}
                    className={`tag-pill ${CATEGORY_COLORS[cat]}`}
                    style={{
                      border: category === cat ? '1px solid currentColor' : '1px solid transparent',
                      fontWeight: category === cat ? 700 : 500,
                    }}
                  >{cat}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
