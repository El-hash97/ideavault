'use client';
import Link from 'next/link';
import { Idea, STATUS_COLORS, CATEGORY_COLORS, formatMonth } from '@/lib/store';
import { Calendar, ImageIcon, Video, ExternalLink, Edit3, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

interface IdeaCardProps {
  idea: Idea;
  onDelete?: (id: string) => void;
  animationDelay?: number;
}

export default function IdeaCard({ idea, onDelete, animationDelay = 0 }: IdeaCardProps) {
  const imageCount = idea.media.filter((m) => m.type === 'image').length;
  const videoCount = idea.media.filter((m) => m.type === 'video').length;

  const strippedDesc = idea.description.replace(/<[^>]*>/g, '').trim();

  return (
    <div
      className="glass-card animate-fade-up"
      style={{ padding: 20, animationDelay: `${animationDelay}ms`, opacity: 0, animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <Link href={`/idea/${idea.id}`} className="block">
            <h3 style={{
              fontWeight: 700, fontSize: 15, color: 'var(--text-primary)',
              lineHeight: 1.4, marginBottom: 6,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {idea.title}
            </h3>
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`status-badge ${STATUS_COLORS[idea.status]}`}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
              {idea.status}
            </span>
            <span className={`tag-pill ${CATEGORY_COLORS[idea.category]}`}>
              {idea.category}
            </span>
          </div>
        </div>
      </div>

      {idea.media.find((m) => m.type === 'image') && (
        <Link href={`/idea/${idea.id}`} className="block mb-3 overflow-hidden rounded-xl" style={{ height: 140, background: 'var(--bg-secondary)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={idea.media.find((m) => m.type === 'image')!.dataUrl}
            alt={idea.title}
            className="w-full h-full object-cover"
            style={{ transition: 'transform 0.3s' }}
          />
        </Link>
      )}

      {strippedDesc && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {strippedDesc}
        </p>
      )}

      <div className="flex items-center justify-between" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
        <div className="flex items-center gap-3">
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
            <Calendar size={12} />
            {format(new Date(idea.createdAt), 'd MMM yy', { locale: localeId })}
          </span>
          {imageCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
              <ImageIcon size={12} /> {imageCount}
            </span>
          )}
          {videoCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
              <Video size={12} /> {videoCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/idea/${idea.id}`}
            style={{
              width: 28, height: 28, borderRadius: 7,
              background: 'rgba(79,110,247,0.08)',
              border: '1px solid rgba(79,110,247,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-primary)', transition: 'all 0.2s',
            }}
            title="Lihat detail"
          ><ExternalLink size={13} /></Link>
          <Link
            href={`/idea/${idea.id}/edit`}
            style={{
              width: 28, height: 28, borderRadius: 7,
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#d97706', transition: 'all 0.2s',
            }}
            title="Edit"
          ><Edit3 size={13} /></Link>
          {onDelete && (
            <button
              onClick={() => onDelete(idea.id)}
              style={{
                width: 28, height: 28, borderRadius: 7,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s',
              }}
              title="Hapus"
            ><Trash2 size={13} /></button>
          )}
        </div>
      </div>
    </div>
  );
}
