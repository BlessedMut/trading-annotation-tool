import React, { useState } from 'react';
import { Template } from '../types';
import './TemplateManager.css';

interface TemplateManagerProps {
  templates: Template[];
  onApplyTemplate: (template: Template) => void;
  onCreateTemplate: (template: Partial<Template>) => void;
  onDeleteTemplate: (id: string) => void;
}

const TemplateManager: React.FC<TemplateManagerProps> = ({
  templates,
  onApplyTemplate,
  onCreateTemplate,
  onDeleteTemplate,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState<Partial<Template>>({
    name: '',
    description: '',
    rrRatio: 2,
    tpOffsetPercent: 0.5,
    slOffsetPercent: 0.5,
  });

  const handleCreate = () => {
    if (!newTemplate.name || !newTemplate.rrRatio) {
      alert('Please fill in required fields');
      return;
    }

    onCreateTemplate({
      ...newTemplate,
      id: `template_${Date.now()}`,
      createdAt: Date.now(),
    });

    setNewTemplate({
      name: '',
      description: '',
      rrRatio: 2,
      tpOffsetPercent: 0.5,
      slOffsetPercent: 0.5,
    });
    setShowCreateForm(false);
  };

  // Default templates
  const defaultTemplates: Template[] = [
    {
      id: 'default_1_1',
      name: '1:1 R:R',
      description: 'Equal risk and reward',
      rrRatio: 1,
      tpOffsetPercent: 0.5,
      slOffsetPercent: 0.5,
      createdAt: 0,
    },
    {
      id: 'default_1_2',
      name: '1:2 R:R',
      description: 'Double reward vs risk',
      rrRatio: 2,
      tpOffsetPercent: 1,
      slOffsetPercent: 0.5,
      createdAt: 0,
    },
    {
      id: 'default_1_3',
      name: '1:3 R:R',
      description: 'Triple reward vs risk',
      rrRatio: 3,
      tpOffsetPercent: 1.5,
      slOffsetPercent: 0.5,
      createdAt: 0,
    },
  ];

  const allTemplates = [...defaultTemplates, ...templates];

  return (
    <div className="template-manager">
      <div className="panel-header">
        <h3>Annotation Templates</h3>
        <button className="create-template-btn" onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : '+ New Template'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-template-form">
          <input
            type="text"
            placeholder="Template name *"
            value={newTemplate.name}
            onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Description"
            value={newTemplate.description}
            onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
          />
          <div className="form-row">
            <label>
              R:R Ratio:
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={newTemplate.rrRatio}
                onChange={(e) => setNewTemplate({ ...newTemplate, rrRatio: parseFloat(e.target.value) })}
              />
            </label>
            <label>
              TP Offset %:
              <input
                type="number"
                step="0.1"
                value={newTemplate.tpOffsetPercent}
                onChange={(e) => setNewTemplate({ ...newTemplate, tpOffsetPercent: parseFloat(e.target.value) })}
              />
            </label>
            <label>
              SL Offset %:
              <input
                type="number"
                step="0.1"
                value={newTemplate.slOffsetPercent}
                onChange={(e) => setNewTemplate({ ...newTemplate, slOffsetPercent: parseFloat(e.target.value) })}
              />
            </label>
          </div>
          <button className="save-template-btn" onClick={handleCreate}>
            Create Template
          </button>
        </div>
      )}

      <div className="templates-list">
        {allTemplates.map((template) => (
          <div key={template.id} className="template-card">
            <div className="template-info">
              <h4>{template.name}</h4>
              {template.description && <p>{template.description}</p>}
              <div className="template-details">
                <span className="rr-badge">1:{template.rrRatio}</span>
                {template.tpOffsetPercent && <span>TP: {template.tpOffsetPercent}%</span>}
                {template.slOffsetPercent && <span>SL: {template.slOffsetPercent}%</span>}
              </div>
            </div>
            <div className="template-actions">
              <button className="apply-btn" onClick={() => onApplyTemplate(template)}>
                Apply
              </button>
              {!template.id.startsWith('default_') && (
                <button className="delete-btn" onClick={() => onDeleteTemplate(template.id)}>
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplateManager;
