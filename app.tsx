import React, {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'

type Product = {sku:string,name:string,stock:number,price:number}
type Movement = {id:number,name:string,units:number,cents:number,created:string}
const money = (cents:number) => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})

function App(){
  const [shop,setShop] = useState('centro')
  const [data,setData] = useState<{total:number, products:Product[],movements:Movement[]}>()
  const [busy,setBusy] = useState(true)
  const [message,setMessage] = useState('')
  const [quantities,setQuantities] = useState<Record<string,string>>({})
  async function load(sku?:string,action='sell'){
    const qty = sku ? Number(quantities[sku] ?? 1) : 1
    if (!Number.isInteger(qty) || qty < 1 || qty > 9999) {
      setMessage('Informe uma quantidade de 1 a 9999.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/'+shop,sku ? {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sku,qty,action})
      } : {})
      const result = await res.json()
      if(!res.ok) throw Error(result.error)
      setData(result)
      if(sku) {
        setQuantities({...quantities,[sku]:'1'})
        setMessage(action==='sell'?'Venda registrada. Estoque atualizado.':'Reposição registrada.')
      }
    } catch(err) { setMessage(err instanceof Error ? err.message : 'Falha de conexão') }
    finally {setBusy(false)}
  }
  useEffect(()=>{load()},[shop])
  return <>
    <header><strong>Nexa <span>ERP</span></strong>
      <select aria-label="Loja" disabled={busy} value={shop} onChange={e=>{setQuantities({});setData(undefined);setShop(e.target.value)}}>
        <option value="centro">Loja Centro</option><option value="laranjal">Loja Laranjal</option>
      </select>
    </header>
    <main><small>OPERAÇÃO · AMBIENTE DE DEMONSTRAÇÃO</small><h1>Vendas e estoque</h1>
      <p role="status">{busy?'Atualizando…':message}</p>
      {data && <>
        <section><article>Vendas acumuladas<b>{money(data.total)}</b></article>
        <article>Itens em estoque<b>{data.products.reduce((n,p)=>n+p.stock,0)}</b></article></section>
        <h2>Produtos</h2>
        {data.products.map(p=><div className="row" key={p.sku}>
          <strong>{p.name}</strong><div><small>Preço</small>{money(p.price)}</div>
          <div><small>Disponível</small>{p.stock} un.</div>
          <div className="actions">
            <input aria-label={'Quantidade de '+p.name} type="number" min="1" max="9999"
              disabled={busy} value={quantities[p.sku]??'1'}
              onChange={e=>setQuantities({...quantities,[p.sku]:e.target.value})}/>
            <button disabled={busy||!p.stock} onClick={()=>load(p.sku)}>Vender</button>
            <button className="secondary" disabled={busy} onClick={()=>load(p.sku,'restock')}>Repor</button>
          </div>
        </div>)}
        <h2>Últimas movimentações</h2>
        {!data.movements.length && <p>Nenhuma movimentação nesta loja.</p>}
        {data.movements.map(m=><div key={m.id} className="movement">
          <div><strong>{m.name}</strong><small>{new Date(m.created.replace(' ','T')+'Z').toLocaleString('pt-BR')}</small></div>
          <span>{m.units>0?'Reposição +':'Venda '}{m.units} un.</span>
          <strong>{m.units>0?'—':money(m.cents)}</strong>
        </div>)}
      </>}
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
