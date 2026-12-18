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
