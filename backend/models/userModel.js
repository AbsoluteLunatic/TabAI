const mongoose = require("mongoose")
const Joi = require("joi")
const jwt = require("jsonwebtoken")
const { config } = require("../secret")

const userSchema = new mongoose.Schema({
    username: {type:String, unique:true,},
    email: {type:String, unique:true, },
    password:String,
    createdAt: {  type: Date, default: Date.now() },
    role: { type: String, enum: ['user', 'admin'] , default: "user"  },
    isActive: { type: Boolean, default: true }
});

userSchema.set('toJSON', {
    transform: function (doc, ret) {
      delete ret.__v;
      delete ret.password;
      return ret;
    }
  });

userSchema.set('toObject', {
    transform: function (doc, ret) {
      delete ret.__v;
      delete ret.password;
      return ret;
    }
  });

exports.UserModel = mongoose.model("users", userSchema);

exports.getToken = (_userId, _role) => {
    let token = jwt.sign({ id: _userId, role: _role }, config.tokenSecret, { expiresIn: "1000mins" });
    return token;
};

exports.validUser = (_bodyData) => {
    let joiSchema = Joi.object({
        username: Joi.string().alphanum().min(3).max(30).required(),
        email: Joi.string().min(5).max(40).required().email(),
        password: Joi.string().min(6).required(),
        date_created: Joi.date(),
        role: Joi.string(),
        isActive: Joi.boolean()

    })
    return joiSchema.validate(_bodyData)
};

exports.validLogin = (_bodyData) => {
    let joiSchema = Joi.object({
        usernameOrEmail: Joi.alternatives().try(
            Joi.string().alphanum().min(3).max(30), // username
            Joi.string().email().min(5).max(40)  // e-mail 
          ).required(),
        password: Joi.string().min(6).required()
    })
    return joiSchema.validate(_bodyData)
};

exports.validUserUpdate = (_bodyData) => {
    let joiSchema = Joi.object({
        username: Joi.string().min(3).max(30).required(),
        email: Joi.string().min(5).max(40).required().email(),
    
    })
    return joiSchema.validate(_bodyData)
};

exports.validNewPassword=(_bodyData)=>{
    let joiSchema=Joi.object({
        email: Joi.string().min(5).max(40).required().email(),
        password:Joi.string().min(8).required()
    })
    return joiSchema.validate(_bodyData)
};
