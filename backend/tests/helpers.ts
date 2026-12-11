import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { compileStrapi, createStrapi } from '@strapi/strapi';

let instance: any;
const dbFile = path.join(process.cwd(), '.tmp', 'test.db');

export async function startStrapi() {
  if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
  const appContext = await compileStrapi();
  instance = await createStrapi(appContext).load();
  await instance.server.mount();
  return instance;
}

export async function stopStrapi() {
  if (instance) await instance.destroy();
  if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
}

export const api = () => request(instance.server.httpServer);

export async function createUser(username: string) {
  const role = await instance.db.query('plugin::users-permissions.role').findOne({ where: { type: 'authenticated' } });
  const password = 'Test1234!';
  const user = await instance.plugin('users-permissions').service('user').add({
    username, email: `${username}@test.local`, password, provider: 'local', confirmed: true, blocked: false, role: role.id,
  });
  const res = await api().post('/api/auth/local').send({ identifier: username, password });
  return { user, jwt: res.body.jwt as string };
}

export const createCategory = (slug: string, name: string) =>
  instance.documents('api::category.category').create({ data: { name, slug } });
