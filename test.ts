import test from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.ts'

test('Venda e isolamento de lojas', () => {
  const db = createStore()
  db.sell('centro','01',2)
  assert.equal(db.report('centro').total,7580)
  assert.equal(db.report('centro').products[0].stock,10)
  assert.equal(db.report('laranjal').total,0)
  assert.equal(db.report('laranjal').products[0].stock,12)
})
test('Recusa sem alterar caixa e estoque', () => {
  const db = createStore()
  const before = db.report('centro')
  for (const qty of [0,-1,13,1.5]) assert.throws(()=>db.sell('centro','01',qty))
  assert.deepEqual(db.report('centro'),before)
})

test('Reposição não gera receita e deixa histórico isolado',()=>{
  const db = createStore()
  db.sell('centro','01',12)
  db.restock('centro','01',5)
  const report = db.report('centro')
  assert.equal(report.total,45480)
  assert.equal(report.products[0].stock,5)
  assert.deepEqual(report.movements.map(m=>m.units),[5,-12])
  assert.equal(db.report('laranjal').movements.length,0)
  for (const n of [-1,0,0.1,10000]) assert.throws(()=>db.restock('centro','01',n))
  assert.throws(()=>db.restock('centro','99',1))
  assert.deepEqual(db.report('centro'),report)
})

test('Histórico limitado às dez últimas operações',()=>{
  const db = createStore()
  for(let i=1;i<=12;i++) db.restock('centro','03',i)
  const recent=db.report('centro').movements
  assert.equal(recent.length,10)
  assert.equal(recent[9].units,3)
})
