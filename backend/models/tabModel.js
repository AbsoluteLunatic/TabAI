const mongoose = require("mongoose")
const Joi = require("joi")


const tabSchema = new mongoose.Schema({
    song_name: String,
    artist_name: String,
    tab_file:  {
        data: Buffer,
        contentType: String,
        filename: String
      },
    createdAt: {  type: Date, default: Date.now() },
    userId: String,
    isPublic: { type: Boolean, default: false }
});

tabSchema.set('toJSON', {
    transform: function (doc, ret) {
      delete ret.__v;
      return ret;
    }
  });

  tabSchema.set('toObject', {
    transform: function (doc, ret) {
      delete ret.__v;
      return ret;
    }
  });

exports.TabModel = mongoose.model("tabs", tabSchema)

exports.validTab = (_bodyData) => {
    let joiSchema = Joi.object({
        song_name: Joi.string().min(2).max(30).required(),
        artist_name: Joi.string().min(3).max(30).required(),
        tab_file: Joi.object({
            data: Joi.binary().required(), 
            contentType: Joi.string().valid('application/zip').required(), 
            filename: Joi.string().required() 
          }).required(),
        createdAt: Joi.date(),
        userId: Joi.string(),
        isPublic: Joi.boolean()

    });
    return joiSchema.validate(_bodyData);
}

exports.validTabRequest = (_bodyData)=>{
    let joiSchema = Joi.object({
        ytlink: Joi.string().uri().required(), 
        song_name: Joi.string().required(),    
        artist_name: Joi.string().required(),  
        userId: Joi.string(),       
        isPublic: Joi.boolean().default(false), 
    });
   return joiSchema.validate(_bodyData, {
    abortEarly: false, //sus
    allowUnknown: false,
    stripUnknown: true
  });
  };
