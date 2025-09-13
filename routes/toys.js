const express = require("express");
const {ToysModel, validToy} = require("../models/toysModel.js")
// מייצר משתנה ראוטר
const router = express.Router();
const {auth}= require("../middlewares/auth.js")

//-----------------------------------------------------GET
// ראוט א
// תיאור: ראוט לבקשה כללית לצעצועים במערכת עם דילוגים כמספר הרשומות שהמשתמש רוצה
router.get("/",async(req,res) => {
    try{
      const skip = req.query.skip || 0; //או שידלג או שהברירת מחדל שלו יהיה 0 
      const data = await ToysModel
      .find({})
      .limit(10) // הגבלה ל10 רשומות
      .skip(skip);
      res.json(data)
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})
// ראוט ב
// בקשה לחיפוש מוצר לפי השם או המידע שיש עליו
router.get("/search",async(req,res) => {
    try{
      const searchBy = req.query.s;
      const skip = req.query.skip || 0; //או שידלג או שהברירת מחדל שלו יהיה 0 
      const searchExp = new RegExp(searchBy, "i");
      const data = await ToysModel
      .find({ $or: [ { name: searchExp }, { info: searchExp } ] }) 
      .limit(10) // הגבלה ל10 רשומות
      .skip(skip);
      res.json(data);
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

// ראוט ג
// בקשת צעצוע לפי קטגוריה
router.get("/category",async(req,res) => {
  // דוגמה:
  // http://localhost:3001/toys/category?category=בובות&skip=0
    try{
      const toyCategory = req.query.category;
      const skip = req.query.skip || 0; //או שידלג או שהברירת מחדל שלו יהיה 0 
      const data = await ToysModel
      .find({category:toyCategory})
      .limit(10) // הגבלה ל10 רשומות
      .skip(skip);
      res.json(data)
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

// ראוט ז
// יכולת לקבל מוצרים לפי טווח מינימום ומקסימום כמובן לפי דילוגי רשומות
router.get("/prices",async(req,res) => {
    try{
      const max = req.query.max ||10000; // מחיר מקסימלי
      const min = req.query.min ||0; // מחיר מינימלי

      const skip = req.query.skip || 0; //או שידלג או שהברירת מחדל שלו יהיה 0 
      const data = await ToysModel
      /*
       $gte = גדול ושווה מ 
       $gt = גדול מ
       $lt = קטן מ
       $lte = קטן ושווה מ
      */
      .find({price:{$gte:min,$lte:max}})
      .limit(10) // הגבלה ל10 רשומות
      .skip(skip);
      res.json(data)
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

// ראוט ט
// יחזיר את מספר הרשומות שיש בקולקשן 
router.get("/count",async(req,res) => {
    try{
      const count = await ToysModel.countDocuments({});
      res.json({count});
    }
    catch(err){
      console.log(err);
      res.status(502).json({msg:"There proble in server come back later",err})
    }
})

// ראוט נוסף שאני עשיתי כי רציתי לבדוק את התז של הצעצוע ולהחזיר את האובייקט כולו
router.get("/:id",async(req,res) => {
  try{
    const id = req.params.id;
    const data = await ToysModel.findOne({user_id:id});
    res.json(data)
  }
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})

// ראוט ח
//ישלוף רק רשומה אחת לפי איי די ויחזיר רק אותה כאובייקט
router.get("/single/:id",async(req,res) => {
  try{
    const id = req.params.id
    const data = await ToysModel.find({_id:id});
    res.json(data)
  }
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})


//-----------------------------------------------------POST
// ראוט ד
// פעולה שתחבר בין המשתמש לבין הצעצוע שהוא יצר
router.post("/",auth,async(req,res) => {
  const isValidBody = validToy(req.body);
  if(isValidBody.error){
    return res.status(400).json(isValidBody.error.details);
  }
  try{
    const toyItem = new ToysModel(req.body)
    toyItem.user_id = req.tokenData._id;
    await toyItem.save();
    res.json(toyItem);
  }
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})
//-----------------------------------------------------PUT
// ראוט ה
// עריכת צעצוע כך שמשתמש יוכל לערוך רק את הרשומות שהוא יצר בעבר ולא של אחרים
router.put("/:id",auth,async(req,res) => {
  const isValidBody = validToy(req.body);
  if(isValidBody.error){
    return res.status(400).json(isValidBody.error.details);
  }
  try{
    const toyID = req.params.id;
    const data =await ToysModel.updateOne({_id:toyID, user_id:req.tokenData._id},req.body)
    res.json(data);
  }
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})

//-----------------------------------------------------DELETE
// ראוט ו
// מחיקת צעצוע לפי הצעצועים שהמשתמש הקונקרטי יצר
router.delete("/:id",auth,async(req,res) => {
  try{
    const toyID = req.params.id;
    const data =await ToysModel.deleteOne({_id:toyID, user_id:req.tokenData._id})
    res.json(data);
  }
  catch(err){
    console.log(err);
    res.status(502).json({msg:"There proble in server come back later",err})
  }
})

// export default
module.exports = router;