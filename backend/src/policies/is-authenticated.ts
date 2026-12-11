import { errors } from '@strapi/utils';

export default (policyContext) => {
  if (policyContext.state?.user) return true;
  throw new errors.UnauthorizedError('Authentification requise pour publier.');
};
