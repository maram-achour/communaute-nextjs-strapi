import { errors } from '@strapi/utils';

export const TITLE_MIN_LENGTH = 10;
export const TITLE_MAX_LENGTH = 200;
export const CONTENT_MAX_LENGTH = 10000;
export const REPLY_MAX_LENGTH = 5000;
export const DISCUSSION_TYPES = ['question', 'discussion'] as const;
export type DiscussionType = (typeof DISCUSSION_TYPES)[number];

type Issue = { path: string[]; message: string };

function fail(issues: Issue[]): never {
  throw new errors.ValidationError('Les données envoyées sont invalides.', {
    errors: issues.map((i) => ({ ...i, name: 'ValidationError' })),
  });
}

const asString = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function validateDiscussionInput(input: unknown) {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const title = asString(raw.title);
  const content = asString(raw.content);
  const category = asString(raw.category);
  const type = asString(raw.type) || 'discussion';
  const issues: Issue[] = [];

  if (title.length < TITLE_MIN_LENGTH) issues.push({ path: ['title'], message: `Le titre doit contenir au moins ${TITLE_MIN_LENGTH} caractères.` });
  else if (title.length > TITLE_MAX_LENGTH) issues.push({ path: ['title'], message: `Le titre ne doit pas dépasser ${TITLE_MAX_LENGTH} caractères.` });
  if (!content) issues.push({ path: ['content'], message: 'Le contenu est obligatoire.' });
  else if (content.length > CONTENT_MAX_LENGTH) issues.push({ path: ['content'], message: `Le contenu ne doit pas dépasser ${CONTENT_MAX_LENGTH} caractères.` });
  if (!category) issues.push({ path: ['category'], message: 'La catégorie est obligatoire.' });
  if (!(DISCUSSION_TYPES as readonly string[]).includes(type)) issues.push({ path: ['type'], message: 'Le type doit être « question » ou « discussion ».' });

  if (issues.length) fail(issues);
  return { title, content, category, type: type as DiscussionType };
}

export function validateReplyInput(input: unknown) {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const content = asString(raw.content);
  if (!content) fail([{ path: ['content'], message: 'La réponse ne peut pas être vide.' }]);
  if (content.length > REPLY_MAX_LENGTH) fail([{ path: ['content'], message: `La réponse ne doit pas dépasser ${REPLY_MAX_LENGTH} caractères.` }]);
  return { content };
}

export function unknownCategory(): never {
  return fail([{ path: ['category'], message: 'Cette catégorie n\u2019existe pas.' }]);
}

export function slugify(input: string) {
  return input
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}
