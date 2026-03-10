'use client';

import { useState, useEffect } from 'react';

interface ToastData {
    message: string;
    type: 'success' | 'error' | 'info';
}

export function useToast() {
    const [toast, setToast] = useState<ToastData | null>(null);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    return { toast, showToast: setToast };
}

export default function Toast({ toast }: { toast: ToastData | null }) {
    if (!toast) return null;

    const icons: Record<string, string> = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
    };

    return (
        <div className={`toast toast-${toast.type}`}>
            <span>{icons[toast.type]}</span>
            {toast.message}
        </div>
    );
}
