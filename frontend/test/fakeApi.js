import * as mockDb from './mockDb'

const TOKEN = 'test-token'

function response(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  }
}

function errorResponse(err) {
  return response(400, { message: err.message || 'Ошибка запроса' })
}

export function createFakeFetch() {
  return async function fakeFetch(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase()
    const path = new URL(url, 'http://localhost').pathname.replace(/^\/api/, '')
    const body = options.body ? JSON.parse(options.body) : {}
    const authorization = options.headers ? options.headers.Authorization : null

    try {
      if (method === 'POST' && path === '/auth/login') {
        const session = mockDb.login(body.identifier, body.password)
        return response(200, { token: TOKEN, ...session })
      }

      if (method === 'POST' && path === '/auth/register') {
        const session = mockDb.register(body)
        return response(201, { token: TOKEN, ...session })
      }

      if (authorization !== `Bearer ${TOKEN}`) {
        return response(401, { message: 'Сессия не найдена' })
      }

      if (method === 'GET' && path === '/auth/session') {
        const session = mockDb.getSession()
        if (!session) {
          return response(401, { message: 'Сессия не найдена' })
        }
        return response(200, session)
      }

      const session = mockDb.getSession()
      if (!session) {
        return response(401, { message: 'Сессия не найдена' })
      }
      const groupId = session.group.group_id
      const userId = session.user.user_id

      if (method === 'GET' && path === '/groups/budget') {
        return response(200, mockDb.getBudgetData(groupId))
      }

      if (method === 'POST' && path === '/groups/members') {
        return response(201, mockDb.addMember(groupId, body))
      }

      let match = path.match(/^\/groups\/members\/(\d+)$/)
      if (method === 'DELETE' && match) {
        mockDb.removeMember(groupId, Number(match[1]))
        return response(200, { message: 'Участник удалён' })
      }

      if (method === 'POST' && path === '/transactions') {
        mockDb.addTransaction(groupId, userId, body)
        return response(201, { message: 'Операция добавлена' })
      }

      match = path.match(/^\/transactions\/(\d+)$/)
      if (method === 'PUT' && match) {
        mockDb.updateTransaction(Number(match[1]), body)
        return response(200, { message: 'Операция обновлена' })
      }

      if (method === 'DELETE' && match) {
        mockDb.deleteTransaction(Number(match[1]))
        return response(200, { message: 'Операция удалена' })
      }

      if (method === 'POST' && path === '/accounts') {
        mockDb.addAccount(groupId, body)
        return response(201, { message: 'Счёт добавлен' })
      }

      match = path.match(/^\/accounts\/(\d+)$/)
      if (method === 'PUT' && match) {
        mockDb.updateAccount(Number(match[1]), body)
        return response(200, { message: 'Счёт обновлён' })
      }

      match = path.match(/^\/accounts\/(\d+)\/archive$/)
      if (method === 'PATCH' && match) {
        mockDb.setAccountArchived(Number(match[1]), body.is_archived)
        return response(200, { message: 'Счёт обновлён' })
      }

      if (method === 'POST' && path === '/goals') {
        mockDb.addGoal(groupId, userId, body)
        return response(201, { message: 'Цель добавлена' })
      }

      match = path.match(/^\/goals\/(\d+)\/contribute$/)
      if (method === 'POST' && match) {
        mockDb.contributeToGoal(Number(match[1]), Number(body.account_id), body.amount)
        return response(201, { message: 'Цель пополнена' })
      }

      match = path.match(/^\/goals\/(\d+)$/)
      if (method === 'DELETE' && match) {
        mockDb.deleteGoal(Number(match[1]))
        return response(200, { message: 'Цель удалена' })
      }

      return response(404, { message: 'Маршрут не найден' })
    } catch (err) {
      return errorResponse(err)
    }
  }
}
