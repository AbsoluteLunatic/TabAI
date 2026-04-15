const mongoose = require('mongoose');
const {config} = require("./secret") 
main().catch(err => console.log(err));

async function main() {

  await mongoose.connect(`mongodb+srv://${config.userDB}:${config.passDB}@tabai.huk5n.mongodb.net/?retryWrites=true&w=majority&appName=TabAI`);
  
}
