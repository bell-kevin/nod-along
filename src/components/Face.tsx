export type Mood = 'nod' | 'sly' | 'surprised';

/** A round face. Nodding faces have happy closed eyes; the sly one looks sideways. */
export function Face({ mood = 'nod', color = 'var(--tint)', size = '2.5rem' }: { mood?: Mood; color?: string; size?: string }) {
  return (
    <svg className={`face face-${mood}`} viewBox="0 0 48 48" style={{ width: size, height: size }} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={color} />
      <g fill="none" stroke="#14231f" strokeWidth="3" strokeLinecap="round">
        {mood === 'nod' && (
          <>
            <path d="M12.5 21q3.5 4 7 0M28.5 21q3.5 4 7 0" />
            <path d="M16.5 30.5q7.5 6.5 15 0" />
          </>
        )}
        {mood === 'sly' && (
          <>
            <path d="M12 16.5h8M28 16.5h8" />
            <path d="M18 32.5h12" />
          </>
        )}
        {mood === 'surprised' && <circle cx="24" cy="33" r="3.5" />}
      </g>
      {mood === 'sly' && (
        <g fill="#14231f">
          <circle cx="19" cy="22" r="2.8" />
          <circle cx="35" cy="22" r="2.8" />
        </g>
      )}
      {mood === 'surprised' && (
        <g fill="#14231f">
          <circle cx="17" cy="21" r="2.8" />
          <circle cx="31" cy="21" r="2.8" />
        </g>
      )}
    </svg>
  );
}
