import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

export function useRealtimeSubscription(
  table: string,
  callback: (payload: any) => void,
  event: 'INSERT' | 'UPDATE' | 'DELETE' | '*' = '*'
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const channel = supabase
      .channel(`realtime:${table}:${event}:${Math.random()}`)
      .on('postgres_changes', { event, schema: 'public', table }, (payload) => {
        callbackRef.current(payload);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, event]); // callback via ref — não recria o canal quando callback muda
}
