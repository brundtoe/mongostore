const dateTimeDaDk = require('../dateTimeDaDk');

describe('Temporal.PlainDateTime formating', () => {
  it('formats date and time in Danish format', () => {
    const dateTime = '2025-07-29T16:00:00'
    const valdemar = Temporal.PlainDateTime.from(dateTime).toLocaleString('da-DK', dateTimeDaDk.dateTimeFormatDaDk)
    expect(valdemar).toBe('29.07.2025, 16.00.00')
    expect(valdemar).toMatch(/29.07.2025, 16.00.00/)
  })

  it('dateTimeDaDk valid string', () => {
    const dateTime = '2025-07-29T16:00:00'
    const valdemar = dateTimeDaDk.formatPlainDateTime(dateTime)
    expect(valdemar).toBe('29.07.2025, 16.00.00')
    expect(valdemar).toMatch(/29.07.2025, 16.00.00/)
  })

  it('dateTimeDaDk returns empty string', () => {
    expect(dateTimeDaDk.formatPlainDateTime(null)).toBe('')
  })

  it('formatInstant valid datetime', () => {
    const dateTime = '2025-07-29T14:00:00.000Z'
    const valdemar = dateTimeDaDk.formatInstantDateTime(dateTime)
    expect(valdemar).toBe('29.07.2025, 16.00.00')
    expect(valdemar).toMatch(/29.07.2025, 16.00.00/)
  })

  it('format instant date', () => {
    const dateTime = '2025-07-29T14:00:00.000Z'
    const valdemar = dateTimeDaDk.formatInstantDate(dateTime)
    expect(valdemar).toBe('2025-07-29')
    expect(valdemar).toMatch(/2025.07.29/)
  })
})
