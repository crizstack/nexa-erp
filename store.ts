import { DatabaseSync } from 'node:sqlite'

export function createStore(path = ':memory:') {
  const db = new DatabaseSync(path)
  db.exec(`
    CREATE TABLE IF NOT EXISTS products(
      shop TEXT, sku TEXT, name TEXT, stock INTEGER CHECK(stock>=0),
      price INTEGER, PRIMARY KEY(shop,sku));
    CREATE TABLE IF NOT EXISTS sales(
      id INTEGER PRIMARY KEY, shop TEXT, sku TEXT, qty INTEGER, cents INTEGER,
      created TEXT DEFAULT CURRENT_TIMESTAMP);
  `)
  const seed = db.prepare('INSERT OR IGNORE INTO products VALUES (?, ?, ?, ?, ?)')
  for (const shop of ['centro', 'laranjal']) {
    seed.run(shop, '01', 'Shampoo hidratante', 12, 3790)
    seed.run(shop, '02', 'Óleo reparador', 8, 4290)
    seed.run(shop, '03', 'Máscara nutritiva', 4, 5900)
  }
  return {
    report(shop: string) {
      return {
        products: db.prepare('SELECT * FROM products WHERE shop=? ORDER BY sku').all(shop),
        total: db.prepare('SELECT coalesce(sum(cents),0) AS revenue FROM sales WHERE shop=?').get(shop)?.revenue
      }
    },
    sell(shop: string, sku: string, qty: number) {
      if (!Number.isSafeInteger(qty) || qty < 1) throw Error('Quantidade inválida')
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = db.prepare('UPDATE products SET stock=stock-? WHERE shop=? AND sku=? AND stock>=? RETURNING price')
          .get(qty, shop, sku, qty)
        if (!result) throw Error('Produto indisponível ou estoque insuficiente')
        db.prepare('INSERT INTO sales(shop,sku,qty,cents) VALUES(?,?,?,?)')
          .run(shop, sku, qty, Number(result.price) * qty)
        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    }
  }
}
