import {useEffect, useRef, useState, type ReactNode} from 'react';

export function ModuleSectionNav({label, items, action}: {
  label: string;
  action?: ReactNode;
  items: ReadonlyArray<readonly [string, string]>;
}) {
  const bar = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(items[0]?.[0]);
  const key = items.map(([id])=>id).join('|');

  useEffect(() => {
    const ids = key.split('|').filter(Boolean);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const edge = 75 + (bar.current?.offsetHeight ?? 0);
        let selected = ids[0];
        for (const id of ids) {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= edge + 12) selected = id;
        }
        setCurrent(selected);
      });
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[key]);

  function goTo(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    const focus = target.querySelector<HTMLElement>('h2, h3') ?? target;
    if (!focus.hasAttribute('tabindex')) focus.setAttribute('tabindex','-1');
    focus.focus({preventScroll:true});
    setCurrent(id);
    const offset = 74 + (bar.current?.offsetHeight ?? 0);
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({top,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }

  return <nav ref={bar} className="module-sections" aria-label={label}>
    <ul>{items.map(([id,name])=><li key={id}>
      <button type="button" aria-controls={id} aria-current={id===current?'location':undefined} onClick={()=>goTo(id)}>{name}</button>
    </li>)}</ul>{action&&<div className="module-section-action">{action}</div>}
  </nav>;
}
