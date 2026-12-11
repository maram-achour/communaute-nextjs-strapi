'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { api, StrapiError } from '@/lib/strapi';
import { clearSession, getSession, setSession } from '@/lib/session';
import { validateDiscussionInput, validateReplyContent, type FieldErrors } from '@/lib/validation';

export interface FormState {
  ok?: boolean;
  errors?: FieldErrors;
  values?: Record<string, string>;
}

const text = (fd: FormData, key: string) => String(fd.get(key) ?? '');

async function toFormState(e: unknown, values: Record<string, string>): Promise<FormState> {
  if (e instanceof StrapiError) {
    if (e.status === 401 || e.status === 403) {
      await clearSession();
      return { values, errors: { form: 'Votre session a expiré ou vous n’avez pas le droit de publier. Reconnectez-vous.' } };
    }
    return { values, errors: { ...e.fieldErrors, ...(Object.keys(e.fieldErrors).length ? {} : { form: e.message }) } };
  }
  return { values, errors: { form: 'Une erreur inattendue est survenue.' } };
}

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  try {
    const { jwt, user } = await api.login(text(fd, 'identifier'), text(fd, 'password'));
    await setSession(jwt, user.username);
  } catch (e) {
    return { errors: { form: e instanceof StrapiError && e.status === 400 ? 'Identifiants incorrects.' : 'Connexion impossible pour le moment.' } };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function logoutAction() {
  await clearSession();
  revalidatePath('/', 'layout');
}

export async function createDiscussionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { title: text(fd, 'title'), content: text(fd, 'content'), category: text(fd, 'category'), type: text(fd, 'type') };
  const errors = validateDiscussionInput(values);
  if (Object.keys(errors).length) return { values, errors };

  const session = await getSession();
  if (!session) return { values, errors: { form: 'Connectez-vous pour publier une discussion.' } };

  let slug: string;
  try {
    slug = (await api.createDiscussion(session.jwt, values)).slug;
  } catch (e) {
    return toFormState(e, values);
  }
  revalidateTag('discussions');
  redirect(`/discussions/${slug}`);
}

export async function createReplyAction(slug: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const content = text(fd, 'content');
  const error = validateReplyContent(content);
  if (error) return { values: { content }, errors: { content: error } };

  const session = await getSession();
  if (!session) return { values: { content }, errors: { form: 'Connectez-vous pour répondre.' } };

  try {
    await api.createReply(session.jwt, slug, content);
  } catch (e) {
    return toFormState(e, { content });
  }
  revalidateTag(`discussion:${slug}`);
  revalidateTag('discussions');
  return { ok: true };
}
