exports.requireAuth = (req,res,next)=>{
    if (req.session && req.session.userId){
        next();

    }
    else{
        return res.status(401).json({
            status: 'fail',
            message: 'acceso no autorizado',
        });
    };
};