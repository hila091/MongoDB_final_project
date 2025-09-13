const mongoose = require("mongoose");
// יצירת סכמה חדשה של הצעצועים לפי התכונות שיש לכל צעצוע
const Joi = require("joi"); // ספריה שבודקת האם הנתונים שהמשתמש שולח נכונים

const schema = new mongoose.Schema({
  name: String,
  info: String,
  category: String,
  img_url: String,
  price: Number,
  date_created: {type: Date,default: Date.now},
  user_id: String
},{timestamps:true})


// model - בנוי משם הקולקשן והסכמה שלו
exports.ToysModel = mongoose.model("TOYS", schema, "TOYS");

exports.validToy=(_reqBody)=>{
  const JoiSchema = Joi.object({
    name:Joi.string().min(2).max(100).required(),
    info: Joi.string().min(2).max(500).required(),
    category: Joi.string().min(2).max(50).required(),
    img_url: Joi.string().uri().required(),
    price: Joi.number().min(0).max(10000).required(),
    date_created: Joi.date().iso().optional(),
    user_id: Joi.string().length(9).required(),

  })
  return JoiSchema.validate(_reqBody);
}
