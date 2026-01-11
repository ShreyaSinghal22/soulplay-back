import { supabase } from "../config/supabase.js"; // Import your client
import fs from "fs"; // Needed to read the file from disk

const addsong = async (req, res) => {
  try {
    const { name, desc, album } = req.body;
    
    // 1. Get files from Multer's req.files (as seen in your SS)
     const imageFile = req.files['image'][0]; // Gets the first (and only) image file
    const audioFile = req.files['audio'][0];

    // 2. Read the local files created by Multer diskStorage
    const audioBuffer = fs.readFileSync(audioFile.path);
    const imageBuffer = fs.readFileSync(imageFile.path);

    // 3. Upload Audio to Supabase Storage
    const { data: audioData, error: audioError } = await supabase.storage
      .from('songs') // Your bucket name
      .upload(`audio/${Date.now()}_${audioFile.originalname}`, audioBuffer, {
        contentType: audioFile.mimetype
      });

    // 4. Upload Image to Supabase Storage
    const { data: imageData, error: imageError } = await supabase.storage
      .from('images') // Your bucket name
      .upload(`covers/${Date.now()}_${imageFile.originalname}`, imageBuffer, {
        contentType: imageFile.mimetype
      });

    if (audioError || imageError) throw audioError || imageError;

    // 5. Get Public URLs (to save in your DB later)
    const { data: { publicUrl: audioUrl } } = supabase.storage
      .from('songs')
      .getPublicUrl(audioData.path);

    const { data: { publicUrl: imageUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(imageData.path);

    // 6. CLEANUP: Delete files from your local 'uploads' folder
    fs.unlinkSync(audioFile.path);
    fs.unlinkSync(imageFile.path);

    res.status(200).json({ 
      message: "Song added successfully", 
      audioUrl, 
      imageUrl 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
};

const listsong = async (req, res) => {

}

export { addsong, listsong };