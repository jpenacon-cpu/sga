exports.requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    return res.status(401).json({
        status: 'fail',
        message: 'Acceso no autorizado'
    });
};

exports.requireAdmin = (req, res, next) => {
    if (req.session && req.session.rol === 'administrador') {
        return next();
    }
    return res.status(403).json({
        status: 'fail',
        message: 'Solo el administrador puede retirar estudiantes de un curso.'
    });
};