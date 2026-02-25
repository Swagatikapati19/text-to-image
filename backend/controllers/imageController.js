const axios = require('axios');
const Generation = require('../models/Generation');

const HF_API_URL =
  'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell';

// POST /api/generate
exports.generateImage = async (req, res, next) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }
    if (prompt.trim().length > 1000) {
      return res.status(400).json({ error: 'Prompt must be 1000 characters or less.' });
    }

    // Call Hugging Face Inference API
    const response = await axios.post(
      HF_API_URL,
      { inputs: prompt.trim() },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'image/png',
        },
        responseType: 'arraybuffer',
        timeout: 90000, // 90s — first cold-start can be slow
      }
    );

    const base64 = Buffer.from(response.data).toString('base64');
    const imageData = `data:image/png;base64,${base64}`;

    const generation = await Generation.create({
      prompt: prompt.trim(),
      imageData,
    });

    res.status(201).json({
      id: generation._id,
      prompt: generation.prompt,
      imageData: generation.imageData,
      createdAt: generation.createdAt,
    });
  } catch (err) {
    if (err.response) {
      const body = Buffer.isBuffer(err.response.data)
        ? Buffer.from(err.response.data).toString('utf-8')
        : JSON.stringify(err.response.data);
      console.error('HF API error status:', err.response.status);
      console.error('HF API error body:', body);
      return res
        .status(502)
        .json({ error: 'Image generation service is unavailable. Please try again later.' });
    }
    if (err.code === 'ECONNABORTED') {
      return res.status(504).json({ error: 'Image generation timed out. Please try again.' });
    }
    console.error('Unexpected error:', err.message);
    next(err);
  }
};

// GET /api/history
exports.getHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
    const skip = (page - 1) * limit;

    const [generations, total] = await Promise.all([
      Generation.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      Generation.countDocuments(),
    ]);

    res.json({
      generations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/history/:id
exports.deleteGeneration = async (req, res, next) => {
  try {
    const generation = await Generation.findByIdAndDelete(req.params.id);
    if (!generation) {
      return res.status(404).json({ error: 'Generation not found.' });
    }
    res.json({ message: 'Deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
