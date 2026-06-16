'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Toast, { useToast } from '@/components/Toast';
import {
  getIdeaByAccessCode, updateIdea, Idea,
  STATUS_COLORS, CATEGORY_COLORS, formatMonth, ALL_STATUSES, IdeaStatus
} from '@/lib/store';
import { Lightbulb, Calendar, ImageIcon, Video, Play, Check, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const STATUS_ORDER: IdeaStatus[] = ['Draft', 'Submitted', 'Sedang Ditinjau', 'Diterima', 'Selesai'];
const NEXT_STATUS: Partial<Record<IdeaStatus, IdeaStatus>> = {
  Submitted: 'Sedang Ditinjau',
  'Sedang Ditinjau': 'Diterima',
  Diterima: 'Selesai',
};

export default function ReviewPage() {
  const params = useParams();
  const { toast, show: showToast, hide: hideToast } = useToast();
  const code = params.code as string;

  const [idea, setIdea] = useState<Idea | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setMounted(true);
    const found = getIdeaByAccessCode(code);
    if (!found) { setNotFound(true); return; }
    setIdea(found);
  }, [code]);

  const handleUpdateStatus = (newStatus: IdeaStatus) => {
    if (!idea) return;
    setUpdating(true);
    const updated = updateIdea(idea.id, { status: newStatus });
    if (updated) {
      setIdea(updated);
      showToast(`Status diperbarui ke "${newStatus}"`, 'success');
    }
    setUpdating(false);
  };

  if (!mounted) return null;

  if (notFound) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-primary)', flexDirection: 'column', gap: 12,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: 20,
          background: '#fef2f2', border: '1px solid #fecaca',
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8,
        }}>
          <span style={{ fontSize: 28 }}>🔍</span>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>Ide Tidak Ditemukan</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Kode akses tidak valid atau ide telah dihapus.</p>
        <p style={{ fontFamily: 'monospace', color: 'var(--accent-primary)', fontSize: 13, background: 'rgba(79,110,247,0.08)', padding: '6px 14px', borderRadius: 8 }}>
          Kode: {code}
        </p>
      </div>
    );
  }

  if (!idea) return null;

  const selectedItem = idea.media.find((m) => m.id === selectedMedia);
  const currentIdx = STATUS_ORDER.indexOf(idea.status);
  const nextStatus = NEXT_STATUS[idea.status];
  const imageCount = idea.media.filter((m) => m.type === 'image').length;
  const videoCount = idea.media.filter((m) => m.type === 'video').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {selectedItem && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setSelectedMedia(null)}
        >
          <button onClick={() => setSelectedMedia(null)} style={{
            position: 'absolute', top: 20, right: 20,
            background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
            width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', fontSize: 18,
          }}>✕</button>
          <div onClick={(e) => e.stopPropagation()}>
            {selectedItem.type === 'image' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedItem.dataUrl} alt={selectedItem.name} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
            ) : (
              <video src={selectedItem.dataUrl} controls autoPlay style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12 }} />
            )}
          </div>
        </div>
      )}

      <div style={{
        background: '#f8f9fc',
        borderBottom: '1px solid var(--border-subtle)', padding: '20px 32px',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #4f6ef7, #6c5ce7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(79,110,247,0.3)',
            }}>
              <Lightbulb size={18} color="white" />
            </div>
            <div>
              <p className="gradient-text" style={{ fontWeight: 800, fontSize: 15 }}>IdeaVault</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Mode Review — Hanya Baca</p>
            </div>
          </div>
          <div style={{
            background: '#fffbeb', border: '1px solid #fde68a',
            borderRadius: 20, padding: '4px 14px', fontSize: 12, color: '#d97706', fontWeight: 600,
          }}>
            Review Mode
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' }}>
        <div className="animate-fade-up" style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.3, marginBottom: 12 }}>
            {idea.title}
          </h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`status-badge ${STATUS_COLORS[idea.status]}`}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
              {idea.status}
            </span>
            <span className={`tag-pill ${CATEGORY_COLORS[idea.category]}`}>{idea.category}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={12} /> {formatMonth(idea.targetMonth)}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Dibuat {format(new Date(idea.createdAt), 'd MMM yyyy', { locale: localeId })}
            </span>
          </div>
        </div>

        <div className="glass-card animate-fade-up" style={{ padding: 24, marginBottom: 24, background: '#f0f4ff', borderColor: 'rgba(79,110,247,0.2)', animationDelay: '60ms', opacity: 0, animationFillMode: 'forwards' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>
                Tindakan Reviewer
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Status saat ini: <strong style={{ color: 'var(--accent-primary)' }}>{idea.status}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {nextStatus && (
                <button
                  id="btn-advance-status"
                  className="btn-primary"
                  onClick={() => handleUpdateStatus(nextStatus)}
                  disabled={updating}
                  style={{ padding: '9px 18px', fontSize: 13 }}
                >
                  <Check size={14} />
                  Setujui → {nextStatus}
                </button>
              )}
              {idea.status !== 'Draft' && (
                <select
                  id="select-status"
                  onChange={(e) => handleUpdateStatus(e.target.value as IdeaStatus)}
                  value={idea.status}
                  className="input-field"
                  style={{ width: 'auto', padding: '9px 14px', fontSize: 13, cursor: 'pointer' }}
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 0, alignItems: 'center' }}>
              {STATUS_ORDER.map((s, i) => {
                const done = i <= currentIdx;
                return (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STATUS_ORDER.length - 1 ? 1 : 0 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      background: done ? '#4f6ef7' : '#d0d5e0',
                      boxShadow: i === currentIdx ? '0 0 8px rgba(79,110,247,0.5)' : 'none',
                      transition: 'all 0.3s',
                    }} />
                    {i < STATUS_ORDER.length - 1 && (
                      <div style={{ flex: 1, height: 2, background: i < currentIdx ? 'rgba(79,110,247,0.4)' : 'var(--border-subtle)', transition: 'all 0.3s' }} />
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              {STATUS_ORDER.map((s, i) => (
                <span key={s} style={{ fontSize: 10, color: i <= currentIdx ? 'var(--text-secondary)' : 'var(--text-muted)', fontWeight: i === currentIdx ? 700 : 400 }}>{s}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card animate-fade-up" style={{ padding: 28, animationDelay: '120ms', opacity: 0, animationFillMode: 'forwards' }}>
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
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 14 }}>Tidak ada deskripsi yang ditambahkan.</p>
              )}
            </div>

            {idea.media.length > 0 && (
              <div className="glass-card animate-fade-up" style={{ padding: 28, animationDelay: '180ms', opacity: 0, animationFillMode: 'forwards' }}>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                  Media Pendukung
                </h2>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                  {imageCount > 0 && `${imageCount} gambar`}{imageCount > 0 && videoCount > 0 && ' • '}{videoCount > 0 && `${videoCount} video`} — Klik untuk perbesar
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {idea.media.map((item) => (
                    <div key={item.id} className="media-thumb" onClick={() => setSelectedMedia(item.id)}>
                      {item.type === 'image' ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.dataUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div style={{ width: '100%', height: '100%', background: '#e2e6ef', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                          <video src={item.dataUrl} className="w-full h-full object-cover" style={{ opacity: 0.5 }} />
                          <Play size={28} style={{ position: 'absolute', color: '#5a6072' }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="animate-fade-up" style={{ animationDelay: '240ms', opacity: 0, animationFillMode: 'forwards' }}>
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                Informasi
              </h3>
              <div className="space-y-4">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Periode</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{formatMonth(idea.targetMonth)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Kategori</span>
                  <span className={`tag-pill ${CATEGORY_COLORS[idea.category]}`} style={{ fontSize: 11 }}>{idea.category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dibuat</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {format(new Date(idea.createdAt), 'd MMM yyyy', { locale: localeId })}
                  </span>
                </div>
                {imageCount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Gambar</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{imageCount}</span>
                  </div>
                )}
                {videoCount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Video</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{videoCount}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
