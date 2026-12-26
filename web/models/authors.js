const mongoCon = require('../dbs')
const { getNextId } = require('../lib/getNextId')
const findes = require('../lib/authorExists')
const msg = require('../lib/messages')
const authorsCollection = 'authors'
const booksCollection = 'books'
const { dateTimeFormatDaDk } = require('../lib/dateTimeDaDk')
const { formatBookWritten } = require('../lib/formatBook')


function formatAuthor (item) {
  const author = { ...item }
  author.created_at = item.created_at.toTemporalInstant().toLocaleString('da-DK', dateTimeFormatDaDk)
  author.updated_at = item.updated_at ? item.updated_at.toTemporalInstant().toLocaleString('da-DK', dateTimeFormatDaDk) : ''
  return author
}

module.exports = {
  async findAll () {

    try {
      let db = await mongoCon.getConnection()
      const query = {}

      const join = {
        from: 'books',
        localField: 'id',
        foreignField: 'author_id',
        as: 'bookswritten'
      }

      const fields = {
        _id: 1,
        id: 1,
        firstname: 1,
        lastname: 1,
        mail: 1,
        created_at: 1,
        updated_at: 1,
        'bookswritten.title': 1,
      }

      const col = db.collection(authorsCollection)
      const cursor = await col.aggregate([
        { '$match': query },
        { '$lookup': join },
        { '$project': fields }
      ]).toArray()

      const authors = []

      for (const author of cursor) {
        author.hasBooks = author.bookswritten.length > 0
        delete author.bookswritten
        const formatedAuthor = { ...formatAuthor(author) }
        authors.push(formatedAuthor)
      }
      return cursor ? { 'data': authors } : msg.collection_not_found('Authors')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async findById (author_id) {
    try {
      let db = await mongoCon.getConnection()
      const author = await db.collection(authorsCollection).findOne({ id: author_id })
      if (author) {
        const hasBooksWritten = await findes.hasBooksWritten(author_id)
        author.hasBooks = hasBooksWritten
        delete author.bookswritten
        const formatedAuthor = formatAuthor(author)
        return { data: formatedAuthor }
      } else {
        return msg.record_not_found(author_id, 'Author')
      }
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async booksWritten(author_id) {

    if (! await findes.authorExists(author_id)) return msg.record_not_found(author_id, 'Author')
    const actual = await this.findById(author_id)
    const author = actual.data
    try {
      let db = await mongoCon.getConnection()
      const cursor = db.collection(booksCollection).find({ author_id: author_id })
      const booksWritten = []
      for await (const book of cursor) {
        booksWritten.push(formatBookWritten(book))
      }
      author.bookswritten = booksWritten
      return {data: author}
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async deleteById (author_id) {
    try {
      const booksWritten = await findes.hasBooksWritten(author_id)
      if (booksWritten) return msg.author_has_books(author_id)

      let db = await mongoCon.getConnection()
      const result = await db.collection(authorsCollection).findOneAndDelete({ id: author_id })
      return result ? msg.record_deleted(author_id, 'Author') : msg.record_not_found(author_id, 'Author')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
  async updateById (item) {
    const author = { ...item }

    try {
      let db = await mongoCon.getConnection()
      const authorOld = await findes.authorExists(author.id)
      if (!authorOld) return msg.record_not_found(author.id, 'Author')

      author.created_at = authorOld.created_at
      author.updated_at = new Date(Temporal.Now.instant().epochMilliseconds)

      const result = await db.collection(authorsCollection).findOneAndReplace({ id: author.id }, author, { returnDocument: 'after' })
      return result ? msg.record_updated(author.id, 'author') : msg.record_not_found(author.id, 'Author')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async save (author) {
    author.created_at = new Date(process.env.CREATED_AT)
    try {
      const author_id = await getNextId('author_id')
      let db = await mongoCon.getConnection()
      author.id = author_id.next_value
      const result = await db.collection(authorsCollection).insertOne(author)
      return (result.acknowledged) ? msg.record_created(author.id, 'author') : msg.action_failed('Author save')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
}
