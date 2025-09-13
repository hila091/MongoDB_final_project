const jwt = require("jsonwebtoken");

exports.auth =(req,res,next)=>{
  const token = req.header("x-api-key");
  if(!token){
   return res.status(401).json({msg:"You must send token to the endpoint1111"})
  }
  try{ // בדיקה שהטוקן אמיתי
    const decodeToken = jwt.verify(token, process.env.TOKEN_KEY ); // השוואה של הטוקן שהוא כתב לטוקן האמיתי שלו
    // העברת המאפיין לפונקציה הבאה
    req.tokenData = decodeToken
    next()//יעבור לפונקציה הבאה 
  }
    catch(err){
      res.status(401).json({msg:"Your token is not valid or expired",err})
    }
}
