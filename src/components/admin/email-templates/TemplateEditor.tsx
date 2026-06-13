"use client";

import { useState, useTransition, useCallback, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import {
  Save, Tag, Bold, Italic, Underline as UnderlineIcon,
  List, ListOrdered, Link as LinkIcon,
  AlignLeft, AlignCenter, AlignRight,
  Heading2, Heading3, Undo, Redo, Send, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateEmailTemplate, sendTestEmail } from "@/actions/admin/email-template.actions";

type Template = {
  id: string; slug: string; name: string;
  subject: string; html: string; variables: string; isActive: boolean;
};

const FONT_SIZES = ["12px", "14px", "16px", "18px", "22px", "28px"];

const PRESET_COLORS = [
  "#ffffff", "#cccccc", "#888888", "#333333",
  "#7c6af7", "#a78bfa", "#3b82f6", "#06b6d4",
  "#22c55e", "#f59e0b", "#ef4444", "#ec4899",
];

export function TemplateEditor({ template }: { template: Template }) {
  const [isPending, startTransition]           = useTransition();
  const [isTestPending, startTestTransition]   = useTransition();
  const [subject, setSubject]   = useState(template.subject);
  const [isActive, setIsActive] = useState(template.isActive);
  const [message, setMessage]   = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [testMsg, setTestMsg]     = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [showColorMenu, setShowColorMenu] = useState(false);

  // Guarda a última selecção não-vazia — actualizada pelo onSelectionUpdate
  const lastSelRef = useRef<{ from: number; to: number } | null>(null);

  const variables: string[] = JSON.parse(template.variables || "[]");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      // TextStyle v3 inclui automaticamente Color (setColor/unsetColor)
      // e FontSize (setFontSize/unsetFontSize) como sub-extensões
      TextStyle,  // mark base — suporte a atributos inline (color, fontSize, etc.)
      Color,      // regista setColor() / unsetColor()
      FontSize,   // regista setFontSize() / unsetFontSize()
      LinkExt.configure({
        openOnClick: false,
        HTMLAttributes: { style: "color:#7c6af7;text-decoration:underline;" },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: template.html,
    onSelectionUpdate({ editor: ed }) {
      const { from, to } = ed.state.selection;
      if (from !== to) lastSelRef.current = { from, to };
    },
    editorProps: {
      attributes: {
          class: "focus:outline-none min-h-52 px-4 py-3 text-sm",
        style: "color: inherit;",
      },
    },
  });

  // Restaura a selecção e executa um comando — garante que a formatação é aplicada
  // mesmo que o editor tenha perdido o foco ao interagir com a toolbar
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function withSel(cmd: (chain: any) => any) {
    if (!editor) return;
    const sel = lastSelRef.current;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chain = (editor.chain().focus() as any);
    if (sel && sel.from !== sel.to) {
      cmd(chain.setTextSelection(sel));
    } else {
      cmd(chain);
    }
  }

  const insertVariable = useCallback((variable: string) => {
    editor?.chain().focus().insertContent(`{{${variable}}}`).run();
  }, [editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href || "";
    const url  = window.prompt("URL do link:", prev);
    if (url === null) return;
    if (url === "") editor.chain().focus().unsetLink().run();
    else            editor.chain().focus().setLink({ href: url }).run();
  }, [editor]);

  // Botão de toolbar — onMouseDown+preventDefault mantém foco e selecção no editor
  const TB = ({
    onMD, active, title, children,
  }: { onMD: () => void; active?: boolean; title: string; children: React.ReactNode }) => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onMD(); }}
      className={`p-1.5 rounded transition-colors ${
        active
          ? "bg-primary text-white"
          : "text-content-muted hover:text-content-primary hover:bg-surface-elevated"
      }`}
    >
      {children}
    </button>
  );

  const currentColor = editor?.getAttributes("textStyle").color as string | undefined;

  function handleSave() {
    if (!editor) return;
    startTransition(async () => {
      const result = await updateEmailTemplate(template.id, {
        subject,
        html:     editor.getHTML(),
        isActive,
      });
      setMessage(result.success
        ? { text: "Template guardado!", type: "success" }
        : { text: result.error ?? "Erro.", type: "error" }
      );
      setTimeout(() => setMessage(null), 3000);
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-title">{template.name}</h3>
          <p className="text-xs text-content-muted mt-0.5">slug: {template.slug}</p>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="w-4 h-4 rounded accent-primary"
            checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          <span className="text-sm text-content-secondary">Activo</span>
        </label>
      </div>

      {/* Variáveis */}
      <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-surface-elevated border border-border-subtle">
        <span className="flex items-center gap-1 text-xs text-content-muted shrink-0">
          <Tag size={11} /> Inserir variável:
        </span>
        {variables.map((v) => (
          <button key={v} type="button" onClick={() => insertVariable(v)}
            className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono hover:bg-primary/25 transition-colors"
            title={`Inserir {{${v}}}`}>
            {`{{${v}}}`}
          </button>
        ))}
        <span className="text-xs text-content-muted">(clique para inserir no cursor)</span>
      </div>

      {/* Assunto */}
      <Input label="Assunto do email" value={subject}
        onChange={(e) => setSubject(e.target.value)} placeholder="Assunto..." />

      {/* Editor */}
      <div>
        <label className="text-xs font-medium text-content-secondary block mb-1.5">Corpo do email</label>

        <div className="rounded-lg border border-border-default overflow-visible bg-surface-interactive">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-border-subtle bg-surface-raised rounded-t-lg">

            {/* Histórico */}
            <TB onMD={() => editor?.chain().focus().undo().run()} title="Desfazer"><Undo size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().redo().run()} title="Refazer"><Redo size={14} /></TB>
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Títulos */}
            <TB onMD={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor?.isActive("heading", { level: 2 })} title="H2"><Heading2 size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              active={editor?.isActive("heading", { level: 3 })} title="H3"><Heading3 size={14} /></TB>
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Formatação */}
            <TB onMD={() => editor?.chain().focus().toggleBold().run()}
              active={editor?.isActive("bold")} title="Negrito"><Bold size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().toggleItalic().run()}
              active={editor?.isActive("italic")} title="Itálico"><Italic size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().toggleUnderline().run()}
              active={editor?.isActive("underline")} title="Sublinhado"><UnderlineIcon size={14} /></TB>
            <TB onMD={setLink} active={editor?.isActive("link")} title="Link"><LinkIcon size={14} /></TB>
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Tamanho de fonte — setFontSize() é o comando correcto no TipTap v3 */}
            {FONT_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                title={`Tamanho ${sz}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  withSel((chain) => chain.setFontSize(sz).run());
                }}
                className="px-1.5 py-1 rounded text-[11px] font-mono text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
              >
                {sz.replace("px", "")}
              </button>
            ))}
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Cor do texto */}
            <div className="relative">
              <button
                type="button"
                title="Cor do texto"
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (editor) {
                    const { from, to } = editor.state.selection;
                    if (from !== to) lastSelRef.current = { from, to };
                  }
                  setShowColorMenu((v) => !v);
                }}
                className="flex items-center gap-0.5 px-1.5 py-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
              >
                <span className="text-sm font-bold leading-none" style={{ color: currentColor ?? "currentColor" }}>A</span>
                <span
                  className="block w-3 h-[3px] rounded-full mt-0.5"
                  style={{ background: currentColor ?? "#888" }}
                />
                <ChevronDown size={10} className="ml-0.5" />
              </button>

              {showColorMenu && (
                <div className="absolute top-full left-0 mt-1 z-[100] p-2.5 rounded-lg border border-border-default bg-surface-raised shadow-xl min-w-[160px]">
                  <p className="text-[10px] text-content-muted mb-2 uppercase tracking-wide">Cor do texto</p>
                  <div className="grid grid-cols-6 gap-1 mb-2">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        title={c}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          withSel((chain) => chain.setColor(c).run());
                          setShowColorMenu(false);
                        }}
                        className="w-5 h-5 rounded border border-white/10 hover:scale-125 transition-transform cursor-pointer"
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                  {/* Input de cor personalizada */}
                  <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
                    <span className="text-[10px] text-content-muted whitespace-nowrap">Personalizada:</span>
                    <input
                      type="color"
                      defaultValue={currentColor ?? "#ffffff"}
                      className="w-7 h-6 rounded cursor-pointer border border-border-default bg-transparent p-0"
                      title="Cor personalizada"
                      onChange={(e) => {
                        withSel((chain) => chain.setColor(e.target.value).run());
                      }}
                    />
                  </div>
                  {/* Remover cor */}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      withSel((chain) => chain.unsetColor().run());
                      setShowColorMenu(false);
                    }}
                    className="mt-1.5 w-full text-left text-[11px] text-content-muted hover:text-content-primary px-1 py-0.5 rounded hover:bg-surface-elevated"
                  >
                    ✕ Remover cor
                  </button>
                </div>
              )}
            </div>
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Listas */}
            <TB onMD={() => editor?.chain().focus().toggleBulletList().run()}
              active={editor?.isActive("bulletList")} title="Lista"><List size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().toggleOrderedList().run()}
              active={editor?.isActive("orderedList")} title="Lista numerada"><ListOrdered size={14} /></TB>
            <div className="w-px h-4 bg-border-subtle mx-1" />

            {/* Alinhamento */}
            <TB onMD={() => editor?.chain().focus().setTextAlign("left").run()}
              active={editor?.isActive({ textAlign: "left" })} title="Esquerda"><AlignLeft size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().setTextAlign("center").run()}
              active={editor?.isActive({ textAlign: "center" })} title="Centro"><AlignCenter size={14} /></TB>
            <TB onMD={() => editor?.chain().focus().setTextAlign("right").run()}
              active={editor?.isActive({ textAlign: "right" })} title="Direita"><AlignRight size={14} /></TB>
          </div>

          {/* Área de edição */}
          <EditorContent
            editor={editor}
            onClick={() => setShowColorMenu(false)}
          />
        </div>
        <p className="text-xs text-content-muted mt-1">
          Seleccione o texto → clique na formatação. Para cor e tamanho, seleccione o texto primeiro.
        </p>
      </div>

      {/* Feedback */}
      {message && (
        <p className={`text-xs px-3 py-2 rounded-lg border ${
          message.type === "success"
            ? "bg-success/10 border-success/20 text-success"
            : "bg-danger/10 border-danger/20 text-danger"
        }`}>
          {message.text}
        </p>
      )}

      {/* Guardar */}
      <div className="flex justify-end">
        <Button size="sm" leftIcon={<Save size={13} />} loading={isPending} onClick={handleSave}>
          Guardar template
        </Button>
      </div>

      {/* Envio de teste */}
      <div className="mt-2 p-4 rounded-lg border border-border-subtle bg-surface-elevated space-y-3">
        <p className="text-xs font-medium text-content-secondary">Testar envio deste email</p>
        <p className="text-xs text-content-muted">
          As variáveis serão substituídas por valores de exemplo. O assunto terá <strong>[TESTE]</strong> no final.
        </p>
        <div className="flex gap-2">
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="email@destinatario.com"
            className="flex-1 text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
          />
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Send size={13} />}
            loading={isTestPending}
            onClick={() => {
              startTestTransition(async () => {
                const result = await sendTestEmail(template.id, testEmail);
                setTestMsg(result.success
                  ? { text: "Email de teste enviado com sucesso!", type: "success" }
                  : { text: result.error ?? "Erro ao enviar.", type: "error" }
                );
                setTimeout(() => setTestMsg(null), 5000);
              });
            }}
          >
            Enviar teste
          </Button>
        </div>
        {testMsg && (
          <p className={`text-xs px-3 py-2 rounded-lg border ${
            testMsg.type === "success"
              ? "bg-success/10 border-success/20 text-success"
              : "bg-danger/10 border-danger/20 text-danger"
          }`}>
            {testMsg.text}
          </p>
        )}
      </div>
    </div>
  );
}
