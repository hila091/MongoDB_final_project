const express = require("express");
const {UsersModel, validUser,validLogin, createTOKEN} = require("../models/usersModel.js")
const bcrypt = require("bcrypt"); // ייבוא ספריה של הצפנת ססמאות
const {auth} = require("../middlewares/auth.js");

// מייצר משתנה ראוטר
const router = express.Router();
//-----------------------------------------------------GET
// ראוט להצגת כל המשתמשים בשבילי 
router.get("/",async(req,res) => {
    try{
      const data = await UsersModel.find({})
      res.json(data)
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

// הגדרת הכתובת ביחס להגדרת הראוט של הראוטר
router.get("/myInfo",auth,async(req,res) => {
    try{
      const data = await UsersModel.findOne({_id:req.tokenData._id},{password:0});
      res.json(data);
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

//-----------------------------------------------------POST
// הוספת משתמש חדש
router.post("/",async(req,res) => {
  const isValidBody = validUser(req.body);
  if(isValidBody.error){
    return res.status(400).json(isValidBody.error.details);
  }
  
  try{
    const userItem = new UsersModel(req.body);
    userItem.password= await bcrypt.hash(userItem.password,10); // מה רוצים להצפין ומה רמת ההצפנה
    await userItem.save();
    userItem.password="*********";
    res.status(201).json(userItem);
  }
  catch(err){
    if(err.code == 11000){
      return res.status(400).json({code:11000,err:"Email already in system"});
    }
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})

// התחברות משתמש
router.post("/login",async(req,res) => {
    const isValidBody = validLogin(req.body);
  if(isValidBody.error){
    return res.status(400).json(isValidBody.error.details);
  }
  try{
    const user = await UsersModel.findOne({email:req.body.email})
    if(!user) return res.status(404).json({err:"your email not found... sorry:("})
    
      const passValid = await bcrypt.compare(req.body.password,user.password );
    if(!passValid) return res.status(404).json({err:"your password not match"})
      const token = createTOKEN(user._id)// אם המשתמש נכנס בהצלחה הוא יקבל את הטוקן שלו
      res.json({token});
    } 
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})






// export default
module.exports = router;