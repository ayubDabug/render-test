const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');

if (process.argv.length < 3) {
  console.log('give password as argument');
  process.exit(1);
}

const password = process.argv[2];
const name = process.argv[3];
const number = process.argv[4];

const connectionString = `mongodb+srv://ayubabdelgawad_db_user:${password}@cluster0.rlncql4.mongodb.net/`;

mongoose.set('strictQuery', false);

const PeopleSchema = new mongoose.Schema({
  person: String,
  phoneNumber: String,
});

const People = mongoose.model('People', PeopleSchema);

mongoose.connect(connectionString, { family: 4 }).then(() => {
  if (process.argv.length === 3) {
    // Only password given → list everyone
    return People.find({}).then(result => {
      result.forEach(p => console.log(p));
      mongoose.connection.close();
    });
  }

  // Name + number given → save
  const person = new People({ person: name, phoneNumber: number });
  return person.save().then(() => {
    console.log(`added ${name} number ${number} to phonebook`);
    mongoose.connection.close();
  });
});