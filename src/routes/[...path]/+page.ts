import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
export const trailingSlash = 'always';
export const entries = () => [{ path: '' }, { path: 'writing' }];
export const load: PageLoad = ({ params }) => {
  const section = (params.path || '').replace(/[/]+$/, '') || 'index';
  if (!['index', 'writing'].includes(section)) error(404, 'File not found');
  return { section };
};
