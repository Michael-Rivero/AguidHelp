# Sincronização acadêmica dos serviços

Esta etapa compartilha os **serviços e suas evidências** entre aparelhos que
usam a mesma conta de sincronização. O site continua no GitHub Pages. O
Supabase guarda os dados dos serviços em `aguid_demo_services`, com acesso
limitado ao dono da conta autenticada por RLS.

## Configurar

1. No projeto Supabase, abra **Editor SQL** e execute `demo-services.sql`.
2. No Aguid@Help, entre em qualquer perfil de demonstração e abra
   **Configurações → Sincronização da demonstração**.
3. Toque em **Criar acesso**, informe um e-mail seu e uma senha nova para a
   sincronização. Essa conta é diferente da conta do painel Supabase.
4. Confirme o e-mail recebido. Volte ao aplicativo e toque em **Conectar**.
5. No segundo aparelho, abra o mesmo link do Aguid@Help e conecte **a mesma
   conta de sincronização** nas Configurações. Em **Atualizar serviços**, os
   serviços e fotos compartilhados serão carregados.

Não envie a senha a outras pessoas. Esta sincronização foi feita para uma
demonstração acadêmica com dados fictícios, na qual a mesma pessoa alterna
entre os perfis de cliente, profissional e administrador. Ela ainda não é a
autenticação individual de cada cliente, profissional e membro da equipe.

O armazenamento é por serviço, com até cinco fotos comprimidas em cada
serviço. A sincronização requer internet; o aplicativo continua utilizável
localmente sem conexão. Edições simultâneas do mesmo serviço em dois
aparelhos podem sobrescrever campos, então o uso recomendado nesta etapa é
sequencial.
