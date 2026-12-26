import mongoose from 'mongoose';
import {
  AGENTS,
  AVAILABILITY,
  GAME_MODES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  SERVERS,
} from '../../constants/valorant.js';

const playerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    riotId: {
      type: String,
      required: [true, 'Riot ID is required'],
      trim: true,
    },
    trackerUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'Tracker.gg URL must be at most 300 characters.'],
      default: '',
    },
    server: {
      type: String,
      required: [true, 'Server region is required'],
      enum: {
        values: SERVERS,
        message: 'Invalid server selection.',
      },
      index: true,
    },
    rank: {
      type: String,
      required: [true, 'Current rank is required'],
      enum: {
        values: RANKS,
        message: 'Invalid rank selection.',
      },
    },
    rankTier: {
      type: Number,
      required: true,
      min: 0,
      max: RANKS.length - 1,
      index: true,
    },
    peakRank: {
      type: String,
      enum: {
        values: ['', ...RANKS],
        message: 'Invalid peak rank selection.',
      },
      default: '',
    },
    primaryRole: {
      type: String,
      required: [true, 'Primary role is required'],
      enum: {
        values: ROLES,
        message: 'Invalid primary role.',
      },
      index: true,
    },
    secondaryRoles: {
      type: [String],
      enum: {
        values: ROLES,
        message: 'Invalid secondary role.',
      },
      default: [],
    },
    mainAgents: {
      type: [String],
      enum: {
        values: AGENTS,
        message: 'Invalid agent selection.',
      },
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 3,
        message: 'Select between 1 and 3 main agents.',
      },
    },
    playstyle: {
      type: String,
      enum: {
        values: PLAYSTYLES,
        message: 'Invalid playstyle selection.',
      },
      default: 'Competitive',
    },
    preferredModes: {
      type: [String],
      enum: {
        values: GAME_MODES,
        message: 'Invalid game mode selection.',
      },
      default: ['Competitive'],
    },
    hasMic: {
      type: Boolean,
      default: true,
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    availability: {
      type: [String],
      enum: {
        values: AVAILABILITY,
        message: 'Invalid availability selection.',
      },
      default: [],
    },
    lookingForParty: {
      type: Boolean,
      default: true,
      index: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [280, 'Bio must be at most 280 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'PlayerProfiles',
  }
);

playerProfileSchema.index({ server: 1, rankTier: 1, primaryRole: 1, lookingForParty: 1 });

playerProfileSchema.methods.toSafeJSON = function toSafeJSON() {
  const populatedUser =
    this.user && typeof this.user === 'object' && this.user.username
      ? {
          id: this.user._id.toString(),
          username: this.user.username,
          avatarUrl: this.user.avatarUrl || '',
          lastSeenAt: this.user.lastSeenAt,
        }
      : { id: this.user?.toString() };

  return {
    id: this._id.toString(),
    user: populatedUser,
    riotId: this.riotId,
    trackerUrl: this.trackerUrl || '',
    server: this.server,
    rank: this.rank,
    rankTier: this.rankTier,
    peakRank: this.peakRank,
    primaryRole: this.primaryRole,
    secondaryRoles: this.secondaryRoles,
    mainAgents: this.mainAgents,
    playstyle: this.playstyle,
    preferredModes: this.preferredModes,
    hasMic: this.hasMic,
    languages: this.languages,
    availability: this.availability,
    lookingForParty: this.lookingForParty,
    bio: this.bio,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const PlayerProfile = mongoose.model('PlayerProfile', playerProfileSchema);
