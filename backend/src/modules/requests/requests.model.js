import mongoose from 'mongoose';
import { ROLES } from '../../constants/valorant.js';

const teammateRequestSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeammatePost',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    offeredRole: {
      type: String,
      enum: {
        values: ['', ...ROLES],
        message: 'Invalid role selection.',
      },
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: [200, 'Message must be at most 200 characters.'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined'],
      default: 'pending',
      index: true,
    },
    partyCode: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
      select: false,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'TeammateRequests',
  }
);

teammateRequestSchema.index({ post: 1, sender: 1 }, { unique: true });
teammateRequestSchema.index({ receiver: 1, status: 1, createdAt: -1 });
teammateRequestSchema.index({ sender: 1, createdAt: -1 });

export const TeammateRequest = mongoose.model('TeammateRequest', teammateRequestSchema);
