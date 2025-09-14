import { Hono } from 'hono'
import { logger as honoLogger } from 'hono/logger'           
import { cors } from 'hono/cors'
import logger from './utils/logger'
import { errorHandler, notFoundHandler } from './middlewares/error-handlers'
import { router } from './router'


export const app = new Hono()

app.use('*', honoLogger((msg) => logger.info(msg)))
app.use('*', cors({ origin: '*' ,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))

app.get('/', (c) => {
  return c.json({ message: '🦄🌈✨👋🌎🌍🌏✨🌈🦄' })
})

app.route('/api', router)                                      

app.notFound(notFoundHandler);
app.onError(errorHandler);
