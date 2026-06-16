'use client';
import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

const icons = { success: CheckCircle, error: XCircle, info: Info };
const colors = {
  success: { bg: '#ecfdf5', border: '#a7f3d0', icon: '#10b981', text: '#065f46' },
  error: { bg: '#fef2f2', border: '#fecaca', icon: '#ef4444', text: '#991b1b' },
  info: { bg: '#eff6ff', border: '#bfdbfe', icon: '#4f6ef7', text: '#1e40af' },
};

export default function Toast({ message, type = 'info', duration = 3500, onClose }: ToastProps) {
  const Icon = icons[type];
  const c = colors[type];

  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [duration, onClose]);

  return (
    <div className="toast" style={{ border: `1px solid ${c.border}`, backgroundColor: c.bg }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Icon size={18} style={{ color: c.icon, flexShrink: 0 }} />
        <span style={{ fontSize: 14, color: c.text, fontWeight: 500 }}>{message}</span>
        <button
          onClick={onClose}
          style={{ marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}
        ><X size={14} /></button>
      </div>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const show = (message: string, type: ToastType = 'info') => setToast({ message, type });
  const hide = () => setToast(null);
  return { toast, show, hide };
}
