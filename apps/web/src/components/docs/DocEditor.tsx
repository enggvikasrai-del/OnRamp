import { useState, useCallback, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Color from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import { Plus, Bold, Italic, UnderlineIcon, List, ListOrdered, Heading1, Heading2, Link2, Palette, FileText } from 'lucide-react';
import debounce from 'lodash.debounce';
import api from '../../lib/api';
import { useQuery } from '@tanstack/react-query';
import type { Document } from '../../types';
import { formatDate } from '../../lib/utils';

interface DocEditorProps {
  projectId: string;
}

export default function DocEditor({ projectId }: DocEditorProps) {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const { data: docs = [], refetch: refetchDocs } = useQuery({
    queryKey: ['docs', projectId],
    queryFn: async () => {
      const { data } = await api.get<Document[]>(`/docs?projectId=${projectId}`);
      return data;
    },
  });

  const selectedDoc = docs.find((d) => d.id === selectedDocId);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Start writing your document...' }),
      Color,
      TextStyle,
      Link.configure({ openOnClick: false }),
      Underline,
    ],
    content: selectedDoc?.content || '',
    onUpdate: ({ editor }) => {
      debouncedSave(editor.getJSON());
    },
  });

  const debouncedSave = useMemo(
    () =>
      debounce(async (content: any) => {
        if (!selectedDocId) return;
        try {
          await api.put(`/docs/${selectedDocId}/content`, { content });
          setLastSaved(new Date());
        } catch (err) {
          console.error('Failed to save document:', err);
        }
      }, 1000),
    [selectedDocId]
  );

  const handleSelectDoc = useCallback((docId: string) => {
    setSelectedDocId(docId);
  }, []);

  const handleCreateDoc = async () => {
    try {
      const { data: newDoc } = await api.post('/docs', {
        title: 'Untitled document',
        projectId,
      });
      await refetchDocs();
      setSelectedDocId(newDoc.id);
    } catch (err) {
      console.error('Failed to create document:', err);
    }
  };

  const handleSaveTitle = async () => {
    if (!selectedDocId) return;
    try {
      await api.put(`/docs/${selectedDocId}`, { title: docTitle });
      await refetchDocs();
    } catch (err) {
      console.error('Failed to save title:', err);
    }
  };

  const handleColorClick = (color: string) => {
    editor?.chain().focus().setColor(color).run();
  };

  const COLORS = ['#E53E3E', '#F6AD55', '#ECC94B', '#68D391', '#63B3ED', '#B794F4'];

  return (
    <div className="flex h-full bg-white">
      {/* LEFT SIDEBAR - DOCS LIST */}
      <div className="w-60 border-r border-gray-100 flex flex-col">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="font-semibold text-sm text-gray-800">Documents</span>
          <button
            onClick={handleCreateDoc}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {docs.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No documents yet</p>
          ) : (
            docs.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleSelectDoc(doc.id)}
                className={`w-full text-left px-4 py-2.5 transition-colors ${
                  selectedDocId === doc.id
                    ? 'bg-blue-50 border-r-2 border-blue-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                <p className="text-sm font-medium text-gray-800 truncate">{doc.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Edited {formatDate(doc.updatedAt)}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* EDITOR AREA */}
      {!selectedDocId ? (
        <div className="flex-1 flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <FileText size={32} className="text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-2">No document selected</p>
            <p className="text-xs text-gray-500">Select a document or create a new one to start editing</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* TOP TOOLBAR */}
          <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1">
              {/* Text formatting buttons */}
              <button
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('bold') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Bold"
              >
                <Bold size={16} />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('italic') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Italic"
              >
                <Italic size={16} />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('underline') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Underline"
              >
                <UnderlineIcon size={16} />
              </button>

              <div className="w-px h-6 bg-gray-200 mx-1" />

              {/* List buttons */}
              <button
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('bulletList') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Bullet list"
              >
                <List size={16} />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('orderedList') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Ordered list"
              >
                <ListOrdered size={16} />
              </button>

              <div className="w-px h-6 bg-gray-200 mx-1" />

              {/* Heading buttons */}
              <button
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('heading', { level: 1 })
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600'
                }`}
                title="Heading 1"
              >
                <Heading1 size={16} />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('heading', { level: 2 })
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600'
                }`}
                title="Heading 2"
              >
                <Heading2 size={16} />
              </button>

              <div className="w-px h-6 bg-gray-200 mx-1" />

              {/* Link button */}
              <button
                onClick={() => {
                  const url = prompt('Enter URL:');
                  if (url) editor?.chain().focus().setLink({ href: url }).run();
                }}
                className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
                  editor?.isActive('link') ? 'bg-gray-100 text-gray-900' : 'text-gray-600'
                }`}
                title="Link"
              >
                <Link2 size={16} />
              </button>

              <div className="w-px h-6 bg-gray-200 mx-1" />

              {/* Color picker */}
              <div className="flex items-center gap-1 pl-1">
                <span className="text-xs text-gray-400 mr-1">Colors</span>
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorClick(color)}
                    className="w-5 h-5 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={`Color ${color}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {lastSaved && (
                <span className="text-xs text-gray-400">
                  Saved {new Date().getTime() - lastSaved.getTime() < 5000 ? 'just now' : 'recently'}
                </span>
              )}
            </div>
          </div>

          {/* TITLE INPUT */}
          <div className="px-8 pt-6 pb-2">
            <input
              type="text"
              value={docTitle || selectedDoc?.title || ''}
              onChange={(e) => setDocTitle(e.target.value)}
              onBlur={handleSaveTitle}
              className="w-full text-3xl font-bold text-gray-900 outline-none placeholder-gray-300 bg-transparent"
              placeholder="Untitled"
            />
          </div>

          {/* EDITOR CONTENT */}
          <div className="px-8 pb-8 flex-1 overflow-y-auto">
            {editor && (
              <EditorContent
                editor={editor}
                className="prose prose-sm max-w-none focus:outline-none min-h-96"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
