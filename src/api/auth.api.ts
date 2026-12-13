import { MOCK_DEVELOPER } from './client';

export function loginDeveloper(email: string) {
  return { ...MOCK_DEVELOPER, email: email || MOCK_DEVELOPER.email };
}
