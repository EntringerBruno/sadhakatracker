# Corrigir o cadastro: confirmação por link em vez de código

## O problema

O app pede um código de 6 dígitos após o cadastro, mas o e-mail que o Supabase envia hoje (remetente padrão da Lovable, sem domínio próprio configurado) contém apenas um **link de confirmação** — o código numérico nunca é enviado. Resultado: a pessoa cria a conta, espera um código que não chega, e fica travada. Personalizar o texto do e-mail (para enviar o código) só é possível com um domínio de envio próprio, que você não tem.

Além disso, hoje quem clica no link do e-mail cai na home sem nenhum tratamento explícito, o que reforça a sensação de "não funcionou".

## Solução

Alinhar o app ao que o e-mail realmente envia: confirmação por **link**.

1. **Tela de cadastro**: substituir o passo de código de 6 dígitos por uma tela "Verifique seu e-mail" com instruções claras (abra o e-mail enviado para X, clique no botão de confirmação, confira a caixa de spam), botão "Reenviar e-mail" e "Trocar e-mail".
2. **Retorno do link**: tratar o retorno da confirmação no app — ao voltar do e-mail com sessão válida, mostrar uma confirmação de sucesso e levar a pessoa direto ao dashboard; se o link estiver expirado ou inválido, mostrar mensagem clara com opção de reenviar.
3. **Login**: quando o erro for "e-mail não confirmado", oferecer um botão para reenviar o e-mail de confirmação ali mesmo, em vez de só mostrar o erro.
4. **Textos**: atualizar as traduções (EN/PT-BR) do fluxo de código para o fluxo de link, removendo as strings de OTP que deixam de ser usadas.

## Observações

- Nada é alterado no banco de dados; as duas contas que você confirmou manualmente continuam funcionando.
- Se um dia você tiver um domínio próprio, dá para voltar ao código de 6 dígitos com o e-mail personalizado — aviso quando for o caso.
- Como o remetente é o padrão compartilhado, vale orientar os usuários a checar spam; um domínio próprio melhora muito a entrega.

## Detalhes técnicos

- `src/routes/cadastro.tsx`: remover `verifyOtp` e o `InputOTP`; manter `signUp` com `options.emailRedirectTo = window.location.origin` e o `resend({ type: 'signup' })`; estado "aguardando confirmação" puramente informativo.
- Tratamento de retorno: detectar sessão nova via `onAuthStateChange`/`getSession` (fluxo já existente em `src/lib/auth.tsx`) e ler `error_description`/`error_code` do hash da URL para o caso de link expirado; redirecionar para `/dashboard` quando houver sessão.
- `src/routes/login.tsx`: no erro `email_not_confirmed`, expor ação de reenvio.
- `src/lib/i18n.tsx`: trocar as chaves `signup.code*`/`verify*` por chaves do fluxo de link nos dois idiomas.
