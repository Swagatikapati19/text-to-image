const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: [true, 'Prompt is required'],
      trim: true,
      maxlength: [1000, 'Prompt must be 1000 characters or less'],
    },
    imageData: {
      type: String, // base64 data URI
      required: true,
    },
    model: {
      type: String,
      default: 'stable-diffusion-xl',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Generation', generationSchema);
