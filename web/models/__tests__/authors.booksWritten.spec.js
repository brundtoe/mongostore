const mongoCon = require('../../dbs')
const findes = require('../../lib/authorExists')
const msg = require('../../lib/messages')
const authors = require('../authors')

describe('booksWritten', () => {
  const author_id = 3
  const author = { id: author_id, firstname: 'Author' }
  let find

  beforeEach(() => {
    jest.spyOn(findes, 'authorExists').mockResolvedValue(true)
    jest.spyOn(authors, 'findById').mockResolvedValue({ data: { ...author } })
    find = jest.fn()
    jest.spyOn(mongoCon, 'getConnection').mockResolvedValue({
      collection: jest.fn().mockReturnValue({ find })
    })
  })

  afterEach(() => jest.restoreAllMocks())

  it.each([
    [[{ title: 'First' }, { title: 'Second' }]],
    [[]]
  ])('returns the author with books from an asynchronous cursor', async books => {
    find.mockReturnValue((async function * () { yield * books })())

    expect(await authors.booksWritten(author_id)).toEqual({ data: { ...author, bookswritten: books } })
    expect(find).toHaveBeenCalledWith({ author_id })
  })

  it('returns an error when cursor iteration fails', async () => {
    find.mockReturnValue((async function * () { throw new Error('cursor failed') })())

    expect(await authors.booksWritten(author_id)).toEqual(msg.action_failed('cursor failed'))
  })

  it('returns not found for a missing author without querying books', async () => {
    findes.authorExists.mockResolvedValue(false)

    expect(await authors.booksWritten(author_id)).toEqual(msg.record_not_found(author_id, 'Author'))
    expect(mongoCon.getConnection).not.toHaveBeenCalled()
  })
})