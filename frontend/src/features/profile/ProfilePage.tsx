import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { Avatar } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { useAuth } from '../../hooks/useAuth';
import { useLayoutContext } from '../../layouts/layoutContext';
import { ReviewsCard } from './ReviewsCard';
import { getProfile, updateProfile, type UserProfile } from './profileService';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const authEmail = user?.email ?? '';
  const layout = useLayoutContext();

  const [profile, setProfile] = useState<UserProfile>({
    id: userId ?? 'current-user',
    email: authEmail,
    username: null,
    avatar_url: null,
    year_of_study: null,
    availability: null,
    created_at: '',
    updated_at: '',
    full_name: '',
    major: '',
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProfile(userId, user?.email ?? undefined)
      .then((data) => {
        if (active) {
          setProfile(data);
          setAvatarError(false);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [userId, user?.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const targetUserId = userId ?? profile.id;
      const updated = await updateProfile(targetUserId, {
        full_name: profile.full_name.trim(),
        username: (profile.username ?? '').trim() || null,
        avatar_url: (profile.avatar_url ?? '').trim() || null,
        major: (profile.major ?? '').trim(),
        year_of_study: profile.year_of_study,
        availability: (profile.availability ?? '').trim() || null,
        bio: (profile.bio ?? '').trim(),
      });
      setProfile({ ...updated, email: authEmail || updated.email });
      setAvatarError(false);
      layout?.refreshProfile();
      setStatusMessage('Profile saved successfully.');
    } catch {
      setStatusMessage('Could not save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading label="Loading profile..." />;
  }

  const displayEmail = authEmail || profile.email;
  const saveFailed = statusMessage?.startsWith('Could not') ?? false;
  const memberSince = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : null;

  return (
    <section className="page page-narrow">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Manage your student details so peers can find you for skill exchange and mentorship.</p>
        </div>
      </div>

      <div className="profile-hero card card-flush">
        <div className="profile-cover" aria-hidden="true" />
        <div className="profile-hero-body">
          <Avatar
            name={profile.full_name}
            src={avatarError ? null : profile.avatar_url}
            size="xl"
            className="profile-avatar"
          />
          <div className="profile-hero-text">
            <h2>{profile.full_name || 'Your name'}</h2>
            <p className="profile-hero-meta">
              {profile.major || 'Add your major'}
              {profile.username && <> · @{profile.username}</>}
              {displayEmail && <> · {displayEmail}</>}
              {memberSince && <> · Member since {memberSince}</>}
            </p>
            {profile.bio ? (
              <p className="profile-bio">{profile.bio}</p>
            ) : (
              <p className="profile-bio profile-bio-empty">
                Add a short bio so peers know what you are working on.
              </p>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card form-card">
        <div className="form-section">
          <div className="form-section-intro">
            <h3>Basic information</h3>
            <p>Shown on your match cards and requests.</p>
          </div>
          <div className="form-section-fields">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {profile.avatar_url && !avatarError ? (
                <span className="avatar avatar-lg" style={{ flexShrink: 0 }}>
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || 'Profile avatar'}
                    onError={() => setAvatarError(true)}
                  />
                </span>
              ) : (
                <Avatar name={profile.full_name} size="lg" />
              )}
              <div className="field" style={{ flex: 1 }}>
                <label htmlFor="avatar_url">Avatar URL</label>
                <input
                  id="avatar_url"
                  type="url"
                  value={profile.avatar_url ?? ''}
                  onChange={(e) => {
                    setAvatarError(false);
                    setProfile({ ...profile, avatar_url: e.target.value });
                  }}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={displayEmail}
                readOnly
                disabled
                aria-readonly="true"
              />
            </div>

            <div className="field">
              <label htmlFor="full_name">Full name</label>
              <input
                id="full_name"
                type="text"
                value={profile.full_name ?? ''}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={profile.username ?? ''}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                placeholder="e.g. ali_dev"
              />
            </div>

            <div className="field">
              <label htmlFor="major">Major / field of study</label>
              <input
                id="major"
                type="text"
                value={profile.major ?? ''}
                onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                placeholder="e.g. Software Engineering"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="year_of_study">Year of study</label>
              <select
                id="year_of_study"
                value={profile.year_of_study ?? ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    year_of_study: e.target.value === '' ? null : e.target.value,
                  })
                }
              >
                <option value="">Select year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">Graduate / Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-intro">
            <h3>About you</h3>
            <p>Your goals and what you would like to learn or teach.</p>
          </div>
          <div className="form-section-fields">
            <div className="field">
              <label htmlFor="availability">Availability</label>
              <input
                id="availability"
                type="text"
                value={profile.availability ?? ''}
                onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
                placeholder="e.g. Weekdays 18:00–21:00"
              />
            </div>

            <div className="field">
              <label htmlFor="bio">Bio and mentorship goals</label>
              <textarea
                id="bio"
                rows={5}
                value={profile.bio ?? ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                placeholder="I'm a second-year student who can help with React and wants to get better at Python..."
              />
            </div>
          </div>
        </div>

        <div className="form-footer">
          {statusMessage ? (
            <p className={saveFailed ? 'form-status form-status-error' : 'form-status form-status-success'} role="status">
              <Icon name={saveFailed ? 'x' : 'check'} size={16} />
              {statusMessage}
            </p>
          ) : (
            <span />
          )}
          <Button type="submit" isLoading={saving} icon="check">
            Save profile
          </Button>
        </div>
      </form>

      {userId && <ReviewsCard userId={userId} />}
    </section>
  );
};

export default ProfilePage;
