import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { LearningNote } from '../types';
import './LearningNotes.css';

interface LearningNotesProps {
  functionId: string;
  notes: LearningNote[];
  onAddNote: (functionId: string, content: string) => void;
  onUpdateNote: (functionId: string, noteId: string, content: string) => void;
  onDeleteNote: (functionId: string, noteId: string) => void;
}

export default function LearningNotes({
  functionId,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote
}: LearningNotesProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      onAddNote(functionId, newNoteContent.trim());
      setNewNoteContent('');
      setIsAdding(false);
    }
  };

  const handleStartEdit = (note: LearningNote) => {
    setEditingId(note.id);
    setEditContent(note.content);
  };

  const handleSaveEdit = (noteId: string) => {
    if (editContent.trim()) {
      onUpdateNote(functionId, noteId, editContent.trim());
      setEditingId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleDeleteNote = (noteId: string) => {
    if (window.confirm('确定要删除这条笔记吗？')) {
      onDeleteNote(functionId, noteId);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="learning-notes">
      <div className="notes-header">
        <h3>📝 学习笔记</h3>
        {!isAdding && (
          <button className="add-note-btn" onClick={() => setIsAdding(true)}>
            <Plus size={16} />
            添加笔记
          </button>
        )}
      </div>

      {isAdding && (
        <div className="note-editor add-note">
          <textarea
            value={newNoteContent}
            onChange={e => setNewNoteContent(e.target.value)}
            placeholder="记录你的学习心得、使用技巧、常见错误或实际应用案例..."
            rows={4}
            autoFocus
          />
          <div className="note-actions">
            <button className="btn-cancel" onClick={() => {
              setIsAdding(false);
              setNewNoteContent('');
            }}>
              <X size={14} />
              取消
            </button>
            <button className="btn-save" onClick={handleAddNote}>
              <Save size={14} />
              保存
            </button>
          </div>
        </div>
      )}

      <div className="notes-list">
        {notes.length === 0 && !isAdding ? (
          <div className="empty-notes">
            <p>暂无笔记</p>
            <p className="hint">点击上方按钮添加你的第一条学习笔记</p>
          </div>
        ) : (
          notes.map(note => (
            <div key={note.id} className="note-item">
              {editingId === note.id ? (
                <div className="note-editor">
                  <textarea
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    rows={4}
                    autoFocus
                  />
                  <div className="note-actions">
                    <button className="btn-cancel" onClick={handleCancelEdit}>
                      <X size={14} />
                      取消
                    </button>
                    <button className="btn-save" onClick={() => handleSaveEdit(note.id)}>
                      <Save size={14} />
                      保存
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="note-content">{note.content}</div>
                  <div className="note-meta">
                    <span className="note-time">
                      更新于 {formatDate(note.updatedAt)}
                    </span>
                    <div className="note-buttons">
                      <button 
                        className="btn-icon edit" 
                        onClick={() => handleStartEdit(note)}
                        title="编辑"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        className="btn-icon delete" 
                        onClick={() => handleDeleteNote(note.id)}
                        title="删除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
