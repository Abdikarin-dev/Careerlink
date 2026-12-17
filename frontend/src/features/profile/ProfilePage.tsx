import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { Avatar } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { getProfile, updateProfile, type UserProfile } from './profileService';

export const ProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    id: 'current-user',
    email: '',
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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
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
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const updated = await updateProfile({
        full_name: profile.full_name.trim(),
        major: (profile.major ?? '').trim(),
        bio: (profile.bio ?? '').trim(),
      });
      setProfile(updated);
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
          <Avatar name={profile.full_name} src={profile.avatar_url} size="xl" className="profile-avatar" />
          <div className="profile-hero-text">
            <h2>{profile.full_name || 'Your name'}</h2>
            <p className="profile-hero-meta">
              {profile.major || 'Add your major'}
              {profile.email && <> · {profile.email}</>}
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
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-intro">
            <h3>About you</h3>
            <p>Your goals and what you would like to learn or teach.</p>
          </div>
          <div className="form-section-fields">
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
    </section>
  );
};

export default ProfilePage;
