// Formato único de respuestas de la API: { status, message, data }
exports.ok = (res, data = null, status = 200, message = null) =>
  res.status(status).json({ status: 'success', message, data });

exports.fail = (res, status, message) =>
  res.status(status).json({ status: 'fail', message });
