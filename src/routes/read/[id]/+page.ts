import { projects, writing } from '$lib/catalog';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';
export const entries = () => [...projects, ...writing].map(({ id }) => ({ id }));
export const load: PageLoad = ({ params }) => {
  if (![...projects, ...writing].some(item => item.id === params.id)) error(404);
  return { id: params.id };
};
