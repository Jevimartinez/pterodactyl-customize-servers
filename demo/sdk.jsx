// Simulated panel primitives for a standalone, offline UI preview.
import { Activity, Cpu, MemoryStick, HardDrive, LayoutGrid, List, Star, Folder, Plus,
    GripVertical, ChevronUp, ChevronDown, Server } from 'lucide-react';
import { defaults, bytes } from '../client/model';
export { Slot, NewLinkButton, PaginationFooter, PageHeading, Switch, definePterodactylExtension, useCurrentUser } from '../tests/sdk';

const icons = { activity: Activity, cpu: Cpu, 'memory-stick': MemoryStick, 'hard-drive': HardDrive,
    'layout-grid': LayoutGrid, list: List, star: Star, folder: Folder, plus: Plus,
    'grip-vertical': GripVertical, 'chevron-up': ChevronUp, 'chevron-down': ChevronDown };
export function NamedIcon({name,...props}) {
    const Icon = icons[name];
    return <Icon {...props} />;
}
let data = {revision:0, settings:{ ...defaults, favorites:['atlas'], folders:[
    { id:'games', name:'Games', members:['atlas','harbor'] }, { id:'apps', name:'Apps', members:['notes'] }
]}};
export const http = {
    get: async () => ({ data }),
    put: async (_, { settings }) => ({ data: data = { revision:data.revision + 1, settings } }),
};
export const ListRow = ({children,className,status}) => <a href="#" onClick={e => e.preventDefault()} className={className}
    style={{'--signal':{success:'#58ce9b',warning:'#efb856',danger:'#fa747f'}[status]}}>{children}</a>;
export const View = ({server:s, className}) => <div className={'demo-card ' + className}>
    <strong><Server size={18}/>{s.name}</strong><span>{s.address}</span>
    {s.state.kind === 'ready' && <span>{s.state.cpu.value}% CPU · {bytes(s.state.memory.value)} RAM</span>}
</div>;
