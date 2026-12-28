import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {prisma} from '../../common/utils/prisma.js'
import { serialize } from '../../common/utils/helpers.js'

// функция для создания JWT-токена на 7 дней
function createToken(userId, groupId) {
  return jwt.sign(
    { user_id: Number(userId), group_id: Number(groupId) },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export async function register(req, res) {
  try {
    const { user_name, login, email, group_name, password } = req.body

    if (!user_name || !login || !email || !password) {
      return res.status(400).json({ message: 'Заполните все обязательные поля' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Пароль должен быть минимум 6 символов' })
    }

    const cleanLogin = login.trim().toLowerCase()
    const cleanEmail = email.trim().toLowerCase()

    const oldUser = await prisma.user_system.findFirst({
      where: { OR: [{ login: cleanLogin }, { email: cleanEmail }] }
    })
    if (oldUser) {
      return res.status(400).json({ message: 'Такой логин или email уже занят' })
    }
    // первая доступная роль из справочника
    const rolePerm = await prisma.role_permission.findFirst()

    const hashedPassword = await bcrypt.hash(password, 10)
    const familyName = group_name?.trim() || `Семья ${user_name.trim()}`

    // создание пользователя, семьи, участника и первый счёт
    const user = await prisma.user_system.create({
      data: {
        user_name: user_name.trim(),
        login: cleanLogin,
        email: cleanEmail,
        user_password: hashedPassword
      }
    })

    const group = await prisma.group_system.create({
      data: {
        group_name: familyName,
        currency_id: 'RUB'
      }
    })

    const member = await prisma.group_member.create({
      data: {
        group_id: group.group_id,
        user_id: user.user_id,
        role_permission_id: rolePerm.role_permission_id,
        is_owner: true
      }
    })

    await prisma.account.create({
      data: {
        account_name: 'Основная карта',
        initial_balance: 0,
        group_id: group.group_id,
        currency_id: 'RUB'
      }
    })

    // удаление пароля перед отправкой
    delete user.user_password
    const token = createToken(user.user_id, group.group_id)

    res.status(201).json(serialize({ token, user, member, group }))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка сервера при регистрации' })
  }
}

export async function login(req, res) {
  try {
    const { identifier, password } = req.body
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Введите логин и пароль' })
    }

    const value = identifier.trim().toLowerCase()

    // поиск по логину или почте
    const user = await prisma.user_system.findFirst({
      where: {
        is_active: true,
        OR: [{ login: value }, { email: value }]
      }
    })

    if (!user) {
      return res.status(401).json({ message: 'Неверный логин или пароль' })
    }

    let isPasswordOk = false
    if (user.user_password.startsWith('$2')) {
      isPasswordOk = await bcrypt.compare(password, user.user_password)
    } else {
      isPasswordOk = password === user.user_password
    }

    if (!isPasswordOk) {
      return res.status(401).json({ message: 'Неверный логин или пароль' })
    }

    // поиск семьи пользователя
    const member = await prisma.group_member.findFirst({
      where: { user_id: user.user_id },
      include: { group_system: true }
    })

    if (!member) {
      return res.status(403).json({ message: 'У аккаунта нет семьи' })
    }

    delete user.user_password
    const token = createToken(user.user_id, member.group_id)

    res.json(
      serialize({
        token,
        user,
        member,
        group: member.group_system
      })
    )
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка сервера при входе' })
  }
}

//проверка сессии после обновления страницы
export async function getSession(req, res) {
  try {
    const userId = BigInt(req.user.user_id)
    const groupId = BigInt(req.user.group_id)

    const user = await prisma.user_system.findUnique({ where: { user_id: userId } })
    const member = await prisma.group_member.findFirst({
      where: { user_id: userId, group_id: groupId },
      include: { group_system: true }
    })

    if (!user || !member) {
      return res.status(401).json({ message: 'Сессия не найдена' })
    }

    delete user.user_password

    res.json(
      serialize({
        user,
        member,
        group: member.group_system
      })
    )
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка проверки сессии' })
  }
}