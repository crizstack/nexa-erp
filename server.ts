import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { createStore } from './store.ts'

const store = createStore('nexa.db')
const page = readFileSync('public/index.html')
const js = readFileSync('public/app.js')

createServer(async (req, res) => {
  if (req.url === '/' || req.url === '/app.js') {
    res.setHeader('Content-Type', req.url === '/' ? 'text/html; charset=utf-8' : 'text/javascript')
    return res.end(req.url === '/' ? page : js)
  }
  res.setHeader('Content-Type','application/json')
  const shop = req.url?.match(/^\/api\/(centro|laranjal)$/)?.[1]
  if (!shop) return res.writeHead(404).end('{}')
  try {
    if (req.method === 'POST' && req.headers['content-type'] === 'application/json') {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 1024) return res.writeHead(413).end('{}')
      }
      const {sku, qty, action = 'sell'} = JSON.parse(body)
      if (typeof sku !== 'string') throw Error('Produto inválido')
      if (action === 'restock') store.restock(shop, sku, qty)
      else if (action === 'sell') store.sell(shop, sku, qty)
      else throw Error('Operação inválida')
    } else if (req.method !== 'GET') return res.writeHead(405).end('{}')
    res.end(JSON.stringify(store.report(shop)))
  } catch (err) {
    res.writeHead(400).end(JSON.stringify({error: err instanceof Error ? err.message : 'Venda recusada'}))
  }
}).listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000'))
