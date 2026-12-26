import mongoose from 'mongoose';
import {
  GAME_MODES,
  LANGUAGES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  SERVERS,
} from '../../constants/valorant.js';

const teammatePostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [80, 'Title must be at most 80 characters'],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Note must be at most 300 characters'],
      default: '',
    },
    server: {
      type: String,
      required: [true, 'Server is required'],
      enum: {
        values: SERVERS,
        message: 'Invalid server selection.',
      },
      index: true,
    },
    mode: {
      type: String,
      required: [true, 'Game mode is required'],
      enum: {
        values: GAME_MODES,
        message: 'Invalid game mode.',
      },
      default: 'Competitive',
      index: true,
    },
    minRank: {
      type: String,
      required: [true, 'Minimum rank is required'],
      enum: {
        values: RANKS,
        message: 'Invalid minimum rank.',
      },
    },
    minRankTier: {
      type: Number,
      required: true,
      min: 0,
      max: RANKS.length - 1,
      index: true,
    },
    maxRank: {
      type: String,
      required: [true, 'Maximum rank is required'],
      enum: {
        values: RANKS,
        message: 'Invalid maximum rank.',
      },
    },
    maxRankTier: {
      type: Number,
      required: true,
      min: 0,
      max: RANKS.length - 1,
      index: true,
    },
    rolesNeeded: {
      type: [String],
      enum: {
        values: ROLES,
        message: 'Invalid role selection.',
      },
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 5,
        message: 'Select at least 1 needed role.',
      },
    },
    slotsNeeded: {
      type: Number,
      required: true,
      min: [1, 'At least 1 teammate slot is required'],
      max: [4, 'Maximum 4 teammate slots allowed'],
      default: 1,
    },
    playstyle: {
      type: String,
      enum: {
        values: PLAYSTYLES,
        message: 'Invalid playstyle selection.',
      },
      default: 'Competitive',
    },
    hasMicRequired: {
      type: Boolean,
      default: true,
    },
    languages: {
      type: [String],
      enum: {
        values: LANGUAGES,
        message: 'Invalid language selection.',
      },
      default: ['English'],
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true,
    },
    partyCode: {
      type: String,
      trim: true,
      maxlength: [20, 'Party code must be at most 20 characters'],
      default: '',
      select: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'TeammatePosts',
  }
);

teammatePostSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
teammatePostSchema.index({ status: 1, server: 1, expiresAt: 1, createdAt: -1 });

export const TeammatePost = mongoose.model('TeammatePost', teammatePostSchema);
