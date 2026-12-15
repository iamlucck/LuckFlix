# Beta.2 — Política de senhas

Novas senhas: 8–256 caracteres, uma maiúscula ASCII, uma minúscula ASCII e um dígito. Símbolos permitidos. Login existente não muda. Cadastro, setup, criação administrativa, alteração e reset validados no servidor. Sem SQL.

Teste em ambiente separado: rejeitar `Abc1234`, `abcdefgh1`, `ABCDEFG1`, `Abcdefgh`; aceitar `Abcdefg1` e senha longa com símbolos; verificar login antigo e alteração de senha. Exemplos apenas para testes, não para uso real.
