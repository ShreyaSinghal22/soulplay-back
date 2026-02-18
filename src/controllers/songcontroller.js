import { supabase } from "../config/supabase.js"; // Import your client
import * as mm from 'music-metadata';

const addsong = async (req, res) => {
  try {
    const { name, desc, album } = req.body;
    
    // In MemoryStorage, Multer provides a 'buffer'
    const audioFile = req.files['audio'][0];
    const imageFile = req.files['image'][0];

    // 1. Upload directly to Supabase using the buffer
    const { data: audioData, error: audioErr } = await supabase.storage
      .from('songs')
      .upload(`audio/${Date.now()}`, audioFile.buffer, { 
        contentType: audioFile.mimetype // Essential for media
      });

    const { data: imageData, error: imageErr } = await supabase.storage
      .from('images')
      .upload(`covers/${Date.now()}`, imageFile.buffer, { 
        contentType: imageFile.mimetype 
      });

    if (audioErr || imageErr) throw audioErr || imageErr;

    // 2. Get Public URLs (Make sure buckets are set to 'Public' in Supabase)
    const audioUrl = supabase.storage.from('songs').getPublicUrl(audioData.path).data.publicUrl;
    const imageUrl = supabase.storage.from('images').getPublicUrl(imageData.path).data.publicUrl;

    // 1. Manually extract the duration from the buffer
    const metadata = await mm.parseBuffer(audioFile.buffer, audioFile.mimetype);
    const totalSeconds = metadata.format.duration;

    // 2. Format it into mm:ss (Same logic as the Cloudinary screenshot)
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const duration = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // 3. Save to Database (Postgres)
    const { error: dbError } = await supabase
      .from('songs_table')
      .insert([{ name, description: desc, album, audio_url: audioUrl, image_url: imageUrl, duration: duration }]);

    if (dbError) throw dbError;

    res.status(200).json({ success: true, message: "Song added successfully!",
      data: {
        name: req.body.name, // The song name from your form
        album: req.body.album, // The album name
        audioUrl: audioUrl, // The public URL for the audio file
        imageUrl: imageUrl, // The public URL for the image file
        audioDetails: {
            originalName: req.files['audio'][0].originalname, // Original filename
            size: req.files['audio'][0].size // File size in bytes
       }
      } 
     });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const listsong = async (req, res) => {
  try {
    // 1. Fetch all rows from your 'songs' table
    // .select('*') gets every column
    const { data, error } = await supabase
      .from('songs_table') // Replace with your actual table name
      .select('*')
      .order('created_at', { ascending: true }); // Optional: Show newest songs first

    // 2. Check for Supabase errors
    if (error) {
      throw error;
    }

    // 3. Send the data back as JSON
    res.status(200).json({ 
      success: true, 
      songs: data 
    });

  } catch (error) {
    console.error("Fetch Error:", error.message);
    res.status(500).json({ 
      success: false, 
      message: "Could not fetch songs", 
      error: error.message 
    });
  }
};
 const removeSong = async(req, res) => {
  try {
    const { id } = await req.json();
    if (!id) {
      return res.status(400).json({ success: false, message: "Song ID is required!" });
    }
    
    const { error } = await supabase
      .from('songs_table')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(200).json({ success: true, message: "Song removed successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
 }

export { addsong, listsong, removeSong };