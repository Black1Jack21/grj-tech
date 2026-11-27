# GRJ-Tech v0.3 — Experiência comercial

Execute na pasta principal: `python -m http.server 8000 --bind 127.0.0.1`.
Abra http://localhost:8000/grj-tech/.

Arquivos HTML, CSS e JS não minificados, com quatro espaços de indentação.
common.js contém acessibilidade, navegação e catálogo compartilhado.
O simulador preserva a chave de seleção da v0.2. O histórico é local, limitado a 30 solicitações fictícias, e pode ser limpo. Não use dados reais. Não há envio, pagamento ou autenticação real. O código demonstrativo é 123456.
O Essência continua externo, na pasta vizinha essencia-inicial. Nenhuma credencial incluída.

## v0.4

Cabeçalho comercial retrátil, painel do cliente com seis áreas, chamados e nome fictício persistidos localmente. O histórico é compartilhado com a vitrine e limitado a 30 registros. Não há autenticação real, isolamento entre empresas, envio de chamados ou cobrança. O Essência continua em pasta irmã. Testar navegação, toque, teclado, impressão e acessibilidade no navegador antes da entrega.

## v0.4.1
Menu lateral com símbolo provisório em SVG; dashboard em largura disponível. Dados locais e autenticação demonstrativa preservados.

## v0.4.2
Cabeçalho horizontal no topo, menu lateral após rolagem e navegação única no painel autenticado fictício.

## v0.5
Vitrine centralizada na largura total, sem margem lateral reservada. Em telas estreitas, o menu flutuante durante a rolagem fica no canto inferior esquerdo. O painel do cliente mantém sua estrutura independente. A validação técnica deve distinguir o protótipo estático de uma arquitetura SaaS real: não há API, MFA real ou backend para testes de carga de autenticação.

## v0.5.1
Remove a margem lateral da página do cliente antes da entrada no painel, inclusive em telas estreitas. Centraliza o símbolo no balão recolhido sem alterar o cabeçalho horizontal. A grade interna do painel permanece independente.

## v0.6.1
Favicon e metadados da v0.6 preservados. Estado inicial do cabeçalho definido no HTML e CSS responsivo; removida a transição de largura para evitar deslocamentos durante a inicialização. Validar novamente o CLS no Lighthouse.
