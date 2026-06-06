import { useState } from "react";
import { useApp } from "../store/AppContext";
import type { HabitTemplate, RoutineType } from "../types";

const META: Record<RoutineType, { glyph: string; title: string }> = {
  morning: { glyph: "☀", title: "Morning ritual" },
  evening: { glyph: "☾", title: "Evening ritual" },
};

export function RoutinesPage() {
  const { state } = useApp();

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Routines</h1>
        <p className="page-sub">
          Shape the rituals that appear on every day. Edits apply going forward;
          your history stays intact.
        </p>
      </div>

      {(["morning", "evening"] as RoutineType[]).map((type) => (
        <RoutineManager key={type} type={type} templates={state.templates} />
      ))}
    </div>
  );
}

function RoutineManager({
  type,
  templates,
}: {
  type: RoutineType;
  templates: HabitTemplate[];
}) {
  const meta = META[type];
  const active = templates
    .filter((t) => t.type === type && !t.archived)
    .sort((a, b) => a.order - b.order);
  const archived = templates.filter((t) => t.type === type && t.archived);

  return (
    <section className="manage-section">
      <div className="section-head">
        <h2 className="section-title">
          {meta.glyph} {meta.title}
        </h2>
        <span className="section-note">{active.length} active</span>
      </div>

      <div className="card manage-card">
        {active.length === 0 ? (
          <p className="empty">No habits yet — add your first below.</p>
        ) : (
          active.map((t, i) => (
            <ManageRow
              key={t.id}
              template={t}
              isFirst={i === 0}
              isLast={i === active.length - 1}
            />
          ))
        )}
      </div>

      <AddTemplate type={type} />

      {archived.length > 0 && (
        <details style={{ marginTop: 14 }}>
          <summary
            style={{
              cursor: "pointer",
              color: "var(--ink-faint)",
              fontSize: "0.84rem",
              padding: "4px 0",
            }}
          >
            {archived.length} archived
          </summary>
          <div className="card manage-card" style={{ marginTop: 10 }}>
            {archived.map((t) => (
              <ArchivedRow key={t.id} template={t} />
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

function ManageRow({
  template,
  isFirst,
  isLast,
}: {
  template: HabitTemplate;
  isFirst: boolean;
  isLast: boolean;
}) {
  const { dispatch } = useApp();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(template.title);
  const [desc, setDesc] = useState(template.description);

  const save = () => {
    if (title.trim()) {
      dispatch({
        kind: "updateTemplate",
        id: template.id,
        patch: { title, description: desc },
      });
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="manage-row">
        <div className="edit-stack">
          <input
            className="input"
            value={title}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Habit name"
          />
          <textarea
            className="input"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Why it matters / how to do it"
          />
          <div className="edit-row-actions">
            <button className="btn btn-primary btn-sm" onClick={save}>
              Save
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setTitle(template.title);
                setDesc(template.description);
                setEditing(false);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-row">
      <div className="manage-order">
        <button
          className="order-btn"
          aria-label="Move up"
          disabled={isFirst}
          onClick={() =>
            dispatch({ kind: "moveTemplate", id: template.id, direction: "up" })
          }
        >
          ▲
        </button>
        <button
          className="order-btn"
          aria-label="Move down"
          disabled={isLast}
          onClick={() =>
            dispatch({
              kind: "moveTemplate",
              id: template.id,
              direction: "down",
            })
          }
        >
          ▼
        </button>
      </div>
      <div className="manage-body">
        <div className="manage-title">{template.title}</div>
        <div className="manage-desc">{template.description}</div>
      </div>
      <div className="manage-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => dispatch({ kind: "archiveTemplate", id: template.id })}
        >
          Archive
        </button>
      </div>
    </div>
  );
}

function ArchivedRow({ template }: { template: HabitTemplate }) {
  const { dispatch } = useApp();
  return (
    <div className="manage-row archived">
      <div className="manage-body">
        <div className="manage-title">{template.title}</div>
        <div className="manage-desc">{template.description}</div>
      </div>
      <div className="manage-actions">
        <button
          className="btn btn-sm"
          onClick={() => dispatch({ kind: "restoreTemplate", id: template.id })}
        >
          Restore
        </button>
      </div>
    </div>
  );
}

function AddTemplate({ type }: { type: RoutineType }) {
  const { dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const add = () => {
    if (!title.trim()) return;
    dispatch({
      kind: "addTemplate",
      type,
      title,
      description: desc,
    });
    setTitle("");
    setDesc("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        className="btn btn-sm"
        style={{ marginTop: 12 }}
        onClick={() => setOpen(true)}
      >
        ＋ Add a {type} habit
      </button>
    );
  }

  return (
    <div className="card manage-card" style={{ marginTop: 12, padding: 18 }}>
      <div className="edit-stack">
        <input
          className="input"
          autoFocus
          placeholder="Habit name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <textarea
          className="input"
          placeholder="Why it matters / how to do it (optional)"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <div className="edit-row-actions">
          <button className="btn btn-primary btn-sm" onClick={add}>
            Add habit
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setTitle("");
              setDesc("");
              setOpen(false);
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
