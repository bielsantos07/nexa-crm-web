# Nexa CRM Web

Interface de gestão comercial para agências de eventos e marketing. O front-end usa React, TypeScript, Vite, Tailwind CSS e TanStack Query.

## Desenvolvimento

1. Instale as dependências com `npm ci`.
2. Se precisar configurar a base da API, crie um arquivo `.env` a partir de `.env.example`. O padrão é `VITE_API_URL=http://localhost:8080`.
3. Inicie a API no projeto `nexa-crm-java` seguindo o README do back-end. Use uma conta cadastrada no servidor ou configure o primeiro administrador conforme aquele README.
4. Execute `npm run dev` e acesse [localhost:5173](http://localhost:5173). A configuração CORS atual do Java espera essa origem.

`npm run build` verifica os tipos e gera `dist/`. Execute `npm run lint` para verificar o código. `npm run preview` serve o build localmente na porta 5173. Em hospedagem estática, configure o fallback das rotas para `index.html` e alinhe a origem e os cookies da API ao domínio de implantação.

## Integração com a API

O navegador mantém o cookie de sessão. O cliente Axios chama `/auth/me` ao abrir a aplicação e obtém o token CSRF antes de enviar operações de escrita. A aplicação consulta o servidor para verificar as permissões e usa as respostas do servidor para atualizar o cache. Todas as solicitações de mudança de estágio são enviadas à API.

A visão geral usa `/dashboard` para os indicadores e a distribuição do funil. A receita prevista exibe `valorEmNegociacao` e a receita conquistada exibe `valorGanho`. As oportunidades recentes vêm de `/oportunidades`, ordenadas por data de cadastro.

Clientes, fotos, anexos, oportunidades, funil e usuários usam os endpoints descritos em `nexa-crm-java/docs/api.md`. O acesso a Usuários e a exclusão de clientes exigem o perfil Administrador.
