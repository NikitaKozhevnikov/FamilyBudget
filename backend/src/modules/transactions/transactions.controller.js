import { prisma } from '../../common/utils/prisma.js'
import { serialize } from '../../common/utils/helpers.js'

// общая проверка данных перед созданием или редактированием
async function validateTransaction(groupId, data, currentTx = null) {
  const typeId = Number(data.type_id)
  const amount = Number(data.amount)
  const categoryId = Number(data.category_id)
  const accountId = BigInt(data.account_id)
  const dateStr = String(data.transaction_date || '').trim()

  if (!typeId) {
    return { error: 'Выберите тип операции' }
  }
  if (Number.isNaN(amount) || amount <= 0) {
    return { error: 'Введите сумму больше нуля' }
  }

  const category = await prisma.category.findFirst({
    where: {
      category_id: categoryId,
      OR: [{ is_system: true }, { group_id: groupId }]
    }
  })
  if (!category) {
    return { error: 'Выберите категорию' }
  }

  const account = await prisma.account.findFirst({
    where: { account_id: accountId, group_id: groupId }
  })
  if (!account) {
    return { error: 'Выберите счёт' }
  }
  if (account.is_archived && (!currentTx || currentTx.account_id !== accountId)) {
    return { error: 'Счёт в архиве, выберите другой' }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { error: 'Укажите корректную дату' }
  }

  return {
    validData: {
      type_id: typeId,
      amount,
      category_id: categoryId,
      account_id: accountId,
      currency_id: account.currency_id,
      transaction_date: new Date(dateStr),
      transaction_comment: String(data.transaction_comment || '').trim().slice(0, 200) || null
    }
  }
}

// добавление операции
export async function createTransaction(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const userId = BigInt(req.user.user_id)

    const { error, validData } = await validateTransaction(groupId, req.body)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const transaction = await prisma.transaction_system.create({
      data: {
        ...validData,
        created_by: userId
      }
    })

    res.status(201).json(serialize(transaction))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при добавлении операции' })
  }
}

// редактирование операции
export async function updateTransaction(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const txId = BigInt(req.params.id)

    const existing = await prisma.transaction_system.findFirst({
      where: { transaction_id: txId, account: { group_id: groupId } }
    })
    if (!existing) {
      return res.status(404).json({ message: 'Операция не найдена' })
    }

    const { error, validData } = await validateTransaction(groupId, req.body, existing)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const updated = await prisma.transaction_system.update({
      where: { transaction_id: txId },
      data: validData
    })

    res.json(serialize(updated))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при обновлении операции' })
  }
}

// удаление операции
export async function deleteTransaction(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const txId = BigInt(req.params.id)

    const existing = await prisma.transaction_system.findFirst({
      where: { transaction_id: txId, account: { group_id: groupId } }
    })
    if (!existing) {
      return res.status(404).json({ message: 'Операция не найдена' })
    }

    await prisma.transaction_system.delete({
      where: { transaction_id: txId }
    })

    res.json({ message: 'Операция удалена' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при удалении операции' })
  }
}
