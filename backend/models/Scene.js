const mongoose = require('mongoose');

const sceneObjectSchema = new mongoose.Schema({
  id: { type: String, required: true }, // client-side UUID
  type: {
    type: String,
    required: true,
    enum: ['cube', 'sphere', 'custom-chair', 'custom-table', 'custom-lamp'],
  },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true },
  },
  rotation: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 },
  },
  scale: {
    x: { type: Number, default: 1 },
    y: { type: Number, default: 1 },
    z: { type: Number, default: 1 },
  },
  color: { type: String, default: '#ffffff' },
});

const sceneSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    objects: [sceneObjectSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scene', sceneSchema);
