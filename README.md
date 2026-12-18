# Nexa ERP
 
![Tela de vendas do Nexa ERP](preview.png)

Controle de vendas para duas lojas de um salão. Escolha Centro ou Laranjal e registre a saída de uma unidade.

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

Adicionar usuários e permissões por loja, reposição, histórico de comandas e PostgreSQL.
