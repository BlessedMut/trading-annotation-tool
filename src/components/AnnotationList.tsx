import React, { useState } from 'react';
import { AnnotationSet } from '../types';
import './AnnotationList.css';

interface AnnotationListProps {
  annotations: AnnotationSet[];
  onUpdate: (id: string, updated: AnnotationSet) => void;
  onDelete: (id: string) => void;
  selectedAnnotation: AnnotationSet | null;
  onSelect: (annotation: AnnotationSet | null) => void;
}

const AnnotationList: React.FC<AnnotationListProps> = ({
  annotations,
  onUpdate,
  onDelete,
  selectedAnnotation,
  onSelect,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<AnnotationSet | null>(null);

  const startEdit = (annotation: AnnotationSet) => {
    setEditingId(annotation.id);
    setEditForm({ ...annotation });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const saveEdit = () => {
    if (editForm && editingId) {
      onUpdate(editingId, editForm);
      setEditingId(null);
      setEditForm(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this annotation?')) {
      onDelete(id);
    }
  };

  const calculateRR = (annotation: AnnotationSet) => {
    const profit = Math.abs(annotation.takeProfitPrice - annotation.entryPrice);
    const risk = Math.abs(annotation.entryPrice - annotation.stopLossPrice);
    return (profit / risk).toFixed(2);
  };

  const calculatePips = (annotation: AnnotationSet, type: 'profit' | 'risk') => {
    if (type === 'profit') {
      return Math.abs(annotation.takeProfitPrice - annotation.entryPrice).toFixed(2);
    }
    return Math.abs(annotation.entryPrice - annotation.stopLossPrice).toFixed(2);
  };

  return (
    <div className="annotation-list">
      <div className="annotation-list-header">
        <h3>Annotations ({annotations.length})</h3>
      </div>
      <div className="annotations-container">
        {annotations.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 11L12 14L22 4"
                stroke="#5E6673"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"
                stroke="#5E6673"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p>No annotations yet</p>
            <p className="empty-state-hint">Click "Add Annotation" to get started</p>
          </div>
        ) : (
          annotations.map((annotation, index) => (
            <div
              key={annotation.id}
              className={`annotation-card ${selectedAnnotation?.id === annotation.id ? 'selected' : ''}`}
              onClick={() => onSelect(annotation)}
            >
              {editingId === annotation.id && editForm ? (
                <div className="edit-form" onClick={(e) => e.stopPropagation()}>
                  <div className="edit-header">
                    <h4>Edit Entry #{index + 1}</h4>
                    <div className="edit-actions">
                      <button className="save-btn" onClick={saveEdit}>
                        Save
                      </button>
                      <button className="cancel-btn" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </div>
                  </div>
                  <div className="edit-fields">
                    <div className="field">
                      <label>Entry Price</label>
                      <input
                        type="number"
                        step="0.00001"
                        value={editForm.entryPrice}
                        onChange={(e) =>
                          setEditForm({ ...editForm, entryPrice: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Take Profit</label>
                      <input
                        type="number"
                        step="0.00001"
                        value={editForm.takeProfitPrice}
                        onChange={(e) =>
                          setEditForm({ ...editForm, takeProfitPrice: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Stop Loss</label>
                      <input
                        type="number"
                        step="0.00001"
                        value={editForm.stopLossPrice}
                        onChange={(e) =>
                          setEditForm({ ...editForm, stopLossPrice: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Direction</label>
                      <select
                        value={editForm.direction}
                        onChange={(e) =>
                          setEditForm({ ...editForm, direction: e.target.value as 'long' | 'short' })
                        }
                      >
                        <option value="long">Long</option>
                        <option value="short">Short</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="annotation-header">
                    <h4>Entry #{index + 1}</h4>
                    <span className={`direction-badge ${annotation.direction}`}>
                      {annotation.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className="annotation-details">
                    <div className="detail-row">
                      <span className="label">Time:</span>
                      <span className="value">{new Date(annotation.entryTime).toLocaleString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Entry:</span>
                      <span className="value entry">{annotation.entryPrice.toFixed(5)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Take Profit:</span>
                      <span className="value profit">{annotation.takeProfitPrice.toFixed(5)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Stop Loss:</span>
                      <span className="value loss">{annotation.stopLossPrice.toFixed(5)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">R:R Ratio:</span>
                      <span className="value rr">1:{calculateRR(annotation)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Profit Pips:</span>
                      <span className="value">{calculatePips(annotation, 'profit')}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Risk Pips:</span>
                      <span className="value">{calculatePips(annotation, 'risk')}</span>
                    </div>
                  </div>
                  <div className="annotation-actions" onClick={(e) => e.stopPropagation()}>
                    <button className="edit-action" onClick={() => startEdit(annotation)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Edit
                    </button>
                    <button className="delete-action" onClick={() => handleDelete(annotation.id)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M3 6H5H21"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AnnotationList;
