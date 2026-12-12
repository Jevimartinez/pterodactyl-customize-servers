import { useEffect, useRef, useState } from 'react';
import { http } from '@pterodactyl/sdk';
import { defaults, type Settings } from './model';

const url = '/api/client/extensions/customize-servers/preferences';
type Phase = 'loading' | 'failed' | 'saved' | 'saving' | 'unsaved' | 'conflict';

export function usePreferences() {
    const [phase, setPhase] = useState<Phase>('loading');
    const [settings, setSettings] = useState(defaults);
    const revision = useRef(0);
    const pending = useRef<Settings | null>(null);
    const busy = useRef(false);
    const [attempt, retry] = useState(0);

    useEffect(() => {
        let active = true;
        http.get(url).then(({ data }) => {
            if (!active) return;
            if (!Number.isInteger(data.revision)) throw new Error('Invalid response');
            revision.current = data.revision;
            setSettings(data.settings ?? defaults);
            setPhase('saved');
        }).catch(() => { if (active) setPhase('failed'); });
        return () => { active = false; };
    }, [attempt]);

    async function flush() {
        if (busy.current) return;
        busy.current = true;
        setPhase('saving');
        try {
            while (pending.current) {
                const snapshot = pending.current;
                const { data } = await http.put(url, { revision: revision.current, settings: snapshot });
                if (data.revision !== revision.current + 1) throw new Error('Invalid response');
                revision.current = data.revision;
                if (pending.current === snapshot) pending.current = null;
            }
            setPhase('saved');
        } catch (error) {
            setPhase((error as { response?: { status: number } }).response?.status === 409 ? 'conflict' : 'unsaved');
        } finally {
            busy.current = false;
        }
    }

    function save(next: Settings) {
        if (phase === 'conflict' || settings === next) return;
        setSettings(next);
        pending.current = next;
        void flush();
    }

    function reload() {
        pending.current = null;
        setPhase('loading');
        retry(n => n + 1);
    }

    return { settings, phase, reload, save, flush };
}
