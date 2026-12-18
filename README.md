# Nexa ERP
 
![Tela de vendas do Nexa ERP](preview.png)

Controle de vendas para duas lojas de um salão. Escolha Centro ou Laranjal e registre uma venda ou reposição.

Versão inicial para demonstração local com dados fictícios. Requer Node.js 24.

## Executar

```sh
npm ci
npm run build
npm start
```

Abra http://127.0.0.1:3000. A primeira venda de shampoo na loja Centro soma R$ 37,90 e reduz o saldo de 12 para 11. Laranjal permanece com 12.

## Como funciona

React → API HTTP em TypeScript → SQLite local (nexa.db). A baixa condicional e o lançamento em centavos pertencem à mesma transação. O seletor simula lojas diferentes e não autentica usuários.

## Verificar

```sh
npm ci
npm run check
npm run build
npm test
```

## Próxima etapa

Adicionar usuários e permissões por loja, histórico de comandas e PostgreSQL.

## Reposição e histórico

Informe a quantidade ao lado de um produto e escolha **Vender** ou **Repor**. A reposição aumenta o saldo sem alterar o faturamento. A tela mostra as dez movimentações mais recentes da loja, inclusive após reiniciar. A primeira inicialização recupera as vendas da versão anterior.

A API aceita `POST /api/centro` ou `POST /api/laranjal` com Content-Type application/json. Exemplo de reposição de cinco unidades do shampoo.

```json
{"action":"restock","sku":"01","qty":5}
```

Para uma venda, use `"action":"sell"`. O histórico registra as saídas como quantidades negativas e as entradas como positivas.
