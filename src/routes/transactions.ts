import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { database } from '../database'
import { randomUUID } from 'node:crypto'
import { CkeckSessionIdExists } from '../middlewares/check-session-id-exist'


export function transactionsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (req, raply) => {
    console.log(`[${req.method}]`)
  })
  app.get('/', {
    preHandler: [CkeckSessionIdExists],
  }, async (req, reply) => {

    const { sessionId } = req.cookies

    const transactions = await database('transactions').where("session_id", sessionId).select()

    return { transactions }
  })

  app.get('/:id', {
    preHandler: [CkeckSessionIdExists],
  }, async (req) => {
    const { sessionId } = req.cookies

    const getTransactionParamsSchema = z.object({
      id: z.string().uuid()
    })
    const { id } = getTransactionParamsSchema.parse(req.params)

    const transaction = await database('transactions').where({
      session_id: sessionId,
      id,
    }).first()

    return {
      transaction
    }
  })

  app.get('/summary', {
    preHandler: [CkeckSessionIdExists],
  }, async (req) => {

    const { sessionId } = req.cookies

    const summary = await database('transactions').where('session_id', sessionId).sum('amount', { as: 'amount' }).first()

    return { summary }
  })



  app.post('/', async (req, reply) => {
    const createTransactionBodySchema = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit'])
    })

    const { amount, title, type } = createTransactionBodySchema.parse(req.body)


    let sessionId = req.cookies.sessionId

    if (!sessionId) {
      sessionId = randomUUID()

      reply.setCookie('sessionId', sessionId, {
        path: '/',
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      })
    }
    await database('transactions').insert({
      id: randomUUID(),
      title,
      amount: type === 'credit' ? amount : amount * -1,
      type,
      session_id: sessionId
    })
    return reply.status(201).send()
  })

}