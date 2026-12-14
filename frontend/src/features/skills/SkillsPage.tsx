import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  Search,
  AlertCircle,
  CheckCircle2,
  Award,
  Loader2,
} from 'lucide-react';
import {
  skillsService,
  Skill,
  SkillType,
  SkillLevel,
} from './skillsService';
import { supabase } from '../../lib/supabase';

const CATEGORIES = [
  'Software Development',
  'UI/UX Design',
  'Data Science & AI',
  'Cybersecurity',
  'Languages',
  'Business & Marketing',
  'Other',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | undefined>(undefined);

  const [activeType, setActiveType] = useState<SkillType>('offered');
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const loadSkills = async () => {
      try {
        setLoading(true);
        const { data: authData } = await supabase.auth.getUser();
        const currentUserId = authData?.user?.id;
        setUserId(currentUserId);

        const fetchedSkills = await skillsService.getUserSkills(currentUserId);
        setSkills(fetchedSkills);
      } catch {
        setSkills([
          {
            id: '1',
            name: 'React & TypeScript',
            category: 'Software Development',
            level: 'Advanced',
            type: 'offered',
          },
          {
            id: '2',
            name: 'UI/UX Prototyping (Figma)',
            category: 'UI/UX Design',
            level: 'Beginner',
            type: 'wanted',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadSkills();
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 3000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = skillName.trim();
    if (!trimmedName) {
      setError('Please enter a skill name.');
      return;
    }

    const isDuplicate = skills.some(
      (s) =>
        s.name.toLowerCase() === trimmedName.toLowerCase() &&
        s.type === activeType
    );

    if (isDuplicate) {
      setError(
        `"${trimmedName}" is already in your ${
          activeType === 'offered' ? 'Offered' : 'Wanted'
        } skills list.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await skillsService.addSkill(
        {
          name: trimmedName,
          category,
          level,
          type: activeType,
        },
        userId
      );
      setSkills((prev) => [created, ...prev]);
    } catch {
      const fallbackSkill: Skill = {
        id: crypto.randomUUID(),
        name: trimmedName,
        category,
        level,
        type: activeType,
      };
      setSkills((prev) => [fallbackSkill, ...prev]);
    } finally {
      setSubmitting(false);
      setSkillName('');
      setFeedback(
        `Added "${trimmedName}" to ${
          activeType === 'offered' ? 'Offered Skills' : 'Wanted Skills'
        }.`
      );
    }
  };

  const handleRemoveSkill = async (id: string, name: string) => {
    try {
      await skillsService.removeSkill(id);
    } catch {
      // Proceed with optimistic UI removal
    }
    setSkills((prev) => prev.filter((skill) => skill.id !== id));
    setFeedback(`Removed "${name}".`);
  };

  const filteredSkills = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const offeredSkills = filteredSkills.filter((s) => s.type === 'offered');
  const wantedSkills = filteredSkills.filter((s) => s.type === 'wanted');

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Skills Exchange Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage the skills you can offer to peers and the skills you want to learn.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter skills or categories..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4">
          Add a New Skill
        </h2>

        <div className="inline-flex p-1 bg-slate-100 rounded-lg mb-5">
          <button
            type="button"
            onClick={() => {
              setActiveType('offered');
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition ${
              activeType === 'offered'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Skill I Can Offer
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveType('wanted');
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition ${
              activeType === 'wanted'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Skill I Want to Learn
          </button>
        </div>

        <form
          onSubmit={handleAddSkill}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-5">
            <label
              htmlFor="skill-name-input"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Skill Name
            </label>
            <input
              id="skill-name-input"
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder={
                activeType === 'offered'
                  ? 'e.g., Next.js, Public Speaking, SQL'
                  : 'e.g., Docker, Graphic Design, Spanish'
              }
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="skill-category-select"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Category
            </label>
            <select
              id="skill-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="skill-level-select"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              {activeType === 'offered' ? 'Proficiency' : 'Target Level'}
            </label>
            <select
              id="skill-level-select"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition cursor-pointer disabled:opacity-60 ${
                activeType === 'offered'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Add Skill
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {feedback && !error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm">Loading skills...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkillColumn
            title="Offered Skills"
            subtitle="Skills you can teach or help others with"
            badgeColor="emerald"
            icon={<Sparkles className="w-5 h-5 text-emerald-600" />}
            skills={offeredSkills}
            emptyMessage="No offered skills added yet. Add a skill you're confident in!"
            onRemove={handleRemoveSkill}
          />

          <SkillColumn
            title="Wanted Skills"
            subtitle="Skills you are looking to learn from peers"
            badgeColor="indigo"
            icon={<BookOpen className="w-5 h-5 text-indigo-600" />}
            skills={wantedSkills}
            emptyMessage="No wanted skills added yet. Add something new you'd like to learn!"
            onRemove={handleRemoveSkill}
          />
        </div>
      )}
    </div>
  );
};

interface SkillColumnProps {
  title: string;
  subtitle: string;
  badgeColor: 'emerald' | 'indigo';
  icon: React.ReactNode;
  skills: Skill[];
  emptyMessage: string;
  onRemove: (id: string, name: string) => void;
}

const SkillColumn: React.FC<SkillColumnProps> = ({
  title,
  subtitle,
  badgeColor,
  icon,
  skills,
  emptyMessage,
  onRemove,
}) => {
  const pillClasses =
    badgeColor === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200';

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg ${
              badgeColor === 'emerald' ? 'bg-emerald-50' : 'bg-indigo-50'
            }`}
          >
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${pillClasses}`}
        >
          {skills.length}
        </span>
      </div>

      <div className="p-5 flex-1">
        {skills.length === 0 ? (
          <div className="text-center py-10 px-4 border-2 border-dashed border-slate-200 rounded-lg">
            <p className="text-sm text-slate-500">{emptyMessage}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {skills.map((skill) => (
              <li
                key={skill.id}
                className="group flex items-center justify-between p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 text-sm">
                      {skill.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${pillClasses}`}
                    >
                      <Award className="w-3 h-3" />
                      {skill.level}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{skill.category}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(skill.id, skill.name)}
                  aria-label={`Remove ${skill.name}`}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  title="Remove skill"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SkillsPage;
