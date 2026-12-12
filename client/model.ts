import type { ServerListItem } from '@pterodactyl/sdk/theme';

export type Folder = { id: string; name: string; members: string[] };
export type Settings = {
    layout: 'list' | 'grid';
    hideSuspended: boolean;
    showStats?: boolean;
    order: string[];
    favorites: string[];
    folders: Folder[];
};
export const defaults: Settings = { layout: 'list', hideSuspended: false, order: [], favorites: [], folders: [] };
export const statuses = ['any', 'running', 'offline', 'starting', 'stopping', 'suspended', 'unavailable', 'loading'] as const;
export type Status = typeof statuses[number];

export function folderId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    // Older browsers may expose getRandomValues without randomUUID.
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    return Array.from(bytes, (b, i) => ([4,6,8,10].includes(i) ? '-' : '') + b.toString(16).padStart(2, '0')).join('');
}

export function statusOf({ state }: ServerListItem): Status {
    if (state.kind === 'ready') return state.power;
    return state.kind === 'unavailable' && state.reason === 'suspended' ? 'suspended' : state.kind;
}

export function organize(items: readonly ServerListItem[], prefs: Settings, group: string, status: Status, query: string) {
    const rank = new Map(prefs.order.map((id, i) => [id, i]));
    const pinned = new Set(prefs.favorites);
    const folders = new Map(prefs.folders.flatMap(f => f.members.map(id => [id, f.id] as const)));
    const needle = query.trim().toLowerCase();
    const visible = items.filter(item => {
        const id = item.uuid;
        if (group === 'favorites' ? !pinned.has(id) : group !== 'all' && group !== (folders.get(id) ?? 'none')) return false;
        const actual = statusOf(item);
        if (prefs.hideSuspended && actual === 'suspended') return false;
        if (status !== 'any' && actual !== status) return false;
        return [item.name, item.address, item.description, item.identifier].some(s => s?.toLowerCase().includes(needle));
    });
    visible.sort((a,b) => Number(pinned.has(b.uuid)) - Number(pinned.has(a.uuid)) ||
        (rank.get(a.uuid) ?? Infinity) - (rank.get(b.uuid) ?? Infinity));
    return { visible, folders, pinned };
}

// Replace only the slots belonging to the currently visible pin tier.
export function reorder(prefs: Settings, page: readonly ServerListItem[], visible: ServerListItem[], from: string, to: string) {
    const pinned = new Set(prefs.favorites);
    const ids = visible.map(s => s.uuid).filter(id => pinned.has(id) === pinned.has(from));
    if (from === to || !ids.includes(from) || !ids.includes(to)) return prefs;
    const slots = new Set(ids);
    const destination = ids.indexOf(to);
    ids.splice(ids.indexOf(from), 1);
    ids.splice(destination, 0, from);
    const order = [...new Set([...prefs.order, ...page.map(s => s.uuid)])];
    let index = 0;
    return { ...prefs, order: order.map(id => slots.has(id) ? ids[index++] : id) };
}

export function assign(folders: Folder[], id: string, target: string) {
    return folders.map(f => ({ ...f, members: f.id === target ? [...new Set([...f.members, id])] : f.members.filter(x => x !== id) }));
}

export function totals(items: ServerListItem[]) {
    const sum = { running: 0, reported: 0, cpu: 0, memory: 0, disk: 0 };
    for (const { state } of items) {
        if (state.kind !== 'ready') continue;
        sum.reported++;
        if (state.power === 'running') sum.running++;
        sum.cpu += state.cpu.value;
        sum.memory += state.memory.value;
        sum.disk += state.disk.value;
    }
    return sum;
}

export function bytes(n: number) {
    const i = Math.max(0, Math.min(4, Math.floor(Math.log(n || 1) / Math.log(1024))));
    return Number((n / 1024 ** i).toFixed(1)) + ' ' + ['B', 'KiB', 'MiB', 'GiB', 'TiB'][i];
}
