import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { getProfile, updateProfile, type UserProfile } from './profileService';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontWeight: 600,
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  boxSizing: 'border-box',
};

const avatarPreviewStyle: React.CSSProperties = {
  width: '56px',
  height: '56px',
  borderRadius: '9999px',
  border: '1px solid #cbd5e1',
  flexShrink: 0,
};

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
  const [avatarError, setAvatarError] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProfile()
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
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const updated = await updateProfile({
        full_name: profile.full_name.trim(),
        username: (profile.username ?? '').trim() || null,
        avatar_url: (profile.avatar_url ?? '').trim() || null,
        major: (profile.major ?? '').trim(),
        year_of_study: profile.year_of_study,
        availability: (profile.availability ?? '').trim() || null,
        bio: (profile.bio ?? '').trim(),
      });
      setProfile(updated);
      setAvatarError(false);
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

  return (
    <section style={{ maxWidth: '680px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: '8px', color: '#0f172a' }}>My Profile</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>
        Manage your student details so peers can find you for skill exchange and mentorship.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        {/* Avatar URL + Live Preview */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {profile.avatar_url && !avatarError ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || 'Profile avatar'}
              style={{ ...avatarPreviewStyle, objectFit: 'cover' }}
              onError={() => setAvatarError(true)}
            />
          ) : (
            <div
              style={{
                ...avatarPreviewStyle,
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.95rem',
                fontWeight: 600,
              }}
            >
              {(profile.full_name || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div style={{ flex: 1 }}>
            <label htmlFor="avatar_url" style={labelStyle}>
              Avatar URL
            </label>
            <input
              id="avatar_url"
              type="url"
              value={profile.avatar_url ?? ''}
              onChange={(e) => {
                setAvatarError(false);
                setProfile({ ...profile, avatar_url: e.target.value });
              }}
              placeholder="https://example.com/photo.jpg"
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label htmlFor="full_name" style={labelStyle}>
            Full Name
          </label>
          <input
            id="full_name"
            type="text"
            value={profile.full_name ?? ''}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
            required
            style={inputStyle}
          />
        </div>

        {/* Username */}
        <div>
          <label htmlFor="username" style={labelStyle}>
            Username
          </label>
          <input
            id="username"
            type="text"
            value={profile.username ?? ''}
            onChange={(e) => setProfile({ ...profile, username: e.target.value })}
            placeholder="e.g. ali_dev"
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="major" style={labelStyle}>
            Major / Field of Study
          </label>
          <input
            id="major"
            type="text"
            value={profile.major ?? ''}
            onChange={(e) => setProfile({ ...profile, major: e.target.value })}
            required
            style={inputStyle}
          />
        </div>

        {/* Year of Study */}
        <div>
          <label htmlFor="year_of_study" style={labelStyle}>
            Year of Study
          </label>
          <select
            id="year_of_study"
            value={profile.year_of_study ?? ''}
            onChange={(e) =>
              setProfile({
                ...profile,
                year_of_study: e.target.value === '' ? null : e.target.value,
              })
            }
            style={{ ...inputStyle, backgroundColor: '#ffffff' }}
          >
            <option value="">Select year</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
            <option value="5">Graduate / Other</option>
          </select>
        </div>

        {/* Availability */}
        <div>
          <label htmlFor="availability" style={labelStyle}>
            Availability
          </label>
          <input
            id="availability"
            type="text"
            value={profile.availability ?? ''}
            onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
            placeholder="e.g. Weekdays 18:00–21:00"
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="bio" style={labelStyle}>
            Bio & Mentorship Goals
          </label>
          <textarea
            id="bio"
            rows={4}
            value={profile.bio ?? ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        {statusMessage && (
          <p style={{ margin: 0, color: '#15803d', fontWeight: 500 }}>{statusMessage}</p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <Button type="submit" isLoading={saving}>
            Save Profile
          </Button>
        </div>
      </form>
    </section>
  );
};

export default ProfilePage;
