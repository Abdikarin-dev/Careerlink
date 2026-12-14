import React, { useEffect, useState } from 'react';
import {
  createSkill,
  deleteSkill,
  getSkills,
  type Skill,
  type SkillLevel,
  type SkillType,
} from './skillsService';

export const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [type, setType] = useState<SkillType>('offered');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSkills = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSkills();
      setSkills(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSkills();
  }, []);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      const created = await createSkill({
        name: name.trim(),
        category: category.trim() || 'General',
        level,
        type,
      });
      setSkills((prev) => [created, ...prev]);
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create skill');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      setError(null);
      await deleteSkill(id);
      setSkills((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete skill');
    }
  };

  const offeredSkills = skills.filter((s) => s.type === 'offered');
  const wantedSkills = skills.filter((s) => s.type === 'wanted');

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Skills Management</h1>
        <p className="text-sm text-slate-600">Manage the skills you offer and the skills you want to learn.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleAddSkill} className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-5">
        <input
          type="text"
          placeholder="Skill name (e.g. React)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          required
        />
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as SkillLevel)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Expert">Expert</option>
        </select>
        <div className="flex gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as SkillType)}
            className="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
          >
            <option value="offered">Offered</option>
            <option value="wanted">Wanted</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? '...' : 'Add'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Loading skills...</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-800">Offered Skills ({offeredSkills.length})</h2>
            <ul className="space-y-2">
              {offeredSkills.map((skill) => (
                <li key={skill.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <div>
                    <p className="font-medium text-slate-900">{skill.name}</p>
                    <p className="text-xs text-slate-500">
                      {skill.category} · {skill.level}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSkill(skill.id)}
                    className="text-xs font-medium text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </li>
              ))}
              {offeredSkills.length === 0 && <li className="text-sm text-slate-400">No offered skills yet.</li>}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-800">Wanted Skills ({wantedSkills.length})</h2>
            <ul className="space-y-2">
              {wantedSkills.map((skill) => (
                <li key={skill.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <div>
                    <p className="font-medium text-slate-900">{skill.name}</p>
                    <p className="text-xs text-slate-500">
                      {skill.category} · {skill.level}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSkill(skill.id)}
                    className="text-xs font-medium text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </li>
              ))}
              {wantedSkills.length === 0 && <li className="text-sm text-slate-400">No wanted skills yet.</li>}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};

export default SkillsPage;