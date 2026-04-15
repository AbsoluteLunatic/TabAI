const usersR=require("./users")
const tabsR=require("./tabs")

exports.routesInit=(app)=>{ app.use("/users",usersR); app.use("/tabs",tabsR);}
