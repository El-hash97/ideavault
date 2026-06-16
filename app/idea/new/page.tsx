'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false, loading: () => <div className="tiptap-editor" style={{minHeight: 220, display:'flex', alignItems:'center', justifyContent:'center'}}><span style={{color:'var(--text-muted)', fontSize:13}}>Memuat editor...</span></div> });
import MediaUpload from '@/components/MediaUpload';
import Toast, { useToast } from '@/components/Toast';
import {
  createIdea, MediaItem, IdeaCategory, IdeaStatus,
  ALL_CATEGORIES, CATEGORY_COLORS, getCurrentMonth,
} from '@/lib/store';
import { ArrowLeft, Save, Lightbulb } from 'lucide-react';
import Link from 'next/link';

export default function NewIdeaPage() {
  const router = useRouter();
  const { toast, show: showToast, hide: hideToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('Produksi');
  const [status, setStatus] = useState<IdeaStatus>('Draft');
  const [targetMonth, setTargetMonth] = useState(getCurrentMonth());
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) { showToast('Judul ide tidak boleh kosong.', 'error'); return; }
    setSaving(true);
    try {
      const idea = createIdea({ title: title.trim(), description, category, status, targetMonth, media });
      showToast('Ide berhasil disimpan!', 'success');
      setTimeout(() => router.push(`/idea/${idea.id}`), 800);
    } catch {
      showToast('Gagal menyimpan ide.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 256, flex: 1, padding: '0 32px 80px' }}>
        <div style={{ padding: '40px 0 32px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Kembali ke Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>
                Tambah <span className="gradient-text">Ide Baru</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Dokumentasikan ide inovasi atau perbaikan Anda</p>
            </div>
            <button className="btn-primary" onClick={handleSave} disabled={saving} id="btn-save-idea">
              <Save size={16} />
              {saving ? 'Menyimpan...' : 'Simpan Ide'}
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
                id="idea-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Optimasi alur kerja shift malam untuk mengurangi idle time"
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
              <RichTextEditor
                content={description}
                onChange={setDescription}
                placeholder="Jelaskan latar belakang masalah, solusi yang diusulkan, dan ekspektasi hasil..."
              />
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Media Pendukung (Gambar / Video)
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
                id="idea-month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 10 }}>
                Status Awal
              </label>
              <div className="space-y-2">
                {(['Draft', 'Submitted'] as IdeaStatus[]).map((s) => (
                  <button
                    key={s}
                    id={`status-${s}`}
                    onClick={() => setStatus(s)}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 8, textAlign: 'left',
                      background: status === s ? 'rgba(79,110,247,0.08)' : '#f8f9fc',
                      border: `1px solid ${status === s ? 'rgba(79,110,247,0.2)' : 'var(--border-subtle)'}`,
                      color: status === s ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      fontWeight: status === s ? 600 : 400,
                      cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor', display: 'inline-block', flexShrink: 0 }} />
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
                    id={`cat-${cat.replace(/\s/g, '-')}`}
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

            <div className="glass-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Lightbulb size={36} style={{ color: 'var(--accent-primary)', opacity: 0.7 }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {title || 'Judul ide Anda...'}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {category} • {status}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
