import multer from "multer";

// memoryStorage stores files in RAM as Buffer objects
const storage = multer.memoryStorage();

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 } // Optional: 5MB limit
});

export default upload;