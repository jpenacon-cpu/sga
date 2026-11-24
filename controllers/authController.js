const bcrypt = require('bcryptjs');

// Usuarios en memoria (incluye un Administrador y un Docente listos para probar)
let users = [
    {
        id: 1,
        email: 'admin@unsa.edu.pe',
        password: bcrypt.hashSync('admin123', 10),
        rol: 'administrador'
    },
    {
        id: 2,
        email: 'docente@unsa.edu.pe',
        password: bcrypt.hashSync('docente123', 10),
        rol: 'docente'
    }
];

// Matrículas de ejemplo en memoria para que el Admin pueda retirar alumnos
let inscripciones = [
    { id: 1, estudiante_email: 'alumno@unsa.edu.pe', codigo: 'CS101', curso_nombre: 'Introducción al Desarrollo Web' },
    { id: 2, estudiante_email: 'alumno@unsa.edu.pe', codigo: 'MAT201', curso_nombre: 'Ecuaciones Diferenciales' }
];

exports.register = async (req, res) => {
    const { email, password } = req.body;
    if (!email) {
        return res.status(400).json({
            status: 'fail',
            message: 'El correo electrónico es obligatorio'
        });
    }
    if (!password) {
        return res.status(400).json({
            status: 'fail',
            message: 'La contraseña es obligatoria'
        });
    }

    const emailLimpio = email.trim().toLowerCase();
    const existingUser = users.find(u => u.email === emailLimpio);
    if (existingUser) {
        return res.status(409).json({
            status: 'fail',
            message: 'El usuario ya existe'
        });
    }

    const hash = await bcrypt.hash(password, 10);
    const idnewUser = users.length + 1;
    const newUser = {
        id: idnewUser,
        email: emailLimpio,
        password: hash,
        rol: 'estudiante' // Todo usuario nuevo se registra como estudiante
    };

    users.push(newUser);
    res.status(201).json({
        id: newUser.id,
        email: newUser.email,
        rol: newUser.rol
    });
};

exports.login = async (req, res) => {
    const { email, password, rol } = req.body;
    if (!email) {
        return res.status(400).json({
            status: 'fail',
            message: 'El correo electrónico es obligatorio'
        });
    }
    if (!password) {
        return res.status(400).json({
            status: 'fail',
            message: 'La contraseña es obligatoria'
        });
    }

    const emailLimpio = email.trim().toLowerCase();
    const user = users.find(u => u.email === emailLimpio);
    if (!user) {
        return res.status(401).json({
            status: 'fail',
            message: 'Credenciales inválidas'
        });
    }

    const passwordCorrect = await bcrypt.compare(password, user.password);
    if (!passwordCorrect) {
        return res.status(401).json({
            status: 'fail',
            message: 'Credenciales inválidas'
        });
    }

    // Validar que el rol seleccionado en el login coincida con el rol real del usuario
    if (rol && user.rol !== rol) {
        return res.status(403).json({
            status: 'fail',
            message: `Acceso denegado: tu cuenta no tiene rol de ${rol}.`
        });
    }

    req.session.userId = user.id;
    req.session.rol = user.rol;

    res.status(200).json({
        status: 'success',
        id: user.id,
        email: user.email,
        rol: user.rol
    });
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                status: 'fail',
                message: 'No se pudo cerrar la sesión'
            });
        }
        res.clearCookie('connect.sid');
        res.status(200).json({
            status: 'success',
            message: 'Se cerró la sesión correctamente'
        });
    });
};

exports.getProfile = (req, res) => {
    const buscarUsuario = users.find(u => u.id === req.session.userId);
    if (!buscarUsuario) {
        return res.status(404).json({
            status: 'fail',
            message: 'Usuario no encontrado'
        });
    }
    res.status(200).json({
        status: 'success',
        data: {
            id: buscarUsuario.id,
            email: buscarUsuario.email,
            rol: buscarUsuario.rol
        }
    });
};

// Listar todas las matrículas (Solo Administrador)
exports.getTodasInscripciones = (req, res) => {
    res.status(200).json(inscripciones);
};

// Retirar a un estudiante de un curso (Solo Administrador)
exports.retirarEstudiante = (req, res) => {
    const id = parseInt(req.params.id);
    const index = inscripciones.findIndex(i => i.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Inscripción no encontrada.' });
    }

    inscripciones.splice(index, 1);
    res.status(200).json({ message: 'Estudiante retirado del curso correctamente.' });
};