"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useEffect } from "react";
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  List, 
  ListOrdered,
  Heading1,
  Heading2,
  Code,
  Undo,
  Redo
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  content?: string;
  value?: string;
  onChange?: (content: string) => void;
  onValueChange?: (content: string) => void;
  className?: string;
  editorContentClassName?: string;
  placeholder?: string;
  autofocus?: boolean;
  editable?: boolean;
  output?: string;
  showToolbar?: boolean;
  [key: string]: any;
}

export function RichTextEditor({ 
  content, 
  value, 
  onChange, 
  onValueChange, 
  className, 
  editorContentClassName, 
  placeholder, 
  autofocus, 
  editable,
  showToolbar = true,
  ...props 
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit, Underline] as any,
    content: value || content || "",
    editable: editable !== false,
    autofocus: autofocus || false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange?.(html);
      onValueChange?.(html);
    },
    editorProps: {
      attributes: {
        class: `prose prose-sm max-w-none focus:outline-none ${editorContentClassName || className || ""}`,
        placeholder: placeholder || "Start typing..."
      }
    }
  });

  // Sync editor content when value prop changes
  useEffect(() => {
    if (!editor) return;
    const currentValue = value || content || "";
    const editorHtml = editor.getHTML();
    
    // Only update if the value has actually changed
    if (currentValue !== editorHtml && currentValue !== "<p></p>") {
      editor.commands.setContent(currentValue);
    }
  }, [editor, value, content]);

  if (!editor) {
    return <div className={className}>Loading editor...</div>;
  }

  return (
    <div className={cn("border rounded-md", className)}>
      {showToolbar && editable !== false && (
        <div className="flex items-center gap-1 p-2 border-b bg-muted/50 flex-wrap">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleBold()}
            disabled={!(editor.can() as any).toggleBold()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("bold") && "bg-muted"
            )}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleItalic()}
            disabled={!(editor.can() as any).toggleItalic()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("italic") && "bg-muted"
            )}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleUnderline()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("underline") && "bg-muted"
            )}
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleHeading({ level: 1 })}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("heading", { level: 1 }) && "bg-muted"
            )}
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleHeading({ level: 2 })}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("heading", { level: 2 }) && "bg-muted"
            )}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleBulletList()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("bulletList") && "bg-muted"
            )}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleOrderedList()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("orderedList") && "bg-muted"
            )}
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).toggleCode()}
            className={cn(
              "h-8 w-8 p-0",
              editor.isActive("code") && "bg-muted"
            )}
          >
            <Code className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).undo()}
            disabled={!(editor.can() as any).undo()}
            className="h-8 w-8 p-0"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (editor.commands as any).redo()}
            disabled={!(editor.can() as any).redo()}
            className="h-8 w-8 p-0"
          >
            <Redo className="h-4 w-4" />
          </Button>
        </div>
      )}
      <div className={cn("prose prose-sm max-w-none", editorContentClassName)}>
        <EditorContent 
          editor={editor} 
          className="min-h-[200px] focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[200px] [&_.ProseMirror]:p-4" 
          {...props} 
        />
      </div>
    </div>
  );
}

// Alias for compatibility
export const RichTextEditorDemo = RichTextEditor;
