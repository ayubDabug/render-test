let express = require("express");
let app = express();
let PORT = process.env.PORT || 3001;
let morgan = require('morgan');
const cors = require('cors')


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




let generateId = (max, min) => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

phonebook = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
]


app.get("/api/persons", (req, res) => {
    res.json(phonebook);
})

app.get("/info", (req, res) => {
    let totalPeople = phonebook.length
    let requestTime = new Date().toISOString();
    const combinationString = `Phonebook has info for ${totalPeople} people \n ${requestTime}`
    res.send(combinationString)
})


app.get("/api/persons/:id", (req, res) => {
    id = req.params.id;
    foundPerson = phonebook.find(p => p.id === id);
    if(!foundPerson) {
        return res.status(400).json({ 
            error: 'person doesnt exist in phonebook'
         })
    }

    res.json(foundPerson)
    
})

app.delete("/api/persons/:id", (req, res) => {
  let id = req.params.id
  phonebook = phonebook.filter(p => p.id !== id)
  res.status(204).send(`Phonebook entry: ${id} has been deleted`)
})


app.post("/api/persons", (req, res) => {
    body = req.body

    if(!body) {
      return res.status(404).json({error: "missing content body"})
    }
    let id = generateId(99999, 1000)
    
    let newPerson = 
    {
      id,
      ...body
    }

    phonebook.push(newPerson)
    res.json(newPerson)
  
})


morgan.token('type', function (req, res) { return req.body})

app.listen(PORT, () => {
    console.log(`listening on port: ${PORT}`)
})




