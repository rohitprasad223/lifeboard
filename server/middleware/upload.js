const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, `avatar_${req.user.id}_${Date.now()}${path.extname(file.originalname)}`),
});

module.exports = multer({
  storage,
  fileFilter: (req, file, cb) => {
    /jpeg|jpg|png|webp/.test(path.extname(file.originalname).toLowerCase())
      ? cb(null, true) : cb(new Error('Images only'));
  },
  limits: { fileSize: 2 * 1024 * 1024 },
});
