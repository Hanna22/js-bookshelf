import type { ShelfProp } from '../../domain/layout';

export const shelfProps: ShelfProp[] = [
  { name: 'lamp', shelf: 0, after: Infinity, width: 128 },
  { name: 'plant', shelf: 1, after: 0, width: 112 },
  { name: 'cat', shelf: 1, after: Infinity, width: 178 },
  { name: 'mug', shelf: 2, after: 8, width: 74 },
];
