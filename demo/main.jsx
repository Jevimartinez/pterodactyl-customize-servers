import { createRoot } from 'react-dom/client';
import extension from '../client/index';
if (location.search.includes('es')) document.documentElement.lang = 'es';
if (location.search.includes('mobile')) document.querySelector('main').style.maxWidth = '340px';
const servers = [
    ['atlas','Atlas · Survival','running',34,4,16],
    ['notes','Notebook','running',8,1.5,4],
    ['harbor','Harbor · Creative','offline',0,0,9],
    ['legacy','Legacy world','suspended',0,0,0],
].map(([uuid,name,power,cpu,memory,disk]) => {
    const state = power === 'suspended' ? {kind:'unavailable',reason:'suspended'} :
        {kind:'ready', power, cpu:{value:cpu}, memory:{value:memory * 2**30}, disk:{value:disk * 2**30}};
    const address = uuid + '.example.org';
    return { uuid, name, identifier:uuid, address, state, server:{ name,address,state } };
});
const model = { servers, scope:'mine', actions:{}, pagination:{currentPage:1,totalPages:1} };
extension.setup({ views:{override(_,Dashboard) {
    createRoot(document.getElementById('root')).render(<Dashboard model={model} Default={() => null}/>);
}}});
