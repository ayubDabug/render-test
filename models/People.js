const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config()
const mongoose = require('mongoose')

mongoose.set('strictQuery', false)

const url = process.env.MONGODB_URI

console.log('connecting to', url)

mongoose.connect(url, {family: 4})
.then(result => {
console.log("successfully connected to mongodb server")
})
.catch( error => {
    console.log(`ERROR: ${error} connecting to mongodb server!`)
})

const peopleSchema = new mongoose.Schema({
    name: {
      type: String,
      required: true,
      minLength: 3
    },
    phoneNumber: {
  type: String,
  required: [true, 'phone number is required'],
  validate: {
    validator: function (v) {
      return /^\d{2,3}-\d+$/.test(v);
    },
    message: props => `${props.value} is not a valid phone number!`,
  },
},
})


peopleSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('People', peopleSchema) 