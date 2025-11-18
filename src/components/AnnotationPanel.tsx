import React, { useState, useEffect } from 'react';
import { AnnotationSet } from '../types';
import './AnnotationPanel.css';

interface AnnotationPanelProps {
  annotation: AnnotationSet | null;
  onUpdate: (id: string, updated: AnnotationSet) => void;
  onClose: () => void;
}

const AnnotationPanel: React.FC<AnnotationPanelProps> = ({ annotation, onUpdate, onClose }) => {
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (annotation) {
      setNotes(annotation.notes || '');
      setTags(annotation.tags || []);
    }
  }, [annotation]);

  if (!annotation) return null;

  const handleSave = () => {
    onUpdate(annotation.id, {
      ...annotation,
      notes,
      tags,
      updatedAt: Date.now(),
    });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const risk = Math.abs(annotation.entryPrice - annotation.stopLossPrice);
  const reward = Math.abs(annotation.takeProfitPrice - annotation.entryPrice);
  const rrRatio = risk > 0 ? (reward / risk).toFixed(2) : '0.00';
  const tpPips = (Math.abs(annotation.takeProfitPrice - annotation.entryPrice) * 10000).toFixed(1);
  const slPips = (Math.abs(annotation.entryPrice - annotation.stopLossPrice) * 10000).toFixed(1);

  return (
    <div className="annotation-panel-overlay" onClick={onClose}>
      <div className="annotation-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3>Annotation Details</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="panel-content">
          <div className="info-section">
            <div className="info-row">
              <span className="label">Direction:</span>
              <span className={`value direction-${annotation.direction}`}>
                {annotation.direction.toUpperCase()}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Entry:</span>
              <span className="value">{annotation.entryPrice.toFixed(5)}</span>
            </div>
            <div className="info-row">
              <span className="label">Take Profit:</span>
              <span className="value tp">{annotation.takeProfitPrice.toFixed(5)} (+{tpPips} pips)</span>
            </div>
            <div className="info-row">
              <span className="label">Stop Loss:</span>
              <span className="value sl">{annotation.stopLossPrice.toFixed(5)} (-{slPips} pips)</span>
            </div>
            <div className="info-row">
              <span className="label">R:R Ratio:</span>
              <span className="value rr">1:{rrRatio}</span>
            </div>
          </div>

          <div className="notes-section">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this trade setup..."
              rows={5}
            />
          </div>

          <div className="tags-section">
            <label>Tags</label>
            <div className="tags-list">
              {tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                  <button onClick={() => handleRemoveTag(tag)}>×</button>
                </span>
              ))}
            </div>
            <div className="tag-input-row">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="Add tag..."
              />
              <button onClick={handleAddTag}>Add</button>
            </div>
          </div>

          <div className="panel-actions">
            <button className="save-btn" onClick={handleSave}>Save Changes</button>
            <button className="cancel-btn" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnotationPanel;
