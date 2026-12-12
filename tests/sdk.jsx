// Stand-ins for panel-owned navigation, session and visual primitives.
export const http = { get: async () => ({}), put: async () => ({}) };
export const useCurrentUser = () => ({ uuid: 'fixture', language: document.documentElement.lang || 'en' });
export function definePterodactylExtension(definition) { return definition; }
export const NamedIcon = ({ name }) => <i aria-hidden="true" data-icon={name} />;
export const Slot = () => null;
export const View = ({ server, className }) => <div className={className}>{server.name}</div>;
export const ListRow = ({ children, destination, className }) =>
    <a className={className} href={'/server/' + destination.params.id}>{children}</a>;
export const PageHeading = ({ title, actions }) => <header><h1>{title}</h1>{actions}</header>;
export const Switch = ({ label, checked, onChange }) =>
    <label>{label}<input type="checkbox" checked={checked} onChange={onChange} /></label>;
export const NewLinkButton = ({ children, to }) => <a href={to}>{children}</a>;
export const PaginationFooter = ({ pagination, onPageSelect }) => pagination.totalPages > 1 ?
    <button onClick={() => onPageSelect(2)}>Next</button> : null;
