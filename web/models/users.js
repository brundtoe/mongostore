const mongoCon = require('../dbs')
const { getNextId } = require('../lib/getNextId')
const usersCollection = 'users'
const findesUser = require('../lib/userExists')
const msg = require('../lib/messages')
const {dateTimeFormatDaDk} = require('../lib/dateTimeDaDk')

function formatUser(item) {
  const user = {...item}
  user.created_at = item.created_at.toTemporalInstant().toLocaleString('da-DK',dateTimeFormatDaDk)
  user.updated_at = item.updated_at ? item.updated_at.toTemporalInstant().toLocaleString('da-DK',dateTimeFormatDaDk) : ''

  return user
}

module.exports = {
  async findAll () {

    try {
      let db = await mongoCon.getConnection()
      const query = {}
      const fields = {
        id: 1,
        name: 1,
        city: 1,
        state: 1,
        country: 1,
        mail: 1,
        _id: 1,
        created_at: 1,
        updated_at: 1
      }
      const options = {
        sort: { id: -1 }
      }
      const col = db.collection(usersCollection)
      const cursor = await col.find(query, options).project(fields).toArray()

      const users = []

      for (const user of cursor) {
        user.hasOrders = await findesUser.userHasOrders(user.id)
        const formatedUser = formatUser(user)
        users.push(formatedUser)
      }
      return cursor ? { data: users } : msg.collection_not_found('Authors')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async findById (user_id) {

    try {
      let db = await mongoCon.getConnection()
      const user = await db.collection(usersCollection).findOne({ id: user_id })

      if (user) {
        user.hasOrders = await findesUser.userHasOrders(user_id)
        const formatedUser = formatUser(user)
        return { data: formatedUser }
      }
      return  msg.record_not_found(user_id, 'Customer')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async deleteById (user_id) {
    try {
      const orders = await findesUser.userHasOrders(user_id)
      if (orders) return msg.user_has_orders(user_id)

      const db = await mongoCon.getConnection()
      const result = await db.collection(usersCollection).findOneAndDelete({ id: user_id })
      return result ? msg.record_deleted(user_id, 'Customer') : msg.record_not_found(user_id, 'Customer')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },
  async updateById (user) {
    user.updated_at = new Date(Temporal.Now.instant().epochMilliseconds)

    try {
      const userOld = await findesUser.userExists(user.id)
      if (!userOld) return msg.record_not_found(user.id, 'Customer')

      user.created_at = userOld.created_at
      user.updated_at = new Date(Temporal.Now.instant().epochMilliseconds)
      const db = await mongoCon.getConnection()
      const result = await db.collection(usersCollection).findOneAndReplace({ id: user.id }, user
        , { returnDocument: 'after' })
      return result ? msg.record_updated(user.id, 'customer') : msg.record_not_found(user.id, 'Customer')
    } catch (err) {
      return msg.action_failed(err.message)
    }
  },

  async save (user) {
    user.created_at = new Date(process.env.CREATED_AT)
    try {
      const user_id = await getNextId('user_id')
      const db = await mongoCon.getConnection()
      user.id = user_id.next_value
      const result = await db.collection(usersCollection).insertOne(user)
      return (result.acknowledged) ? msg.record_created(user.id, 'customer') : msg.action_failed('Customer save')

    } catch (err) {
      return msg.action_failed(err.message)
    }
  }
}
