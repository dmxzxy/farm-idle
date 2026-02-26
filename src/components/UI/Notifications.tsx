import React from 'react';
import { useGameStore } from '../../store/gameStore';
import type { Notification } from '../../types';

const TYPE_STYLE: Record<Notification['type'], string> = {
  success: 'bg-green-600 border-green-400',
  info:    'bg-blue-600 border-blue-400',
  warning: 'bg-yellow-600 border-yellow-400',
  error:   'bg-red-600 border-red-400',
};

export default function Notifications() {
  const notifications = useGameStore(s => s.notifications);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-xs">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`px-3 py-2 rounded-lg border text-white text-sm font-medium shadow-lg animate-fade-in ${TYPE_STYLE[n.type]}`}
        >
          {n.message}
        </div>
      ))}
    </div>
  );
}
