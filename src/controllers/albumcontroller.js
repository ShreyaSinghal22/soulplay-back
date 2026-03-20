import { supabase } from "../config/supabase.js"; // Import your client
import * as mm from 'music-metadata';

const addAlbum = async (req, res) => {
  try {
    const name = req.body.name;
    const desc = req.body.desc;
    const bgColour = req.body.bgColour;
    const imageFile = req.file; // Assuming the image is sent as a single file with the key 'image'
    if (!name || !desc || !bgColour || !imageFile) {
      return res.status(400).json({ success: false, message: "All fields (name, desc, bgColour, image) are required!" });
    }
 
    // Create a unique storage path
      const fileExtension = imageFile.originalname.split('.').pop();
      const storagePath = `covers/${Date.now()}.${fileExtension}`;

      // A. Upload the file buffer to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('Album_covers')
        .upload(storagePath, imageFile.buffer, {
          contentType: imageFile.mimetype,
          upsert: false // Prevent overwriting existing files
        });

      if (uploadError) throw uploadError;

      // B. Get the Public URL to save in the Database
      const { data: { publicUrl } } = supabase.storage
        .from('Album_covers')
        .getPublicUrl(storagePath);

      // C. Insert record into Postgres (Database)
      const { data, error: dbError } = await supabase
        .from('Albums')
        .insert([{ 
            name: name, 
            description: desc, 
            background_color: bgColour,
            image_url: publicUrl, 
            storage_path: storagePath // We save this so we know what to delete later
        }])
        .select();

      if (dbError) throw dbError;

      res.status(201).json({ success:true,  message: "Album added successfully!", album: data[0] });
    } catch (error) {
      res.status(500).json({ success:false, error: error.message });
    }
  
}

const listAlbum = async (req, res) => {
try {
    const { data, error } = await supabase
      .from('Albums')
      .select('*')
      .order('created_at', { ascending: false }); // Optional: Order by creation date
    if (error) throw error;
    res.status(200).json({ success: true, albums: data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

const removeAlbum = async (req, res) => {
  try {
    const { id } = req.body; // Expects ID in the body
    
    // First, get the storage path to delete the image from Supabase Storage
    const { data: album } = await supabase.from('Albums').select('storage_path').eq('id', id).single();

    if (album?.storage_path) {
       await supabase.storage.from('Album_covers').remove([album.storage_path]);
    }

    // Then delete the database record
    const { error } = await supabase.from('Albums').delete().eq('id', id);

    if (error) throw error;
    res.json({ success: true, message: "Album removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {addAlbum, listAlbum, removeAlbum};
