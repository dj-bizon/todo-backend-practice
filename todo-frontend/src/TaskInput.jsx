export default function TaskInput({ taskText, onTextChange, onAdd }) {
  return (
    <form className="task-form" onSubmit={onAdd}>
      <input
        type="text"
        placeholder="Введите задачу"
        aria-label="Новая задача"
        value={taskText}
        onChange={event => onTextChange(event.target.value)}
      />
      <button type="submit">Добавить</button>
    </form>
  )
}