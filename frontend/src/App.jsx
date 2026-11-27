import { useEffect, useState } from "react";

const api = "/api/equipment";
const emptyForm = { name: "", category: "", room: "", status: "" };
const fields = [
  ["name", "Ad"],
  ["category", "Kateqoriya"],
  ["room", "Otaq"],
  ["status", "Vəziyyət"],
];

export default function App() {
  const [equipment, setEquipment] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadEquipment() {
      try {
        const response = await fetch(api);
        if (!response.ok) throw new Error();
        setEquipment(await response.json());
      } catch {
        setError("Avadanlıq siyahısını yükləmək mümkün olmadı.");
      }
    }

    loadEquipment();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEditing(item) {
    const { id, name, category, room, status } = item;
    setEditingId(id);
    setForm({ name, category, room, status });
    setError("");
  }

  async function saveEquipment(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const isEditing = editingId !== null;
      const response = await fetch(isEditing ? `${api}/${editingId}` : api, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) throw new Error();

      const savedItem = await response.json();
      setEquipment((current) =>
        isEditing
          ? current.map((item) => (item.id === savedItem.id ? savedItem : item))
          : [...current, savedItem]
      );
      resetForm();
    } catch {
      setError("Avadanlığı saxlamaq mümkün olmadı.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteEquipment(item) {
    if (!window.confirm(`“${item.name}” silinsin?`)) return;

    setError("");
    setBusy(true);

    try {
      const response = await fetch(`${api}/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();

      setEquipment((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) resetForm();
    } catch {
      setError("Avadanlığı silmək mümkün olmadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Laboratoriya avadanlıqları</h1>

      <form onSubmit={saveEquipment}>
        <fieldset disabled={busy || equipment === null}>
          {fields.map(([name, label]) => (
            <label key={name}>
              {label}{" "}
              <input
                name={name}
                value={form[name]}
                onChange={(event) =>
                  setForm({ ...form, [name]: event.target.value })
                }
                required
              />{" "}
            </label>
          ))}

          <button type="submit">
            {editingId === null ? "Əlavə et" : "Dəyişikliyi saxla"}
          </button>{" "}
          {editingId !== null && (
            <button type="button" onClick={resetForm}>Ləğv et</button>
          )}
        </fieldset>
      </form>

      {error && <p role="alert">{error}</p>}
      {!error && equipment === null && <p>Yüklənir...</p>}
      {equipment?.length === 0 && <p>Siyahı boşdur.</p>}

      <ul>
        {equipment?.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> — {item.category} — {item.room} —{" "}
            {item.status}{" "}
            <button type="button" disabled={busy} onClick={() => startEditing(item)}>
              Dəyiş
            </button>{" "}
            <button type="button" disabled={busy} onClick={() => deleteEquipment(item)}>
              Sil
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
