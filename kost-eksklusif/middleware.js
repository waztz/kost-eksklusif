const jwt = require('jsonwebtoken');

// auth()            -> wajib login (peran apa pun)
// auth('Pemilik')   -> hanya peran Pemilik
function auth(...peran) {
  return (req, res, next) => {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Masuk diperlukan' });
    try {
      const user = jwt.verify(h.slice(7), process.env.JWT_SECRET);
      if (peran.length && !peran.includes(user.peran)) {
        return res.status(403).json({ message: 'Akses ditolak untuk peran ini' });
      }
      req.user = user;
      next();
    } catch {
      res.status(401).json({ message: 'Sesi tidak valid, silakan masuk ulang' });
    }
  };
}

module.exports = { auth };
