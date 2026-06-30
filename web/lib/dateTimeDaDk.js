const dateTimeFormatDaDk = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
}

const dateFormatDaDk = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
}

function formatPlainDateTime (dateTime) {
  if (dateTime) {
    return Temporal.PlainDateTime.from(dateTime)
      .toLocaleString('da-DK', dateTimeFormatDaDk)
  } else {
    return ''
  }
}
function formatInstantDateTime (dateTime) {
  if (dateTime) {
    return Temporal.Instant.from(dateTime)
      .toLocaleString('da-DK', dateTimeFormatDaDk)
  } else {
    return ''
  }
}

function formatInstantDate (dateTime) {
  if (dateTime) {
    return Temporal.Instant.from(dateTime)
      .toZonedDateTimeISO('Europe/Copenhagen')
      .toPlainDate()
      .toString()
  } else {
    return ''
  }
}

module.exports = {dateTimeFormatDaDk , dateFormatDaDk,  formatPlainDateTime, formatInstantDateTime, formatInstantDate }
