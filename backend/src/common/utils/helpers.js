export function serialize(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) => {
      if (typeof value === 'bigint') {
        return Number(value) //конвертация bigint в number тип
      }
        // обработка вещественных prisma-чисел для корректной обработки 
      if (value !== null && typeof value === 'object' && typeof value.toNumber === 'function') {
        return value.toNumber()
      }
      return value
    })
  )
}

export function formatDateISO(dateObj) {
  if (!dateObj) return null
  const d = new Date(dateObj)
  return d.toISOString().slice(0, 10)
}