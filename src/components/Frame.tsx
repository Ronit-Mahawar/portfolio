function Plus({ side }: { side: "left" | "right" }) {
  return (
    <svg className="plus" style={{ [side]: -7 }} viewBox="0 0 13 13" stroke="currentColor" aria-hidden="true">
      <path d="M6.5 0v13M0 6.5h13" />
    </svg>
  );
}

/**
 * Full-bleed horizontal line with + marks at the column edges.
 * `rail` makes it a line the mascot can walk on.
 */
export function Rule({ rail = true, id }: { rail?: boolean; id?: string }) {
  return (
    <div className="rule" data-rail={rail ? (id ?? "") : undefined} aria-hidden="true">
      <Plus side="left" />
      <Plus side="right" />
    </div>
  );
}

/** Strip of slanted lines, framed by rules on both sides. */
export function HatchStrip({ rail = true }: { rail?: boolean }) {
  return (
    <>
      <Rule rail={rail} />
      <div className="hatch hatch-strip" aria-hidden="true" />
      <Rule rail={false} />
    </>
  );
}

export function Corner({ children }: { children: React.ReactNode }) {
  return <span className="label">{children}</span>;
}
