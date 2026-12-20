import { useState } from 'react';
import { Globe, Palmtree, Plus, Trash2, Users, LayoutGrid } from 'lucide-react';
import type { AppSettings, Group, Language, Member } from '../../../shared/types';
import { t } from '../i18n/translations';
import { GROUP_ICONS, GroupIcon, MEMBER_EMOJIS, ORGANIC_COLORS } from './IconBadge';

interface SettingsViewProps {
  members: Member[];
  groups: Group[];
  settings: AppSettings;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onEnableVacation: (note: string) => Promise<void>;
  onOpenResumeVacation: () => void;
  onCreateMember: (data: { name: string; color: string; avatar_emoji: string }) => Promise<void>;
  onUpdateMember: (
    id: number,
    data: { name: string; color: string; avatar_emoji: string }
  ) => Promise<void>;
  onDeleteMember: (id: number) => Promise<void>;
  onCreateGroup: (data: { name: string; icon: string; color: string }) => Promise<void>;
  onUpdateGroup: (id: number, data: { name: string; icon: string; color: string }) => Promise<void>;
  onDeleteGroup: (id: number) => Promise<void>;
}

export function SettingsView({
  members,
  groups,
  settings,
  lang,
  onChangeLang,
  onEnableVacation,
  onOpenResumeVacation,
  onCreateMember,
  onUpdateMember,
  onDeleteMember,
  onCreateGroup,
  onUpdateGroup,
  onDeleteGroup,
}: SettingsViewProps) {
  const dict = t(lang);
  const [vacationNote, setVacationNote] = useState(settings.vacation_note || '');
  const [newMemberName, setNewMemberName] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIcon, setNewGroupIcon] = useState<string>('home');
  const [newGroupColor, setNewGroupColor] = useState<string>(ORGANIC_COLORS[0]);

  const inputStyle = {
    background: 'var(--surface-soft)',
    borderColor: 'var(--border-soft)',
    color: 'var(--ink)',
  };

  return (
    <div className="space-y-5">
      <div className="px-1">
        <h2 className="font-serif-organic text-2xl font-semibold">{dict.settingsTitle}</h2>
      </div>

      {/* Language Toggle */}
      <section className="lazure-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h3 className="font-serif-organic text-xl font-semibold">{dict.languageLabel}</h3>
          </div>

          <div
            className="flex rounded-full border p-1"
            style={{ borderColor: 'var(--border-soft)', background: 'var(--surface-soft)' }}
          >
            {(
              [
                ['en', 'English'],
                ['nl', 'Nederlands'],
              ] as Array<[Language, string]>
            ).map(([code, label]) => (
              <button
                key={code}
                onClick={() => onChangeLang(code)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition"
                style={
                  lang === code
                    ? { background: 'var(--accent)', color: 'var(--accent-contrast)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Vacation Mode */}
      <section className="lazure-card p-5 space-y-3">
        <div className="flex items-start gap-2.5">
          <Palmtree className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <h3 className="font-serif-organic text-xl font-semibold">{dict.vacationTitle}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.vacationDesc}
            </p>
          </div>
        </div>

        {!settings.vacation_mode ? (
          <div className="space-y-2.5 pt-1">
            <input
              type="text"
              value={vacationNote}
              onChange={(e) => setVacationNote(e.target.value)}
              placeholder={dict.vacationNotePlaceholder}
              className="w-full px-3.5 py-2 rounded-2xl border text-sm focus:outline-none"
              style={inputStyle}
            />
            <button
              onClick={() => onEnableVacation(vacationNote)}
              className="btn-organic px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {dict.vacationTurnOn}
            </button>
          </div>
        ) : (
          <div className="pt-1">
            <button
              onClick={onOpenResumeVacation}
              className="btn-organic px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {dict.vacationTurnOff}
            </button>
          </div>
        )}
      </section>

      {/* Household Members */}
      <section className="lazure-card p-5 space-y-3.5">
        <div className="flex items-start gap-2.5">
          <Users className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <h3 className="font-serif-organic text-xl font-semibold">{dict.membersSection}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.membersHint}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {members.map((m) => (
            <MemberEditorRow
              key={m.id}
              member={m}
              canDelete={members.length > 1}
              onSave={(data) => onUpdateMember(m.id, data)}
              onDelete={() => onDeleteMember(m.id)}
              saveLabel={dict.saveChanges}
            />
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newMemberName.trim()) return;
            await onCreateMember({
              name: newMemberName.trim(),
              color: ORGANIC_COLORS[members.length % ORGANIC_COLORS.length],
              avatar_emoji: MEMBER_EMOJIS[members.length % MEMBER_EMOJIS.length],
            });
            setNewMemberName('');
          }}
          className="flex gap-2 pt-1"
        >
          <input
            type="text"
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            placeholder={dict.memberNamePlaceholder}
            className="flex-1 px-3.5 py-2 rounded-2xl border text-sm focus:outline-none"
            style={inputStyle}
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            style={{
              background: 'var(--accent-soft)',
              borderColor: 'var(--border-soft)',
              color: 'var(--accent)',
            }}
          >
            <Plus className="w-4 h-4" />
            {dict.addMember}
          </button>
        </form>
      </section>

      {/* Spaces / Groups */}
      <section className="lazure-card p-5 space-y-3.5">
        <div className="flex items-start gap-2.5">
          <LayoutGrid className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <h3 className="font-serif-organic text-xl font-semibold">{dict.groupsSection}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.groupsHint}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {groups.map((g) => (
            <GroupEditorRow
              key={g.id}
              group={g}
              onSave={(data) => onUpdateGroup(g.id, data)}
              onDelete={() => onDeleteGroup(g.id)}
              saveLabel={dict.saveChanges}
            />
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newGroupName.trim()) return;
            await onCreateGroup({
              name: newGroupName.trim(),
              icon: newGroupIcon,
              color: newGroupColor,
            });
            setNewGroupName('');
          }}
          className="space-y-2.5 pt-2 border-t"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={dict.groupNamePlaceholder}
              className="flex-1 px-3.5 py-2 rounded-2xl border text-sm focus:outline-none"
              style={inputStyle}
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              style={{
                background: 'var(--accent-soft)',
                borderColor: 'var(--border-soft)',
                color: 'var(--accent)',
              }}
            >
              <Plus className="w-4 h-4" />
              {dict.addGroup}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {GROUP_ICONS.map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setNewGroupIcon(id)}
                className="p-2 rounded-xl border cursor-pointer transition"
                style={
                  newGroupIcon === id
                    ? {
                        background: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                        borderColor: 'var(--accent)',
                      }
                    : {
                        background: 'var(--surface-soft)',
                        borderColor: 'var(--border-soft)',
                        color: 'var(--ink-muted)',
                      }
                }
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ORGANIC_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewGroupColor(c)}
                className="w-6 h-6 rounded-full cursor-pointer transition-transform"
                style={{
                  backgroundColor: c,
                  transform: newGroupColor === c ? 'scale(1.2)' : 'scale(1)',
                  outline: newGroupColor === c ? '2px solid var(--ink)' : 'none',
                  outlineOffset: '2px',
                }}
              />
            ))}
            <label
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border-soft)',
                color: 'var(--ink-muted)',
              }}
            >
              <input
                type="color"
                value={newGroupColor}
                onChange={(e) => setNewGroupColor(e.target.value)}
                className="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer"
              />
              <span>{dict.customColor}</span>
            </label>
          </div>
        </form>
      </section>
    </div>
  );
}

function MemberEditorRow({
  member,
  canDelete,
  onSave,
  onDelete,
  saveLabel,
}: {
  member: Member;
  canDelete: boolean;
  onSave: (data: { name: string; color: string; avatar_emoji: string }) => Promise<void>;
  onDelete: () => Promise<void>;
  saveLabel: string;
}) {
  const [name, setName] = useState(member.name);
  const [emoji, setEmoji] = useState(member.avatar_emoji);
  const [color, setColor] = useState(member.color);

  const dirty = name !== member.name || emoji !== member.avatar_emoji || color !== member.color;

  return (
    <div
      className="p-3 rounded-2xl border space-y-2"
      style={{ background: 'var(--surface-soft)', borderColor: 'var(--border-soft)' }}
    >
      <div className="flex items-center gap-2">
        <select
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          className="px-2 py-1.5 rounded-xl border text-base"
          style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
        >
          {MEMBER_EMOJIS.map((em) => (
            <option key={em} value={em}>
              {em}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 px-3 py-1.5 rounded-xl border text-sm"
          style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
        />

        {dirty && (
          <button
            onClick={() => onSave({ name, color, avatar_emoji: emoji })}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {saveLabel}
          </button>
        )}

        {canDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
            style={{ color: '#A3483B' }}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {ORGANIC_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            className="w-5 h-5 rounded-full cursor-pointer"
            style={{
              backgroundColor: c,
              outline: color === c ? '2px solid var(--ink)' : 'none',
              outlineOffset: '1.5px',
            }}
          />
        ))}
      </div>
    </div>
  );
}

function GroupEditorRow({
  group,
  onSave,
  onDelete,
  saveLabel,
}: {
  group: Group;
  onSave: (data: { name: string; icon: string; color: string }) => Promise<void>;
  onDelete: () => Promise<void>;
  saveLabel: string;
}) {
  const [name, setName] = useState(group.name);
  const [color, setColor] = useState(group.color);
  const dirty = name !== group.name || color !== group.color;

  return (
    <div
      className="p-3 rounded-2xl border space-y-2"
      style={{ background: 'var(--surface-soft)', borderColor: 'var(--border-soft)' }}
    >
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${color}28`, color }}
        >
          <GroupIcon name={group.icon} className="w-4 h-4" />
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 px-2.5 py-1 rounded-xl border text-sm min-w-0"
          style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
        />

        {dirty && (
          <button
            onClick={() => onSave({ name, icon: group.icon, color })}
            className="px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {saveLabel}
          </button>
        )}

        <button
          onClick={onDelete}
          className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer shrink-0"
          style={{ color: '#A3483B' }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pl-1">
        {ORGANIC_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setColor(c);
              onSave({ name, icon: group.icon, color: c });
            }}
            className="w-5 h-5 rounded-full cursor-pointer transition-transform hover:scale-110"
            style={{
              backgroundColor: c,
              outline: color.toLowerCase() === c.toLowerCase() ? '2px solid var(--ink)' : 'none',
              outlineOffset: '1.5px',
            }}
          />
        ))}
        <input
          type="color"
          value={color}
          title="Custom color"
          onChange={(e) => {
            const next = e.target.value;
            setColor(next);
            onSave({ name, icon: group.icon, color: next });
          }}
          className="w-6 h-6 rounded-full border-0 p-0 bg-transparent cursor-pointer"
        />
      </div>
    </div>
  );
}
