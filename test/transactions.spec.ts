import { test, expect, beforeAll, afterAll, describe, beforeEach } from 'vitest'
import { execSync } from 'node:child_process'
import request from 'supertest'
import { app } from '../src/app'

describe('Transactions Routes', () => {

  beforeAll(async () => {
    await app.ready()
  })
  afterAll(async () => {
    await app.close()
  })

  beforeEach(async () => {
    execSync('npm run knex migrate:rollback --all')
    execSync('npm run knex migrate:latest')
  })

  test('User can create a new transaction', async () => {
    await request(app.server).post('/transactions').send({
      title: 'New Transaction',
      amount: 5000,
      type: 'credit'
    }).expect(201)

  })
  test('User can list all transactions', async () => {
    const createTransactionResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'New Transaction',
        amount: 5000,
        type: 'credit',
      })
    const cookies = createTransactionResponse.get('Set-Cookie')

    const listTransactionsResponse = await request(app.server).get('/transactions').set('Cookie', cookies!).expect(200)

    expect(listTransactionsResponse.body.transactions).toEqual([
      expect.objectContaining({
        title: 'New Transaction',
        amount: 5000,
      })
    ])
  })
  test('should be able to get a specific transaction', async () => {
    const createTransactionResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'New Transaction',
        amount: 5000,
        type: 'credit',
      })
    const cookies = createTransactionResponse.get('Set-Cookie')

    const listTransactionsResponse = await request(app.server).get('/transactions').set('Cookie', cookies!).expect(200)

    const transactionId = listTransactionsResponse.body.transactions[0].id
    const getTransactionsResponse = await request(app.server).get(`/transactions/${transactionId}`).set('Cookie', cookies!).expect(200)
    expect(getTransactionsResponse.body.transaction).toEqual(expect.objectContaining({
      title: 'New Transaction',
      amount: 5000,
    }))
  })

  test('Should be able to ger the summary', async () => {
    const createTransactionResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'New Transaction',
        amount: 5000,
        type: 'credit',
      })
    const cookies = createTransactionResponse.get('Set-Cookie')

    await request(app.server)
      .post('/transactions')
      .set('Cookie', cookies!)
      .send({
        title: 'New Transaction',
        amount: 2000,
        type: 'debit',
      })
    await request(app.server)
      .post('/transactions')
      .set('Cookie', cookies!)
      .send({
        title: 'New Transaction',
        amount: 1000,
        type: 'credit',
      })


    const summaryResponse = await request(app.server).get('/transactions/summary').set('Cookie', cookies!).expect(200)

    expect(summaryResponse.body.summary).toEqual({
      amount: 4000,
    })
  })
})