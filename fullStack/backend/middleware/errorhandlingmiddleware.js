const errorhandlingmiddleware = (err,req,res,next) => {
const statuscode = error.statuscode || 500;
res.status(statuscode).json({
    success : false ,
    message : error.message
})}
module.exports = errorhandlingmiddleware