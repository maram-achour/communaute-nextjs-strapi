// Validation UX côté frontend. Les mêmes règles sont APPLIQUÉES côté Strapi (source de vérité).
export const TITLE_MIN_LENGTH = 10;

export type FieldErrors = Partial<Record<'title' | 'content' | 'category' | 'type' | 'form', string>>;
export interface DiscussionInput { title: string; content: string; category: string; type: string }

export function validateDiscussionInput(input: DiscussionInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.title.trim().length < TITLE_MIN_LENGTH) errors.title = `Le titre doit contenir au moins ${TITLE_MIN_LENGTH} caractères.`;
  if (!input.content.trim()) errors.content = 'Le contenu est obligatoire.';
  if (!input.category) errors.category = 'Choisissez une catégorie.';
  if (input.type !== 'question' && input.type !== 'discussion') errors.type = 'Choisissez un type.';
  return errors;
}

export function validateReplyContent(content: string): string | undefined {
  return content.trim() ? undefined : 'La réponse ne peut pas être vide.';
}
