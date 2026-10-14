const bcrypt = require('bcryptjs');
let users = [];
exports.register = async (req,res) => {
    const {email,password} = req.body;
    if (!email) {
    return res.status(400).json({
        status: 'fail',
        message: 'El correo electrónico es obligatorio'
        });
    };

    if (!password) {
        return res.status(400).json({
            status: 'fail',
            message: 'La contraseña es obligatoria'
        });
    };
    const existingUser = users.find(u => u.email === email);
    if (!existingUser){
        return res.status(409).json({
            status: 'fail',
            message: 'EL usuario ya existe',
        })
    };
    const hash = await bcrypt.hash(password, 10);
    const idnewUser = users.length+1;
    const newUser = {
        password: hash,
        email: email,
        id: idnewUser,
    };
    users.push(newUser);
    res.status(201).json({
        id: newUser.id,
        email: newUser.email,
    });
};
exports.login = async (req,res) => {
    const {email,password}= req.body;
    if (!email) {
    return res.status(400).json({
        status: 'fail',
        message: 'El correo electrónico es obligatorio'
        });
    };

    if (!password) {
        return res.status(400).json({
            status: 'fail',
            message: 'La contraseña es obligatoria'
        });
    };
    const user = users.find(u=> u.email === email);
    if (!user){
        return res.status(401).json({
            status: 'fail',
            message: 'Credenciales invalidas'
        });
    };
    const passwordCorrect = await bcrypt.compare(password, user.password);
    if (!passwordCorrect){
        return res.status(401).json({
            status: 'fail',
            message: 'Credenciales invalidas'
        });
    };
    req.session.userId = user.id;
    res.status(200).json({
        status: 'success',
        id: user.id,
        email: user.email,
    });
};
exports.logout = (req,res)=>{
    req.session.destroy((err)=>{
        if (err){
            return res.status(500).json({
                status: 'login',
                message: 'No se pudo cerrar la sesion',
            });
        };
    res.clearCookie('connect.sid');
    res.status(200).json({
        status: 'success',
        message: 'se cerro la cuenta ',
    });
    });
};
exports.getProfile = (req,res)=> {
    const buscarUsuario = users.find(u=>u.id===req.session.userId);
    if (!buscarUsuario){
        return res.status(404).json({
            status: 'fail',
            message: 'Usuario no encontrado',
        });
    };
    res.status(200).json({
        status: 'success',
        data: {
        id: buscarUsuario.id,
        email: buscarUsuario.email
        }
    });
};