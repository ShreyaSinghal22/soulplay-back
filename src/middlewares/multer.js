import multer from "multer";

const storage = multer.diskStorage({
  // 1. ADD THIS: Tell Multer WHERE to save the file locally
  destination: function (req, file, cb) {
    cb(null, "uploads/"); 
  },
  // 2. This part you already have (adds a timestamp to avoid name conflicts)
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

export default upload;