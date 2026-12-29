import { useState } from 'react';

export default function TaskItem({ task, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [saving, setSaving] = useState(false);

  async function saveEdit(event) {
    event.preventDefault();
    if (!draft.trim() || saving) return;
    setSaving(true);
    try {
      if (await onUpdate(task.id, draft)) setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="task-item">
      {editing ? (
        <form className="edit-form" onSubmit={saveEdit}>
          <input aria-label="Редактировать задачу" value={draft} onChange={event => setDraft(event.target.value)} />
          <button type="submit" disabled={saving}>Сохранить</button>
          <button type="button" className="cancel-button" onClick={() => setEditing(false)}>Отмена</button>
        </form>
      ) : (
        <>
          <span>{task.text}</span>
          <div className="task-actions">
            <button type="button" className="edit-button" onClick={() => { setDraft(task.text); setEditing(true); }}>Редактировать</button>
            <button type="button" className="delete-button" onClick={() => onDelete(task.id)}>Удалить</button>
          </div>
        </>
      )}
    </li>
  );
}