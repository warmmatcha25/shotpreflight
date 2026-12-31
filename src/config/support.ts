export function supportEmailFor(input?: string) {
  const email = input?.trim() ?? '';
  return /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ? email : 'warmmatcha25@gmail.com';
}
