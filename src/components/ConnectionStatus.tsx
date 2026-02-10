import { useState, useEffect } from 'react';
import { connectSocket } from '../sockets/socket';
import type { ConnectionStatus } from '../types';

export default function ConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');

  useEffect(() => {
    // Proactively connect or get the existing socket
    const socket = connectSocket();
    
    const updateStatus = () => {
      if (socket.connected) {
        setStatus('connected');
      } else if (socket.active) {
        // 'active' means it is currently trying to connect or stay connected
        setStatus('connecting');
      } else {
        setStatus('disconnected');
      }
    };

    updateStatus();

    socket.on('connect', () => {
      console.log('UI: Socket connected');
      setStatus('connected');
    });
    
    socket.on('disconnect', (reason: string) => {
      console.log('UI: Socket disconnected:', reason);
      setStatus('disconnected');
    });
    
    socket.on('connect_error', () => setStatus('disconnected'));
    socket.on('reconnect_attempt', () => setStatus('reconnecting'));
    socket.on('reconnect', () => setStatus('connected'));

    // Check status periodically as a fallback
    const interval = setInterval(updateStatus, 2000);

    return () => {
      clearInterval(interval);
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('reconnect_attempt');
      socket.off('reconnect');
    };
  }, []);

  if (status === 'connected') return null;

  const getStatusConfig = () => {
    switch (status) {
      case 'connecting':
        return {
          color: 'bg-yellow-500',
          text: 'Connecting...',
          icon: '🔄',
        };
      case 'reconnecting':
        return {
          color: 'bg-orange-500',
          text: 'Reconnecting...',
          icon: '🔄',
        };
      case 'disconnected':
        return {
          color: 'bg-red-500',
          text: 'Offline',
          icon: '⚠️',
        };
      default:
        return {
          color: 'bg-gray-500',
          text: 'Unknown',
          icon: '?',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="fixed top-4 left-4 z-50">
      <div className={`${config.color} text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 backdrop-blur-sm`}>
        <span className="animate-pulse">{config.icon}</span>
        <span className="text-sm font-medium">{config.text}</span>
      </div>
    </div>
  );
}
