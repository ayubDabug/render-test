require('dotenv').config()
let express = require("express");
let app = express();
let PORT = process.env.PORT || 3001;
let morgan = require('morgan');
const cors = require('cors')

let peopleDb = require('./models/People')

app.use(cors())
app.use(express.json());


// Register the custom token BEFORE attaching morgan (order doesn't strictly matter,
// but it's the conventional place, and it makes the intent clear).
morgan.token('body', (req) =>
  req.method === 'POST' ? JSON.stringify(req.body) : ''
);

// tiny format = ':method :url :status :res[content-length] - :response-time ms'
// We append :body so POST payloads show up.
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'));




// let generateId = (max, min) => {
//   return Math.floor(Math.random() * (max - min + 1)) + min
// }



app.get("/api/persons", (req, res, next) => {
    peopleDb.find({}).then(result => {
      res.json(result)
    })
    .catch(error => next(error))
})

app.get("/info", (req, res, next) => {
    peopleDb.countDocuments({}).then(totalPeople => {
          let requestTime = new Date().toISOString();
          res.send(`Phonebook has info for ${totalPeople} people \n ${requestTime}`);
    })
    .catch(error => next(error))
})


app.get("/api/persons/:id", (req, res, next) => {
    peopleDb.findById(req.params.id).then(result => {
      if(result) {
        res.json(result)
      } else {
        res.status(404).end() // valid id format no document to match 
      }
    })
    .catch(error => next(error)) 
})

app.delete("/api/persons/:id", (req, res, next) => {
    peopleDb.findByIdAndDelete(req.params.id).then(() => {
      res.status(204).end()
    })
    .catch(error => next(error))
  
})

app.put("/api/persons/:id", (req, res, next) => {
  const {name, phoneNumber} = req.body
  
  peopleDb.findById(req.params.id)
  .then(result => {
    if(!result) {
      res.status(404).end()
    }

    result.name = name
    result.phoneNumber = phoneNumber

    result.save().then(r => {
      res.json(r)
    })
  })
  .catch(error => next(error))
})

app.post("/api/persons", (req, res) => {
    body = req.body

    if(!body) {
      return res.status(404).json({error: "missing content body"})
    }

    
    
    let newPerson = new peopleDb({
      name: body.name,
      phoneNumber: body.number,
    })

    newPerson.save().then(result => {
      res.json(result)
    })  
})


morgan.token('type', function (req, res) { return req.body})


let errorHandler = (error, req, res, next) => { 
  console.error(error.message); // error is an object with lots of properties like message, name

  if(error.name === "CastError"){
    return res.status(400).send({ error: 'malformatted id' });
  }

  next(error)
}



app.use(errorHandler)

app.listen(PORT, () => {
    console.log(`listening on port: ${PORT}`)
})




