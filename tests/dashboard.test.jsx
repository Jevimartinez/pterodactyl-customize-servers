import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http } from '@pterodactyl/sdk';
import extension from '../client/index';
import { assign, bytes, defaults, organize, reorder, statusOf, totals } from '../client/model';

let Dashboard;
extension.setup({ views: { override(name, view) {
    if (name === 'dashboard.serverList') Dashboard = view;
} } });
function item(name, power) {
    const state = power === 'suspended' ? { kind: 'unavailable', reason: power } :
        { kind: 'ready', power, cpu: { value: 15 }, memory: { value: 1024 }, disk: { value: 2048 } };
    return { uuid: name, identifier: name, name, server: { name }, state, address: name + '.example.invalid' };
}
const page = [item('Alpha', 'running'), item('Beta', 'suspended'), item('Gamma', 'offline'), item('Delta', 'starting')];
let stored;
beforeEach(() => {
    stored = { revision: 0, settings: null };
    vi.spyOn(http, 'get').mockImplementation(async () => ({ data: stored }));
    vi.spyOn(http, 'put').mockImplementation(async (_, { revision, settings }) => {
        if (revision !== stored.revision) throw { response: { status: 409 } };
        stored = { revision: revision + 1, settings };
        return { data: { revision: stored.revision } };
    });
});
afterEach(() => { cleanup(); document.documentElement.lang = ''; });

const renderPanel = (extra = {}) => render(<Dashboard Default={() => <div>Classic</div>}
    model={{ servers: page, scope: 'mine', pagination: { currentPage: 1, totalPages: 1 }, actions: {}, ...extra }} />);
async function mount(extra) {
    const view = renderPanel(extra);
    await screen.findByRole('searchbox');
    return view;
}
const button = name => screen.getByRole('button', { name });
const click = name => fireEvent.click(button(name));
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const names = () => screen.queryAllByRole('article').map(el => el.querySelector('a').textContent);

describe('Organization', () => {
    it('replaces visible positions only, including across pages', () => {
        const prefs = { ...defaults, order: ['Extra','Alpha','Beta','Gamma','Delta'] };
        const {visible} = organize(page, prefs, 'all', 'any', 'a');
        const result = reorder(prefs, page, visible.filter(s => s.name !== 'Beta'), 'Alpha','Delta');
        expect(result.order).toEqual(['Extra','Gamma','Beta','Delta','Alpha']);
    });
    it('never crosses pin tiers or acts on a stale drag', () => {
        const prefs = { ...defaults, favorites: ['Gamma'] };
        expect(reorder(prefs, page, page, 'Gamma','Alpha')).toBe(prefs);
        expect(reorder(prefs, page, page, 'Missing','Beta')).toBe(prefs);
    });
    it('allows one folder per server', () => {
        const folders = [{id:'a',members:['x']},{id:'b',members:[]}];
        expect(assign(folders,'x','b').map(f => f.members)).toEqual([[],['x']]);
        expect(assign(folders,'x','').map(f => f.members)).toEqual([[],[]]);
    });
    it('counts only reported data and distinguishes unavailable servers', () => {
        expect(totals(page)).toEqual({ running: 1, reported: 3, cpu: 45, memory: 3072, disk: 6144 });
        expect(bytes(2 ** 30)).toBe('1 GiB');
        expect(bytes(0)).toBe('0 B');
        expect(statusOf({state:{kind:'loading'}})).toBe('loading');
        expect(statusOf({state:{kind:'unavailable',reason:'maintenance'}})).toBe('unavailable');
    });
});

describe('Dashboard', () => {
    it('pins favorites, supports keyboard controls and restores the layout', async () => {
        const view = await mount();
        click('Favorite · Gamma');
        fireEvent.keyDown(button('Drag to reorder or use ↑ and ↓ · Alpha'), { key: 'ArrowDown' });
        click('Grid');
        expect(names()).toEqual(['Gamma','Beta','Alpha','Delta']);
        fireEvent.keyDown(button('Drag to reorder or use ↑ and ↓ · Gamma'), { key: 'ArrowDown' });
        expect(names()[0]).toBe('Gamma');
        await waitFor(() => expect(stored.settings?.layout).toBe('grid'));
        view.unmount();
        await mount();
        expect(button('Grid').getAttribute('aria-pressed')).toBe('true');
        expect(names()[0]).toBe('Gamma');
        click('Favorites');
        expect(names()).toEqual(['Gamma']);
        click('List');
    });
    function pointer(target, type, x, pointerType = 'mouse') {
        const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 100, button: 0 });
        Object.assign(event, { pointerType, pointerId: 1, isPrimary: true });
        fireEvent(target, event);
    }
    function prepareDrag() {
        const [source,,target] = screen.getAllByRole('article');
        source.setPointerCapture = vi.fn();
        source.hasPointerCapture = () => true;
        source.releasePointerCapture = vi.fn();
        screen.getAllByRole('article').forEach((el,i) => {
            el.getBoundingClientRect = () => new DOMRect(i * 30, 80, 20, 50);
        });
        return {source, target};
    }
    it.each(['mouse','touch'])('reorders with %s and retains navigation', async type => {
        await mount();
        const {source,target} = prepareDrag();
        pointer(source.querySelector(type === 'mouse' ? 'a' : '.csv-grip'), 'pointerdown', 5, type);
        pointer(window, 'pointermove', 65, type);
        expect(source.style.order).toBe('2');
        expect(target.style.order).toBe('1');
        expect(source.style.transform).toContain('translate');
        expect(http.put).not.toHaveBeenCalled();
        pointer(window, 'pointerup', 65, type);
        expect(target.style.order).toBe('');
        expect(http.put).toHaveBeenCalledTimes(1);
        expect(names()).toEqual(['Beta','Gamma','Alpha','Delta']);
        expect(screen.getByText('Alpha').closest('a').getAttribute('href')).toBe('/server/Alpha');
        expect(document.querySelector('a button')).toBeNull();
    });
    it('keeps taps, touch scrolling and cancelled drags from changing the order', async () => {
        await mount();
        const { source } = prepareDrag();
        pointer(source.querySelector('a'), 'pointerdown', 5);
        pointer(window, 'pointerup', 6);
        pointer(source.querySelector('a'), 'pointerdown', 5, 'touch');
        pointer(window, 'pointermove', 40, 'touch');
        pointer(window, 'pointerup', 40, 'touch');
        pointer(source, 'pointerdown', 5);
        pointer(window, 'pointermove', 80);
        fireEvent.keyDown(window, {key:'Escape'});
        pointer(window, 'pointerup', 80);
        expect(source.classList.contains('csv-dragging')).toBe(false);
        expect(http.put).not.toHaveBeenCalled();
    });
    it('leaves old preferences intact and persists an explicit statistics opt-in', async () => {
        stored = {revision: 1, settings: { ...defaults, layout:'grid', favorites:['Delta'] }};
        const view = await mount();
        expect(screen.queryByText('CPU')).toBeNull();
        expect(screen.queryByText(/Reporting usage/)).toBeNull();
        fireEvent.click(screen.getByLabelText('Show stats'));
        await waitFor(() => expect(stored.settings.showStats).toBe(true));
        view.unmount();
        await mount();
        expect(names()[0]).toBe('Delta');
        expect(screen.getByText('45%')).toBeTruthy();
        fireEvent.click(screen.getByLabelText('Show stats'));
        expect(screen.queryByText('CPU')).toBeNull();
    });
    it('filters by status, search and suspended flag without contradictory settings', async () => {
        await mount();
        fireEvent.click(screen.getByLabelText('Hide suspended'));
        expect(names()).toEqual(['Alpha','Gamma','Delta']);
        change('Status','suspended');
        expect(names()).toEqual(['Beta']);
        expect(screen.getByLabelText('Hide suspended').checked).toBe(false);
        change('Status','running');
        expect(names()).toEqual(['Alpha']);
        fireEvent.click(screen.getByLabelText('Show stats'));
        expect(screen.getByText('15%')).toBeTruthy();
        change('Search servers','GAMMA');
        expect(names()).toEqual([]);
        click('Clear filters');
        expect(names()).toHaveLength(4);
    });
    it('creates, assigns, filters, renames and safely removes folders', async () => {
        await mount();
        click('New folder'); change('Folder name','Games'); click('Save');
        change('Folder · Alpha',screen.getByLabelText('Folder · Alpha').options[1].value);
        click('Games');
        expect(names()).toEqual(['Alpha']);
        click('Rename'); change('Folder name','Play'); click('Save');
        click('New folder'); change('Folder name','play');
        expect(button('Save').disabled).toBe(true);
        click('Cancel'); click('Play'); click('Delete folder');
        fireEvent.click(document.querySelector('form button[type=submit]'));
        expect(names()).toHaveLength(4);
        expect(screen.queryByText('Play')).toBeNull();
    });
    it('preserves native pagination, scope and admin controls', async () => {
        const actions = { setPage: vi.fn(), setScope: vi.fn() };
        await mount({ canViewOthers: true, canCreateServers: true, pagination: {currentPage:1,totalPages:2}, actions });
        click('Next');
        fireEvent.click(screen.getByLabelText('Showing your servers'));
        expect(actions.setPage).toHaveBeenCalledWith(2);
        expect(actions.setScope).toHaveBeenCalledWith('others');
        expect(screen.getByText('New server').getAttribute('href')).toBe('/panel/servers/new');
    });
    it('renders Spanish labels without admin controls', async () => {
        document.documentElement.lang = 'es-ES';
        await mount();
        expect(screen.getByText('Ocultar suspendidos')).toBeTruthy();
        expect(screen.queryByText('Nuevo servidor')).toBeNull();
    });
    it('retains the default dashboard when the API fails and can recover', async () => {
        http.get.mockRejectedValueOnce(new Error());
        renderPanel();
        await screen.findByText('Retry');
        expect(screen.getByText('Classic')).toBeTruthy();
        click('Retry');
        await screen.findByRole('searchbox');
    });
    it('retries a failed save', async () => {
        http.put.mockRejectedValueOnce(new Error());
        await mount(); click('Grid');
        await screen.findByText('Retry'); click('Retry');
        await waitFor(() => expect(stored.settings?.layout).toBe('grid'));
    });
    it('coalesces rapid edits and uses the revision acknowledged by the server', async () => {
        let acknowledge;
        http.put.mockImplementationOnce(() => new Promise(resolve => { acknowledge = resolve; }));
        await mount();
        click('Grid');
        click('Favorite · Beta');
        fireEvent.click(screen.getByLabelText('Hide suspended'));
        expect(http.put).toHaveBeenCalledTimes(1);
        stored = { revision: 1, settings: { ...defaults, layout: 'grid' } };
        acknowledge({data: { revision: 1 }});
        await waitFor(() => expect(stored.revision).toBe(2));
        expect(stored.settings).toMatchObject({layout:'grid',favorites:['Beta'],hideSuspended:true});
        expect(http.put).toHaveBeenCalledTimes(2);
    });
    it('protects edits made elsewhere', async () => {
        await mount();
        stored = { revision: 2, settings: { ...defaults, favorites: ['Delta'] } };
        click('Grid');
        await screen.findByText('Preferences changed elsewhere.');
        click('Discard local changes and reload');
        await waitFor(() => expect(names()[0]).toBe('Delta'));
        expect(stored.revision).toBe(2);
    });
});
