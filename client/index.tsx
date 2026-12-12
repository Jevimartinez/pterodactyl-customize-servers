import { useState } from 'react';
import { definePterodactylExtension, useCurrentUser, ListRow, NamedIcon, NewLinkButton, PageHeading, PaginationFooter, Switch } from '@pterodactyl/sdk';
import { Slot, View, type ViewProps } from '@pterodactyl/sdk/theme';
import { assign, bytes, folderId, organize, reorder, statuses, statusOf, totals, type Settings, type Status } from './model';
import { en, es } from './labels';
import { usePreferences } from './preferences';
import './style.css';

type Props = ViewProps<'dashboard.serverList'>;

function Dashboard(props: Props) {
    const user = useCurrentUser();
    return <Organizer key={user.uuid} {...props} t={user.language?.startsWith('es') ? es : en} />;
}

function Organizer({ model, Default, className, t }: Props & { t: typeof en }) {
    const { settings: prefs, phase, reload, save, flush } = usePreferences();
    const [query, search] = useState('');
    const [status, filter] = useState<Status>('any');
    const [group, select] = useState('all');
    const [editor, edit] = useState<'add' | 'rename' | 'delete' | null>(null);
    const [name, rename] = useState('');
    const [drag, start] = useState('');
    const [over, hover] = useState('');
    const { servers, pagination, actions } = model;
    const patch = (change: Partial<Settings>) => save({ ...prefs, ...change });
    const others = model.scope === 'others';
    const current = prefs.folders.find(f => f.id === group);
    const duplicate = prefs.folders.some(f => f.name.toLowerCase() === name.trim().toLowerCase() &&
        (editor !== 'rename' || current?.id !== f.id));
    const { visible, folders, pinned } = organize(servers, prefs, group, status, query);
    const stats = totals(visible);

    function changeGroup(id: string) {
        select(id);
        edit(null);
    }

    function submitFolder() {
        if (editor === 'delete' && current) {
            patch({ folders: prefs.folders.filter(f => f !== current) });
            changeGroup('all');
        } else if (name.trim() && !duplicate) {
            if (editor === 'add') {
                const id = folderId();
                patch({ folders: [...prefs.folders, { id, name: name.trim(), members: [] }] });
                changeGroup('all');
            } else if (current) {
                patch({ folders: prefs.folders.map(f => f === current ? { ...f, name: name.trim() } : f) });
            }
            edit(null);
        }
    }

    function move(from: string, to: string) {
        save(reorder(prefs, servers, visible, from, to));
        start('');
        hover('');
    }

    if (phase === 'failed') return <>
        <div className="csv-tools" role="alert">{t.failed}<button onClick={reload}>{t.retry}</button></div>
        <Default />
    </>;
    if (phase === 'loading' || !pagination) return <Default />;

    const groups = [{ id: 'all', name: t.all }, { id: 'favorites', name: t.favorites },
        { id: 'none', name: t.none }, ...prefs.folders];
    const summaries = [
        ['activity', t.running, stats.running + ' / ' + visible.length],
        ['cpu', 'CPU', stats.reported ? Number(stats.cpu.toFixed(1)) + '%' : '—'],
        ['memory-stick', 'RAM', stats.reported ? bytes(stats.memory) : '—'],
        ['hard-drive', t.disk, stats.reported ? bytes(stats.disk) : '—'],
    ];
    return <div className={className}>
        <PageHeading title={t.title} actions={<div className="csv-actions">
            {model.canViewOthers && <Switch checked={others} label={others ? t.others : t.mine} controlPosition="end"
                onChange={() => actions.setScope(others ? 'mine' : 'others')} />}
            {model.canCreateServers && <NewLinkButton to="/panel/servers/new">{t.create}</NewLinkButton>}
        </div>} />
        <Slot name="dashboard.before" />
        <div className="csv-dashboard">
            <dl className="csv-summary">{summaries.map(([icon, label, value]) =>
                <div key={icon}><dt><NamedIcon name={icon} size={16} />{label}</dt><dd>{value}</dd></div>)}</dl>
            <div className="csv-caption" role="status">
                {pagination.totalPages > 1 && <span>{t.page} · {pagination.currentPage} / {pagination.totalPages}</span>}
                <span>{t.reporting} · {stats.reported} / {visible.length}</span>
                {phase === 'saving' && <span>{t.saving}</span>}
                {phase === 'unsaved' && <span className="csv-tools">{t.unsaved}<button onClick={flush}>{t.retry}</button></span>}
                {phase === 'conflict' && <span className="csv-tools">{t.conflict}
                    <button onClick={() => { changeGroup('all'); reload(); }}>{t.reload}</button></span>}
            </div>
            <fieldset disabled={phase === 'conflict'}>
                <div className="csv-tools">
                    <input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={e => search(e.target.value)} />
                    <select aria-label={t.status} value={status} onChange={e => {
                        const next = e.target.value as Status;
                        if (next === 'suspended' && prefs.hideSuspended) patch({ hideSuspended: false });
                        filter(next);
                    }}>{statuses.map(s => <option key={s} value={s}>{t[s]}</option>)}</select>
                    <label><input type="checkbox" checked={prefs.hideSuspended} onChange={e => {
                        if (status === 'suspended') filter('any');
                        patch({ hideSuspended: e.target.checked });
                    }} />{t.hide}</label>
                    <div className="csv-actions">{(['list', 'grid'] as const).map(layout =>
                        <button key={layout} title={t[layout]} aria-label={t[layout]} aria-pressed={prefs.layout === layout}
                            onClick={() => patch({ layout })}><NamedIcon name={layout === 'grid' ? 'layout-grid' : 'list'} size={17} /></button>)}</div>
                </div>
                <div className="csv-tools csv-folders">
                    {groups.map(g => <button key={g.id} aria-pressed={group === g.id} onClick={() => changeGroup(g.id)}>
                        {g.id !== 'all' && <NamedIcon name={g.id === 'favorites' ? 'star' : 'folder'} size={14} />}{g.name}</button>)}
                    <button disabled={prefs.folders.length >= 64} onClick={() => { edit('add'); rename(''); }}>
                        <NamedIcon name="plus" size={14} />{t.add}</button>
                    {current && <>
                        <button onClick={() => { edit('rename'); rename(current.name); }}>{t.edit}</button>
                        <button onClick={() => edit('delete')}>{t.remove}</button>
                    </>}
                </div>
                {editor && <form className="csv-tools csv-editor" onSubmit={e => { e.preventDefault(); submitFolder(); }}>
                    {editor === 'delete' ? <span>{t.confirm}</span> : <>
                        <input autoFocus aria-label={t.name} maxLength={48} placeholder={t.name} required
                            value={name} onChange={e => rename(e.target.value)} />
                        {duplicate && <span role="alert">{t.duplicate}</span>}
                    </>}
                    <button type="submit" disabled={editor !== 'delete' && (!name.trim() || duplicate)}>
                        {editor === 'delete' ? t.remove : t.save}</button>
                    <button type="button" onClick={() => edit(null)}>{t.cancel}</button>
                </form>}
                <div className={'csv-items csv-' + prefs.layout}>
                    {visible.map((item, i) => {
                        const { uuid: id, server } = item;
                        const favorite = pinned.has(id);
                        const sameTier = (other?: string) => !!other && favorite === pinned.has(other);
                        const before = visible[i-1]?.uuid;
                        const after = visible[i+1]?.uuid;
                        const state = statusOf(item);
                        return <article key={id} className={over === id ? 'csv-target' : ''}
                            onDragOver={e => { if (drag && sameTier(drag)) { e.preventDefault(); hover(id); } }}
                            onDrop={e => { if (drag) { e.preventDefault(); move(drag, id); } }}>
                            <ListRow className="csv-link" destination={{ to: '/server/$id', params: { id: item.identifier } }}
                                aria-label={item.name} status={state === 'running' ? 'success' :
                                    ['starting', 'stopping', 'loading'].includes(state) ? 'warning' : 'danger'}>
                                <Slot name="dashboard.serverRow.before" data={server} />
                                <View name="dashboard.serverCard" server={server} className="csv-card" />
                                <Slot name="dashboard.serverRow.metrics.after" data={server} />
                                <Slot name="dashboard.serverRow.after" data={server} />
                            </ListRow>
                            <div className="csv-tools csv-row">
                                <span draggable title={t.drag} className="csv-grip" onDragStart={e => {
                                    e.dataTransfer.effectAllowed = 'move';
                                    e.dataTransfer.setData('text/plain', item.identifier);
                                    start(id);
                                }} onDragEnd={() => { start(''); hover(''); }}><NamedIcon name="grip-vertical" size={16} /></span>
                                <button aria-label={t.up + ' · ' + item.name} title={t.up} disabled={!sameTier(before)}
                                    onClick={() => move(id, before)}><NamedIcon name="chevron-up" size={16} /></button>
                                <button aria-label={t.down + ' · ' + item.name} title={t.down} disabled={!sameTier(after)}
                                    onClick={() => move(id, after)}><NamedIcon name="chevron-down" size={16} /></button>
                                <button aria-label={t.pin + ' · ' + item.name} title={t.pin} aria-pressed={favorite}
                                    onClick={() => patch({ favorites: favorite ? prefs.favorites.filter(x => x !== id) : [...prefs.favorites, id] })}>
                                    <NamedIcon name="star" size={16} fill={favorite ? 'currentColor' : 'none'} /></button>
                                <span className="csv-state">{t[state]}</span>
                                {prefs.folders.length > 0 && <select aria-label={t.folder + ' · ' + item.name}
                                    value={folders.get(id) ?? ''} onChange={e => patch({ folders: assign(prefs.folders, id, e.target.value) })}>
                                    <option value="">{t.none}</option>
                                    {prefs.folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                </select>}
                            </div>
                        </article>;
                    })}
                </div>
                {!visible.length && <div className="csv-tools csv-empty">{t.empty}
                    <button onClick={() => {
                        search(''); filter('any'); changeGroup('all');
                        if (prefs.hideSuspended) patch({ hideSuspended: false });
                    }}>{t.clear}</button>
                </div>}
            </fieldset>
            <PaginationFooter pagination={pagination} onPageSelect={actions.setPage} />
        </div>
        <Slot name="dashboard.after" />
    </div>;
}

export default definePterodactylExtension({
    setup({ views }) { views.override('dashboard.serverList', Dashboard); },
});
