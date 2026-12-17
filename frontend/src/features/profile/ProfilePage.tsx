import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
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
        <div>
          <label htmlFor="full_name" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Full Name
          </label>
          <input
            id="full_name"
            type="text"
            value={profile.full_name ?? ''}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label htmlFor="major" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Major / Field of Study
          </label>
          <input
            id="major"
            type="text"
            value={profile.major ?? ''}
            onChange={(e) => setProfile({ ...profile, major: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label htmlFor="bio" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Bio & Mentorship Goals
          </label>
          <textarea
            id="bio"
            rows={4}
            value={profile.bio ?? ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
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
