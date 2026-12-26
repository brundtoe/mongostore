const { dateTimeFormatDaDk } = require('./dateTimeDaDk')

function formatBook (item) {
  // uden denne spread copy fejler det efterfølgende
  const book = { ...item }
  book.published = item.published.toTemporalInstant().toZonedDateTimeISO('Europe/Copenhagen').toPlainDate().toString()
  book.created_at = item.created_at.toTemporalInstant().toLocaleString('da-DK', dateTimeFormatDaDk)
  book.updated_at = item.updatged ? item.updated_at.toTemporalInstant().toLocaleString('da-DK',dateTimeFormatDaDk) : ''
  return book
}

function formatBookWritten(item) {
  const book = formatBook(item)
  delete book.author_id
  return book
}

module.exports = { formatBook, formatBookWritten }
