# Sadhana Flow

Quero criar um Web App chamado "Sadhana Tracker" — um app minimalista para praticantes de meditação/mantra registrarem e acompanharem sua Sadhana (prática espiritual diária de contagem de mantras via rosário Rudraksha/mala).

## 1. STACK E AUTENTICAÇÃO (Supabase)

- Usar Supabase como backend (Auth + Database + Storage).

- Cadastro (Sign Up) com os campos: Nome completo, Email, Nome de usuário (username, único).

- Fluxo de autenticação:

  - Sign up cria usuário no Supabase Auth (email + senha) e um registro na tabela "profiles" (id uuid referenciando auth.users, full_name, username, avatar_url, created_at).

  - Enviar email de confirmação de cadastro (confirmation email) usando o fluxo padrão do Supabase Auth — usuário só pode logar após confirmar o email.

  - Criar trigger no Postgres (handle_new_user) para popular a tabela profiles automaticamente após confirmação.

  - Login via email + senha.

  - Proteger todas as rotas internas (dashboard, sadhanas, progresso) — redirecionar usuários não autenticados para /login.

  - Botão de logout visível no header.

  - Sessão deve persistir entre dispositivos (celular e computador) via Supabase Auth session/token, sem depender de localStorage isolado.

## 2. MODELO DE DADOS (Supabase — tabelas)

- profiles: id, full_name, username, avatar_url, theme_preference (dark/light), created_at.

- sadhanas: id, user_id (FK), nome_sadhana, mantra_executado, meta_total_mantras (int), voltas_por_sessao_padrao (int, default 108), created_at.

- practice_logs: id, sadhana_id (FK), user_id (FK), voltas_realizadas (int), mantras_desta_sessao (calculado: voltas_realizadas * 108), data_pratica (timestamp), observacoes (texto opcional).

- Regra de negócio: cada "volta" na Rudraksha = 108 mantras. O campo "voltas" inserido pelo usuário deve multiplicar automaticamente por 108 e somar ao total acumulado daquela sadhana.

- Ativar Row Level Security (RLS) em todas as tabelas: cada usuário só acessa seus próprios dados (auth.uid() = user_id).

## 3. FUNCIONALIDADES PRINCIPAIS

- Dashboard inicial: lista de todas as sadhanas cadastradas pelo usuário, com barra de progresso (% concluído = total de mantras feitos / meta_total_mantras).

- Cadastro de nova Sadhana: formulário com Nome da Sadhana, Mantra executado (texto), Número total de mantras a serem feitos (meta), Voltas já dadas na última prática.

- Registro de prática (log diário): tela simples para inserir "quantas voltas dei hoje" — o sistema calcula automaticamente mantras da sessão (voltas x 108) e soma ao total acumulado da sadhana.

- Página de detalhe por Sadhana: exibir progresso total, histórico completo de todas as práticas (data, voltas, mantras daquela sessão), gráfico simples de evolução ao longo do tempo.

- Múltiplas sadhanas simultâneas: usuário pode ter várias sadhanas ativas, cada uma com seu próprio histórico independente.

## 4. INTERFACE (UI/UX)

- Design minimalista, preto e branco, dois temas alternáveis: "Ultra Dark" (fundo preto puro, texto branco, acentos discretos em cinza) e "Branco" (fundo branco, texto preto, mesma estrutura).

- Toggle de tema visível no header, salvo na preferência do usuário (profiles.theme_preference).

- Tipografia limpa, sem elementos decorativos excessivos, foco em espaço em branco e contemplação visual.

- Navegação simples: Dashboard, Minhas Sadhanas, Nova Sadhana, Perfil, Compartilhar.

- Totalmente responsivo (mobile-first, já que a prática ocorre no celular na maioria das vezes).

## 5. COMPARTILHAMENTO (CARD)

- Página "Compartilhar": usuário seleciona uma sadhana e gera um card de progresso (imagem) mostrando nome da sadhana, mantra, total de mantras feitos, e uma frase/imagem de fundo escolhida pelo próprio usuário.

- Permitir upload de imagem de fundo pelo usuário (armazenada no Supabase Storage, bucket "share-cards", vinculado ao user_id).

- Card gerado deve poder ser baixado como PNG ou compartilhado diretamente (Web Share API para mobile).

- Layout do card também deve respeitar o tema preto/branco minimalista.

## 6. REQUISITOS TÉCNICOS ADICIONAIS

- Persistência de sessão entre dispositivos via Supabase Auth (não usar apenas localStorage).

- Todas as datas armazenadas em UTC, exibidas no fuso do usuário.

- Validações de formulário: campos obrigatórios, username único, email válido.

- Feedback visual de progresso (barra ou círculo percentual) sempre que o usuário salvar uma nova prática.

Comece implementando a autenticação completa (cadastro, confirmação de email, login, proteção de rotas, RLS) antes de qualquer outra funcionalidade.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/813131d7-d33d-45e1-98d1-d98e881062d9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
