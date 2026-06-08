import React, { useState } from 'react';

const OBJECT_TYPES = [
  {
    id: 'cube',
    name: 'Cube',
    desc: 'A simple box geometry',
    icon: '⬜',
  },
  {
    id: 'sphere',
    name: 'Sphere',
    desc: 'A smooth round ball',
    icon: '⚪',
  },
  {
    id: 'custom-chair',
    name: 'Lounge Chair',
    desc: 'Low-poly furniture model',
    icon: '🪑',
  },
  {
    id: 'custom-table',
    name: 'Coffee Table',
    desc: 'Minimal flat surface',
    icon: '🗄️',
  },
  {
    id: 'custom-lamp',
    name: 'Floor Lamp',
    desc: 'Tall standing light fixture',
    icon: '💡',
  },
];

export default function AddObjectModal({ onClose, onAdd }) {
  const [selected, setSelected] = useState('cube');

  const handleAdd = () => {
    onAdd(selected);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Add Object</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="modal-options">
          {OBJECT_TYPES.map((obj) => (
            <label
              key={obj.id}
              className={`modal-option ${selected === obj.id ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="objectType"
                value={obj.id}
                checked={selected === obj.id}
                onChange={() => setSelected(obj.id)}
              />
              <span className="modal-option-icon">{obj.icon}</span>
              <span className="modal-option-label">
                <div className="modal-option-name">{obj.name}</div>
                <div className="modal-option-desc">{obj.desc}</div>
              </span>
            </label>
          ))}
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleAdd}>
            ＋ Add to Scene
          </button>
        </div>
      </div>
    </div>
  );
}
