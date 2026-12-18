import React, {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'

type Product = {sku:string,name:string,stock:number,price:number}
const money = (cents:number) => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})

function App(){
  const [shop,setShop] = useState('centro')
  const [data,setData] = useState<{total:number, products:Product[]}>()
  const [busy,setBusy] = useState(true)
  const [message,setMessage] = useState('')
  async function load(sku?:string){
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/'+shop,sku ? {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sku,qty:1})
      } : {})
      const result = await res.json()
      if(!res.ok) throw Error(result.error)
      setData(result)
      if(sku) setMessage('Venda registrada. Estoque atualizado.')
    } catch(err) { setMessage(err instanceof Error ? err.message : 'Falha de conexão') }
    finally {setBusy(false)}
  }
  useEffect(()=>{load()},[shop])
  return <>
    <header><strong>Nexa <span>ERP</span></strong>
      <select aria-label="Loja" disabled={busy} value={shop} onChange={e=>{setData(undefined);setShop(e.target.value)}}>
        <option value="centro">Loja Centro</option><option value="laranjal">Loja Laranjal</option>
      </select>
    </header>
    <main><small>OPERAÇÃO · AMBIENTE DE DEMONSTRAÇÃO</small><h1>Vendas e estoque</h1>
      {data && <>
        <section><article>Vendas acumuladas<b>{money(data.total)}</b></article>
        <article>Itens em estoque<b>{data.products.reduce((n,p)=>n+p.stock,0)}</b></article></section>
        <h2>Produtos</h2>
        {data.products.map(p=><div className="row" key={p.sku}>
          <strong>{p.name}</strong><div><small>Preço</small>{money(p.price)}</div>
          <div><small>Disponível</small>{p.stock} un.</div>
          <button disabled={busy||!p.stock} onClick={()=>load(p.sku)}>{p.stock?'Vender 1 un.':'Esgotado'}</button>
        </div>)}
      </>}
      <p role="status">{busy?'Atualizando…':message}</p>
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
