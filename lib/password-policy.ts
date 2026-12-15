export const PASSWORD_RULES = [
  { label: 'Mínimo de 8 caracteres', test: (s: string) => s.length >= 8 },
  { label: 'Uma letra maiúscula', test: (s: string) => /[A-Z]/.test(s) },
  { label: 'Uma letra minúscula', test: (s: string) => /[a-z]/.test(s) },
  { label: 'Um número', test: (s: string) => /[0-9]/.test(s) },
  { label: 'Máximo de 256 caracteres', test: (s: string) => s.length <= 256 },
];
export const PASSWORD_MESSAGE = 'A senha deve ter de 8 a 256 caracteres, com pelo menos uma letra maiúscula, uma minúscula e um número.';
export const validNewPassword = (s: string) => PASSWORD_RULES.every(rule => rule.test(s));
