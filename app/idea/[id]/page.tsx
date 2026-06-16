'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Toast, { useToast } from '@/components/Toast';
import {
  getIdeaById, deleteIdea, Idea,
  STATUS_COLORS, CATEGORY_COLORS, formatMonth, ALL_STATUSES, IdeaStatus
} from '@/lib/store';
import {
  ArrowLeft, Edit3, Trash2, Copy, Check, Calendar, Clock,
  ImageIcon, Video, Play, ExternalLink, Share2, ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const STATUS_ORDER: IdeaStatus[] = ['Draft', 'Submitted', 'Sedang Ditinjau', 'Diterima', 'Selesai'];

function StatusTimeline({ current }: { current: IdeaStatus }) {
  const currentIdx = STATUS_ORDER.indexOf(current);
  return (
    <div style={{ padding: '20px 0' }}>
      <div className="status-flow" style={{ alignItems: 'flex-start' }}>
        {STATUS_ORDER.map((s, i) => {
          const done = i <= currentIdx;
          const active = i === currentIdx;
          return (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: i < STATUS_ORDER.length - 1 ? 1 : 0, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <div className="status-dot" style={{
                  borderColor: done ? '#4f6ef7' : 'var(--border-subtle)',
                  background: active ? 'rgba(79,110,247,0.12)' : done ? 'rgba(79,110,247,0.06)' : 'transparent',
                  color: done ? '#4f6ef7' : 'var(--text-muted)',
                  flexShrink: 0,
                  boxShadow: active ? '0 0 12px rgba(79,110,247,0.3)' : 'none',
                }}>
                  {done ? (i === currentIdx ? i + 1 : <Check size={12} />) : i + 1}
                </div>
                {i < STATUS_ORDER.length - 1 && (
                  <div className="status-line" style={{
                    background: i < currentIdx ? 'linear-gradient(90deg, #4f6ef7, #7c68ee)' : 'var(--border-subtle)',
                  }} />
                )}
              </div>
              <p style={{
                fontSize: 10, fontWeight: active ? 700 : 400,
                color: active ? 'var(--accent-primary)' : done ? 'var(--text-secondary)' : 'var(--text-muted)',
                marginTop: 6, textAlign: 'center', whiteSpace: 'nowrap',
              }}>{s}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MediaViewer({ media }: { media: Idea['media'] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedItem = media.find((m) => m.id === selected);

  return (
    <div>
      {selectedItem && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
            zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setSelected(null)}
        >
          <button
            onClick={() => setSelected(null)}
            style={{
              position: 'absolute', top: 20, right: 20,
              background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
              width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', fontSize: 18,
            }}
          >✕</button>
          <div style={{ maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            {selectedItem.type === 'image' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedItem.dataUrl} alt={selectedItem.name} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
            ) : (
              <video src={selectedItem.dataUrl} controls autoPlay style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12 }} />
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((item) => (
          <div key={item.id} className="media-thumb" onClick={() => setSelected(item.id)}>
            {item.type === 'image' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.dataUrl} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div style={{ width: '100%', height: '100%', background: '#e2e6ef', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <video src={item.dataUrl} className="w-full h-full object-cover" style={{ opacity: 0.5 }} />
                <Play size={28} style={{ position: 'absolute', color: '#5a6072' }} />
              </div>
            )}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, padding: '4px 8px',
              background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
            }}>
              <p style={{ fontSize: 10, color: '#e2e6ef', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function IdeaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast, show: showToast, hide: hideToast } = useToast();
  const id = params.id as string;

  const [idea, setIdea] = useState<Idea | null>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const found = getIdeaById(id);
    if (!found) { router.replace('/'); return; }
    setIdea(found);
  }, [id, router]);

  const handleDelete = () => {
    if (!confirm('Yakin ingin menghapus ide ini? Tindakan ini tidak bisa dibatalkan.')) return;
    deleteIdea(id);
    showToast('Ide berhasil dihapus.', 'success');
    setTimeout(() => router.push('/'), 800);
  };

  const copyShareLink = () => {
    const url = `${window.location.origin}/review/${idea!.accessCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    showToast('Link review berhasil disalin!', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  if (!mounted || !idea) return null;

  const imageCount = idea.media.filter((m) => m.type === 'image').length;
  const videoCount = idea.media.filter((m) => m.type === 'video').length;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 256, flex: 1, padding: '0 32px 80px' }}>
        <div style={{ padding: '40px 0 28px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Kembali ke Dashboard
          </Link>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.3, marginBottom: 10 }}>
                {idea.title}
              </h1>
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`status-badge ${STATUS_COLORS[idea.status]}`}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                  {idea.status}
                </span>
                <span className={`tag-pill ${CATEGORY_COLORS[idea.category]}`}>{idea.category}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} /> {formatMonth(idea.targetMonth)}
                </span>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={copyShareLink} className="btn-secondary" id="btn-share" style={{ padding: '9px 14px', fontSize: 13 }}>
                {copied ? <Check size={14} /> : <Share2 size={14} />}
                {copied ? 'Tersalin!' : 'Share ke Atasan'}
              </button>
              <Link href={`/idea/${id}/edit`}>
                <button className="btn-ghost" style={{ padding: '9px 14px', fontSize: 13 }} id="btn-edit">
                  <Edit3 size={14} /> Edit
                </button>
              </Link>
              <button className="btn-danger" onClick={handleDelete} style={{ padding: '9px 14px', fontSize: 13 }} id="btn-delete">
                <Trash2 size={14} /> Hapus
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                Detail Ide
              </h2>
              {idea.description && idea.description !== '<p></p>' ? (
                <div
                  className="tiptap-content"
                  style={{ padding: 0, minHeight: 0, color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 14 }}
                  dangerouslySetInnerHTML={{ __html: idea.description }}
                />
              ) : (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 14 }}>Tidak ada deskripsi.</p>
              )}
            </div>

            {idea.media.length > 0 && (
              <div className="glass-card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                  Media Pendukung
                </h2>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                  {imageCount > 0 && `${imageCount} gambar`}{imageCount > 0 && videoCount > 0 && ' • '}{videoCount > 0 && `${videoCount} video`} — Klik untuk perbesar
                </p>
                <MediaViewer media={idea.media} />
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                Status Progress
              </h3>
              <StatusTimeline current={idea.status} />
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                Informasi
              </h3>
              <div className="space-y-4">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> Dibuat
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {format(new Date(idea.createdAt), 'd MMM yyyy, HH:mm', { locale: localeId })}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={13} /> Diperbarui
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {format(new Date(idea.updatedAt), 'd MMM yyyy, HH:mm', { locale: localeId })}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ImageIcon size={13} /> Gambar
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{imageCount}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Video size={13} /> Video
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{videoCount}</span>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: 24, background: '#f0f4ff', borderColor: 'rgba(79,110,247,0.2)' }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                Link Review Atasan
              </h3>
              <div style={{
                background: '#e8edf8', borderRadius: 8, padding: '8px 12px',
                fontFamily: 'monospace', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10,
                wordBreak: 'break-all',
              }}>
                /review/<strong style={{ color: 'var(--accent-primary)' }}>{idea.accessCode}</strong>
              </div>
              <button onClick={copyShareLink} className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }} id="btn-copy-link">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Link Tersalin!' : 'Salin Link'}
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                Atasan tidak perlu login untuk mengakses
              </p>
            </div>
          </div>
        </div>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
