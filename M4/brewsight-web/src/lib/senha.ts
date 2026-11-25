// as mesmas regras de senha da API (conferirSenha em UsuarioService.java).
// A tela mostra cada uma marcada conforme a pessoa digita
export const REGRAS_DA_SENHA = [
  { texto: "8 caracteres ou mais", ok: (s: string) => s.length >= 8 },
  { texto: "Uma letra maiúscula", ok: (s: string) => /[A-Z]/.test(s) },
  { texto: "Um número", ok: (s: string) => /[0-9]/.test(s) },
];

export const senhaSegura = (senha: string) => REGRAS_DA_SENHA.every((r) => r.ok(senha));
