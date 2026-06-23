# Diretrizes de Projeto: BFF GraphQL com Relay e Microsserviços

Este documento estabelece o roteiro arquitetural e os requisitos conceituais para implementar um laboratório de BFF (Backend-for-Frontend) utilizando GraphQL e Relay, simulando um fluxo de checkout de e-commerce.

---

## 🏗️ 1. Desenho da Arquitetura de Rede

O ambiente deve ser isolado localmente utilizando containers independentes para simular uma malha de serviços distribuídos:

1. **Client Layer (Frontend):** Uma aplicação Single Page Application (SPA) que não conhece as APIs de backend diretamente. Ela se comunica exclusivamente com o Gateway.
2. **Gateway Layer (BFF):** Um servidor GraphQL que atua como proxy inteligente e orquestrador.
3. **Service Layer (Downstream APIs):** Dois microsserviços REST isolados, sem comunicação direta entre si e sem exposição para a internet pública (comunicação apenas interna via rede do orquestrador).

---

## 📝 2. Requisitos dos Componentes e O Que Fazer

### A. Os Microsserviços de Prateleira (REST APIs)
Você deve criar dois servidores HTTP simples para simular os gargalos tradicionais de arquiteturas REST:

* **Serviço de Usuários:** * Deve expor um endpoint `/users/:id`.
    * **O que simular:** Este endpoint deve retornar intencionalmente um payload inflado (Over-fetching). Inclua dados de perfil, objetos complexos de endereço e metadados pesados (como uma string em Base64 simulando telemetria ou biometria). O objetivo é gerar um cenário onde o cliente final seria obrigado a baixar dados inúteis.
* **Serviço de Pedidos:**
    * Deve expor um endpoint `/carts/:id`.
    * **O que simular:** Deve retornar o estado atual do carrinho do usuário, contendo um array de itens com IDs, títulos e preços individuais.

### B. O Gateway GraphQL (BFF)
O papel do Gateway é unificar os contratos e otimizar as chamadas de rede internas.

* **Modelagem do Schema:** Defina tipos estritos para `Item`, `User` e um tipo agregado chamado `CheckoutDetails`. O tipo `CheckoutDetails` deve expor apenas as propriedades que a interface visual de fato precisa (ex: nome do cliente, cidade de entrega, itens e o valor total calculado).
* **Estratégia dos Resolvers (Orquestração):**
    * O resolver da query principal (`checkout`) deve receber os parâmetros necessários.
    * **O que fazer:** Implemente concorrência. O Gateway deve disparar as requisições HTTP para o *Serviço de Usuários* e *Serviço de Pedidos* de forma **paralela** (evitando o gargalo de chamadas sequenciais).
    * **Agregação:** Com os dois payloads REST em mãos, o resolver deve calcular o valor total do carrinho dinamicamente e montar o objeto final mapeado no Schema, filtrando e descartando os dados pesados e desnecessários do usuário antes de responder.

### C. O Frontend (React + Relay)
O Relay possui uma filosofia declarativa e fortemente amarrada ao ciclo de compilação.

* **Configuração do Ambiente:** O cliente de rede do Relay deve ser configurado para converter todas as operações em requisições HTTP `POST` direcionadas ao endpoint `/graphql` do Gateway.
* **Compilação Estática:** O Relay exige que um compilador (`relay-compiler`) rode em background. Ele varre os arquivos de código, valida as queries escritas contra o arquivo do Schema do Gateway e gera artefatos de tipagem estática.
* **Acoplamento de Dados à UI:** No componente de tela, declare a query GraphQL utilizando as tags do Relay. Garanta que o componente só peça os campos que vai renderizar em tela.
* **Gerenciamento de Estado:** Utilize os hooks do Relay (como `usePreloadedQuery`) integrados ao `React.Suspense` para tratar o estado de carregamento de forma nativa na árvore de componentes.

---

## 🚀 3. Roteiro de Validação (O que analisar no Lab?)

Para comprovar que o GraphQL fez sentido nesse cenário, execute os seguintes testes após subir a infraestrutura:

1.  **Inspeção de Payload (Fim do Over-fetching):** Abra a ferramenta de desenvolvedor do navegador na aba de Rede (Network). Avalie o tamanho do JSON que chega no Frontend. Ele deve conter estritamente as propriedades renderizadas, comprovando que o dado pesado (biometria/CPF) ficou retido no Gateway.
2.  **Contagem de Requests (Fim do Under-fetching):** Certifique-se de que o Frontend realizou **apenas uma única chamada de rede** para montar a tela inteira, delegando a complexidade de bater em múltiplas APIs para a rede interna do ecossistema.
3.  **Quebra de Contrato Estático:** Tente alterar o nome de um campo na UI do React sem atualizar o Schema ou a query do Relay. Observe o compilador do Relay barrar o processo, demonstrando a segurança de tipo de ponta a ponta.
