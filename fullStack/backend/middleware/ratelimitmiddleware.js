const rateLimit = require("express-rate-limit")
const limiter = rateLimit({
    windowMs : 1*60*1000,
    limit : 225,
    message:{
        success : false,
        message: "To many request try after sometime"
    },
    standardHeaders : "draft-8",
    legacyHeaders : false
})
module.exports = limiter;