import multer from "multer"; 
import fs from "fs";          
//multer is used to provide files to req object before moving to controller
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const tempDir = "./public/temp";
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true }); // Ensure the temp directory exists
        }
        cb(null, tempDir);
    },
    filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

export const upload = multer({ storage });
