const mongoose = require("mongoose");
// יצירת סכמה חדשה של הצעצועים לפי התכונות שיש לכל צעצוע
const Joi = require("joi"); // ספריה שבודקת האם הנתונים שהמשתמש שולח נכונים
const jwt = require("jsonwebtoken"); // ספרייה בשביל הטוקנים

const schema = new mongoose.Schema({
  name: String,
  email:String,
  password: String,
  date_created: {type: Date,default: Date.now},
  role:{type:String,default:"USER",enum: ["USER", "ADMIN"],}
},{timestamps:true})


// model - בנוי משם הקולקשן והסכמה שלו
exports.UsersModel = mongoose.model("USERS", schema, "USERS");

exports.createTOKEN = (user_id )=>{
const token = jwt.sign({_id:user_id},process.env.TOKEN_KEY,{expiresIn:"6000min"});
return token;
}

// פונקציה לבדיקת התאמת נתונים למודל מסוג משתמש 
exports.validUser=(_reqBody)=>{
  const JoiSchema = Joi.object({
    name:Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(2).max(10).required(),
    date_created: Joi.date().iso().optional(),
  })
  return JoiSchema.validate(_reqBody);
}

// פונקציה לבדיקת התאמה בהתחברות - בודקים את המייל והסיסמה בלבד
exports.validLogin=(_reqBody)=>{
  const JoiSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(2).max(10).required(),
  })
  return JoiSchema.validate(_reqBody);
}
