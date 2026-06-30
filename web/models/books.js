const mongoCon = require('../dbs')
const { getNextId } = require('../lib/getNextId')
const findesAuthor = require('../lib/authorExists')
const findesBook = require('../lib/bookExists')
const msg = require('../lib/messages')
const booksCollection = 'books'
const { dateTimeFormatDaDk } = require('../lib/dateTimeDaDk')

function formatBook (item) {
  // uden denne spread copy fejler det efterfølgende
  const book = { ...item }
  book.published = item.published.toTemporalInstant().toZonedDateTimeISO('Europe/Copenhagen').toPlainDate().toString()
  book.created_at = item.created_at.toTemporalInstant().toLocaleString('da-DK', dateTimeFormatDaDk)
  book.updated_at = item.updatged ? item.updated_at.toTemporalInstant().toLocaleString('da-DK',dateTimeFormatDaDk) : ''
  return book
}

module.exports = {
  async findAll () {
    try {
      let db = await mongoCon.getConnection()
      const query = {}
      const fields = {
        _id: 1,
        id: 1,
        title: 1,
        published: 1,
        bookprice: 1,
        isbn: 1,
        onhand: 1,
        author_id: 1,
        firstname: '$author.firstname',
        lastname: '$author.lastname',
        created_at: 1,
        updated_at: 1
      }

      const join = {
        from: 'authors',
        localField: 'author_id',
        foreignField: 'id',
        as: 'author'
      }

      let col = db.collection(booksCollection)
      let cursor = await col.aggregate([
        { '$match': query },
        { '$lookup': join },
        { '$unwind': '$author' },
        { '$project': fields }
      ]).toArray()

      const books = []
      for (const book of cursor) {
        book.hasOrderlines = await findesBook.hasOrderlines(book
          .id)
        const formatedBook = { ...formatBook(book) }
        books.push(formatedBook)
      }
      return books ? { 'data': books } : msg.collection_not_found('Books')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async findById (book_id) {
    try {
      let db = await mongoCon.getConnection()
      const query = { id: book_id }
      const fields = {
        _id: 1,
        id: 1,
        author_id: 1,
        firstname: '$author.firstname',
        lastname: '$author.lastname',
        title: 1,
        published: 1,
        bookprice: 1,
        onhand: 1,
        isbn: 1,
        created_at: 1,
        updated_at: 1
      }

      const join = {
        from: 'authors',
        localField: 'author_id',
        foreignField: 'id',
        as: 'author'
      }

      let col = db.collection(booksCollection)
      let book = await col.aggregate([
        { '$match': query },
        { '$lookup': join },
        { '$unwind': '$author' },
        { '$project': fields }
      ]).toArray()

      if (book) {
        book[0].hasOrderlines = await findesBook.hasOrderlines(book_id)
        const formattedBook = { ...formatBook(book[0]) }
        return { data: formattedBook }
      } else {
        return msg.record_not_found(book_id, 'Book')
      }
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
  async deleteById (book_id) {

    try {
      const orderline = await findesBook.hasOrderlines(book_id)
      if (orderline) return msg.book_has_orderlines(book_id)

      const db = await mongoCon.getConnection()
      const result = await db.collection(booksCollection).findOneAndDelete({ id: book_id })
      return result ? msg.record_deleted(book_id, 'Book') : msg.record_not_found(book_id, 'Book')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
  async updateById (item) {
    const book = { ...item }
    const book_id = parseInt(book.id)

    try {
      const bookOld = await findesBook.bookExists(book_id)
      if (!bookOld) return msg.record_not_found(book_id, 'Book')

      book.created_at = bookOld.created_at
      book.published = new Date(Temporal.PlainDate.from(item.published).toZonedDateTime('Europe/Copenhagen').epochMilliseconds)
      const milli = Temporal.Now.instant().epochMilliseconds
      book.updated_at = new Date(Temporal.Now.instant().epochMilliseconds)

      const author = await findesAuthor.authorExists(parseInt(book.author_id))
      if (!author) return msg.record_not_found(book.author_id, 'Author')

      const db = await mongoCon.getConnection()
      const result = await db.collection(booksCollection).findOneAndReplace({ id: book_id }, book, { returnDocument: 'after' })
      return result ? msg.record_updated(book.id, 'book') : msg.record_not_found(book.id, 'Book')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
  async save (item) {
    const book = { ...item }
    book.created_at = new Date(process.env.CREATED_AT)
    book.published = new Date(item.published)
    try {
      const author = await findesAuthor.authorExists(parseInt(book.author_id))
      if (!author) return msg.record_not_found(book.author_id, 'Author')

      const book_id = await getNextId('book_id')
      const db = await mongoCon.getConnection()
      book.id = book_id.next_value
      const result = await db.collection(booksCollection).insertOne(book)
      return (result.acknowledged) ? msg.record_created(book.id, 'book') : msg.action_failed('Book save')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  }
}
