import type { FC, ReactNode } from 'react';

/** 章の題名。両端に、標志と同じ、四つの角を持つ星が付く */
export const SkyTitle: FC<{ children: ReactNode }> = ({ children }) => <h2 className="sk-title"><span>{children}</span><i className="sk-star" aria-hidden="true" /></h2>;
