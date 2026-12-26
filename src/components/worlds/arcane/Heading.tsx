import type { FC, ReactNode } from 'react';

/** 章の題名。頭の印・下の線・うしろのにじみは、紙のほうに、章の色の墨と絵の具で描く（lib/scene/arcane-notes.ts） */
export const Heading: FC<{ children: ReactNode }> = ({ children }) => (
  <header className="ac-head">
    <i className="ac-sign" data-ink="sign" data-wash="0.7" aria-hidden="true" />
    <h2 className="ac-ink" data-ink="under">{children}</h2>
  </header>
);
