import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

// Keep the source in the layout while it follows the pointer. Hit testing uses
// the original slots. Save once, only on a valid pointer release.
export function useReorder(move: (from: string, to: string) => void) {
    const cancel = useRef<(() => void) | null>(null);
    const latest = useRef(move);
    useEffect(() => { latest.current = move; });
    useEffect(() => () => cancel.current?.(), []);

    function begin(event: ReactPointerEvent<HTMLElement>) {
        if (event.button !== 0 || !event.isPrimary || cancel.current || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const source = event.currentTarget;
        const container = source.parentElement!;
        const element = event.target as Element;
        const grip = element.closest('.csv-grip');
        if (!grip && (event.pointerType !== 'mouse' ||
            element.closest('input,button,select,textarea,[role=button],[contenteditable],a:not(.csv-link)'))) return;

        const { pointerId, clientX: x, clientY: y } = event;
        let active = false;
        const cards = Array.from(container.querySelectorAll<HTMLElement>(':scope > [data-csv-id]'));
        const from = cards.indexOf(source);
        let destination = from;
        let slots: DOMRect[] = [];
        const animations = new Map<HTMLElement, Animation>();
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        let frame = 0;
        let px = x, py = y;
        const origin = source.getBoundingClientRect();
        const offsetX = x - origin.left;
        const offsetY = y - origin.top;
        let containerRect = container.getBoundingClientRect();
        const scrollRoot = (() => {
            for (let el = container.parentElement; el; el = el.parentElement) {
                if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el;
            }
            return document.scrollingElement || document.documentElement;
        })();

        function animate(card: HTMLElement, before: DOMRect, after: DOMRect) {
            if (reduced || !card.animate || (before.left === after.left && before.top === after.top)) return;
            const start = 'translate(' + (before.left - after.left) + 'px,' + (before.top - after.top) + 'px)';
            animations.set(card, card.animate([{ transform: start }, { transform: 'none' }],
                { duration: 180, easing: 'cubic-bezier(.2,.8,.25,1)' }));
        }

        // Reflow using CSS order only. Animate from the previous screen positions
        // to the new ones, leaving React's DOM order untouched until release.
        function preview(next: number) {
            const before = cards.map(card => card.getBoundingClientRect());
            animations.forEach(animation => animation.cancel());
            animations.clear();
            const order = [...cards];
            order.splice(from, 1);
            order.splice(next, 0, source);
            order.forEach((card, index) => { card.style.order = String(index); });
            const after = cards.map(card => card.getBoundingClientRect());
            cards.forEach((card, i) => { if (card !== source) animate(card, before[i], after[i]); });
            destination = next;
            container.style.setProperty('--csv-x', source.offsetLeft + 'px');
            container.style.setProperty('--csv-y', source.offsetTop + 'px');
            container.style.setProperty('--csv-w', source.offsetWidth + 'px');
            container.style.setProperty('--csv-h', source.offsetHeight + 'px');
        }

        function update() {
            if (!source.isConnected || cards.length !== container.children.length ||
                cards.some((card,i) => container.children[i] !== card)) return stop();
            const bounds = container.getBoundingClientRect();
            const hitX = px - bounds.left + containerRect.left;
            const hitY = py - bounds.top + containerRect.top;
            const hit = slots.findIndex(r => hitX >= r.left - 7 && hitX <= r.right + 7 &&
                hitY >= r.top - 7 && hitY <= r.bottom + 7);
            const next = hit >= 0 && cards[hit].dataset.pinned === source.dataset.pinned ? hit : from;
            if (next !== destination) preview(next);
            const dx = px - offsetX - bounds.left - source.offsetLeft;
            const dy = py - offsetY - bounds.top - source.offsetTop;
            source.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        }

        function scroll() {
            const edge = 64;
            const bounds = scrollRoot === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : scrollRoot.getBoundingClientRect();
            const speed = py < bounds.top + edge ? py - bounds.top - edge : Math.max(0, py - bounds.bottom + edge);
            if (speed && py >= 0 && py <= window.innerHeight) {
                scrollRoot.scrollTop += Math.max(-18, Math.min(18, Math.round(speed / 4)));
            }
            if (active) frame = requestAnimationFrame(scroll);
        }

        function drag(e: PointerEvent) {
            if (e.pointerId !== pointerId) return;
            px = e.clientX;
            py = e.clientY;
            if (!active) {
                if (Math.hypot(px - x, py - y) < 6) return;
                if (!source.isConnected || from < 0) return stop();
                active = true;
                slots = cards.map(card => card.getBoundingClientRect());
                containerRect = container.getBoundingClientRect();
                source.setPointerCapture(pointerId);
                source.classList.add('csv-dragging');
                container.classList.add('csv-sorting');
                preview(from);
                window.addEventListener('scroll', update, true);
                frame = requestAnimationFrame(scroll);
            }
            e.preventDefault();
            update();
        }

        function end(e: PointerEvent) {
            if (e.pointerId !== pointerId) return;
            if (active) drag(e);
            const to = active && destination !== from ? cards[destination].dataset.csvId : null;
            stop();
            if (to) latest.current(source.dataset.csvId!, to);
        }

        function ignoreClick(e: MouseEvent) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
        function escape(e: KeyboardEvent) { if (e.key === 'Escape') stop(); }
        function interrupt(e: PointerEvent) {
            if (e.pointerId === pointerId && (e.type !== 'lostpointercapture' || e.target === source)) stop();
        }
        function stop() {
            if (active) {
                active = false;
                const release = source.getBoundingClientRect();
                window.removeEventListener('scroll', update, true);
                cancelAnimationFrame(frame);
                animations.forEach(animation => animation.cancel());
                cards.forEach(card => card.style.removeProperty('order'));
                for (const key of ['x','y','w','h']) container.style.removeProperty('--csv-' + key);
                if (source.hasPointerCapture(pointerId)) source.releasePointerCapture(pointerId);
                source.style.removeProperty('transform');
                source.classList.remove('csv-dragging');
                container.classList.remove('csv-sorting');
                requestAnimationFrame(() => {
                    if (source.isConnected && !cancel.current) animate(source, release, source.getBoundingClientRect());
                });
                // A pointer release may generate a click on the underlying server link.
                window.addEventListener('click', ignoreClick, true);
                setTimeout(() => window.removeEventListener('click', ignoreClick, true), 0);
            }
            window.removeEventListener('pointermove', drag);
            window.removeEventListener('pointerup', end);
            window.removeEventListener('pointercancel', interrupt);
            source.removeEventListener('lostpointercapture', interrupt);
            window.removeEventListener('keydown', escape);
            window.removeEventListener('blur', stop);
            cancel.current = null;
        }
        cancel.current = stop;
        window.addEventListener('pointermove', drag, { passive: false });
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', interrupt);
        source.addEventListener('lostpointercapture', interrupt);
        window.addEventListener('keydown', escape);
        window.addEventListener('blur', stop);
    }
    return begin;
}
