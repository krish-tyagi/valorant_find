import { PlayerProfile } from './profile.model.js';
import { getRankTier } from '../../constants/valorant.js';
import { ApiError } from '../../utils/ApiError.js';

function dedupe(arr = []) {
  return [...new Set(arr)];
}

export async function getMyProfile(userId) {
  const profile = await PlayerProfile.findOne({ user: userId }).populate(
    'user',
    'username avatarUrl lastSeenAt'
  );
  return profile ? profile.toSafeJSON() : null;
}

export async function upsertMyProfile(userId, payload) {
  const rankTier = getRankTier(payload.rank);
  const mainAgents = dedupe(payload.mainAgents).slice(0, 3);
  const secondaryRoles = dedupe(payload.secondaryRoles)
    .filter((role) => role !== payload.primaryRole)
    .slice(0, 2);
  const preferredModes = dedupe(payload.preferredModes);
  const languages = dedupe(payload.languages).slice(0, 5);
  const availability = dedupe(payload.availability);

  const profile = await PlayerProfile.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        user: userId,
        riotId: payload.riotId,
        trackerUrl: payload.trackerUrl || '',
        server: payload.server,
        rank: payload.rank,
        rankTier,
        peakRank: payload.peakRank || '',
        primaryRole: payload.primaryRole,
        secondaryRoles,
        mainAgents,
        playstyle: payload.playstyle,
        preferredModes: preferredModes.length ? preferredModes : ['Competitive'],
        hasMic: payload.hasMic,
        languages: languages.length ? languages : ['English'],
        availability,
        lookingForParty: payload.lookingForParty,
        bio: payload.bio || '',
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).populate('user', 'username avatarUrl lastSeenAt');

  return profile.toSafeJSON();
}

export async function getProfileByUserId(userId) {
  const profile = await PlayerProfile.findOne({ user: userId }).populate(
    'user',
    'username avatarUrl lastSeenAt'
  );

  if (!profile) {
    throw new ApiError(404, 'Player profile not found.');
  }

  return profile.toSafeJSON();
}
