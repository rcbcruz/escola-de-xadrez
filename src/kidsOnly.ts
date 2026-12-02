// Xequinho separado: a página /xequinho/ abre só a parte infantil (sem treino de adulto),
// com nome e ícone próprios para instalar na Tela de Início.
export const KIDS_ONLY: boolean =
  typeof window !== 'undefined' && ((window as any).__XEQUINHO__ === true || /\/xequinho\/?$/.test(window.location?.pathname ?? ''));
