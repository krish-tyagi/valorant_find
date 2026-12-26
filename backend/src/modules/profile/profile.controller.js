import { getMyProfile, getProfileByUserId, upsertMyProfile } from './profile.service.js';

export async function getMeProfile(req, res, next) {
  try {
    const profile = await getMyProfile(req.user._id);
    res.status(200).json({
      success: true,
      data: { profile },
    });
  } catch (err) {
    next(err);
  }
}

export async function saveMeProfile(req, res, next) {
  try {
    const profile = await upsertMyProfile(req.user._id, req.validated.body);
    res.status(200).json({
      success: true,
      message: 'Player profile saved successfully.',
      data: { profile },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPlayerProfile(req, res, next) {
  try {
    const profile = await getProfileByUserId(req.validated.params.userId);
    res.status(200).json({
      success: true,
      data: { profile },
    });
  } catch (err) {
    next(err);
  }
}
