import type { FrontmatterState } from '../lib/frontmatter'

interface Props {
  value: FrontmatterState
  onChange: (next: FrontmatterState) => void
}

export function FrontmatterForm({ value, onChange }: Props) {
  function set<K extends keyof FrontmatterState>(key: K, v: FrontmatterState[K]) {
    onChange({ ...value, [key]: v })
  }

  return (
    <div className="frontmatter">
      <div className="frontmatter__header">Frontmatter</div>

      <label className="field">
        <span className="field__label">
          title <em>required</em>
        </span>
        <input
          className="field__input"
          value={value.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Starting a logbook"
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span className="field__label">
            date <em>required</em>
          </span>
          <input
            className="field__input"
            type="date"
            value={value.date}
            onChange={(e) => set('date', e.target.value)}
          />
        </label>

        <label className="field field--checkbox">
          <span className="field__label">draft</span>
          <button
            type="button"
            className={`toggle ${value.draft ? 'toggle--on' : ''}`}
            role="switch"
            aria-checked={value.draft}
            onClick={() => set('draft', !value.draft)}
          >
            <span className="toggle__thumb" />
          </button>
        </label>
      </div>

      <label className="field">
        <span className="field__label">summary</span>
        <textarea
          className="field__input field__input--area"
          rows={2}
          value={value.summary}
          onChange={(e) => set('summary', e.target.value)}
          placeholder="One line shown on the index."
        />
      </label>

      <label className="field">
        <span className="field__label">tags</span>
        <input
          className="field__input"
          value={value.tags.join(', ')}
          onChange={(e) =>
            set(
              'tags',
              e.target.value.split(',').map((t) => t.trim()),
            )
          }
          placeholder="security, notes"
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span className="field__label">journey</span>
          <input
            className="field__input"
            value={value.journey}
            onChange={(e) => set('journey', e.target.value)}
            placeholder="Road to OSCP"
          />
        </label>
        <label className="field field--narrow">
          <span className="field__label">part</span>
          <input
            className="field__input"
            value={value.part}
            onChange={(e) => set('part', e.target.value)}
            placeholder="2"
            disabled={!value.journey.trim()}
          />
        </label>
      </div>
    </div>
  )
}
