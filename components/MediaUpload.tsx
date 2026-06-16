'use client';
import { useState, useRef, useCallback } from 'react';
import { Upload, X, ImageIcon, Video, File } from 'lucide-react';
import { MediaItem } from '@/lib/store';
import { v4 as uuidv4 } from 'uuid';

interface MediaUploadProps {
  media: MediaItem[];
  onChange: (media: MediaItem[]) => void;
}

const MAX_SIZE_MB = 20;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/ogg'];

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function MediaUpload({ media, onChange }: MediaUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files);
    setError(null);
    const readers: Promise<MediaItem>[] = arr.map((file) => {
      return new Promise((resolve, reject) => {
        if (!ACCEPTED.includes(file.type)) {
          reject(`Format tidak didukung: ${file.name}`);
          return;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          reject(`File terlalu besar (maks ${MAX_SIZE_MB}MB): ${file.name}`);
          return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            id: uuidv4(),
            type: file.type.startsWith('video') ? 'video' : 'image',
            name: file.name,
            dataUrl: e.target!.result as string,
            size: file.size,
          });
        };
        reader.onerror = () => reject(`Gagal membaca file: ${file.name}`);
        reader.readAsDataURL(file);
      });
    });
    Promise.allSettled(readers).then((results) => {
      const succeeded: MediaItem[] = [];
      const errors: string[] = [];
      results.forEach((r) => {
        if (r.status === 'fulfilled') succeeded.push(r.value);
        else errors.push(r.reason as string);
      });
      if (errors.length) setError(errors.join(', '));
      if (succeeded.length) onChange([...media, ...succeeded]);
    });
  }, [media, onChange]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const removeMedia = (id: string) => {
    onChange(media.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED.join(',')}
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
        <Upload size={28} className="mx-auto mb-3" style={{ color: 'var(--accent-primary)' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500 }}>
          Klik atau drag & drop untuk upload
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
          Gambar (JPG, PNG, GIF, WebP) • Video (MP4, WebM) • Maks {MAX_SIZE_MB}MB
        </p>
      </div>

      {error && (
        <p style={{ color: '#dc2626', fontSize: 12, background: '#fef2f2', padding: '8px 12px', borderRadius: 8, border: '1px solid #fecaca' }}>
          ⚠️ {error}
        </p>
      )}

      {/* Preview grid */}
      {media.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media.map((item) => (
            <div key={item.id} className="media-thumb group">
              {item.type === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.dataUrl} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <video src={item.dataUrl} className="w-full h-full object-cover" controls={false} />
              )}
              <div
                className="absolute inset-0 flex flex-col justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)' }}
              >
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeMedia(item.id); }}
                  className="ml-auto"
                  style={{
                    background: 'rgba(239,68,68,0.8)', border: 'none', borderRadius: '50%',
                    width: 24, height: 24, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                ><X size={12} /></button>
                <div className="flex items-center gap-1">
                  {item.type === 'image' ? <ImageIcon size={12} style={{ color: '#94a3b8' }} /> : <Video size={12} style={{ color: '#94a3b8' }} />}
                  <span style={{ color: '#94a3b8', fontSize: 11 }}>{formatBytes(item.size)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
