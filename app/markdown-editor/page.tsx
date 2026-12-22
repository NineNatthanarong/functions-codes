'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Save, FileText, Eye, Code, Trash2, Edit, Copy, Upload } from 'lucide-react';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from 'jspdf';
import { useT, useLanguage } from '@/lib/i18n/LanguageProvider';
import ToolShell, { GhostButton, PrimaryButton, SecondaryButton } from '@/components/ToolShell';

const wordSegmenter =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
        ? new Intl.Segmenter(['th', 'en'], { granularity: 'word' })
        : null;

const countWords = (text: string) => {
    if (wordSegmenter) {
        let count = 0;
        for (const seg of wordSegmenter.segment(text)) {
            if (seg.isWordLike) count += 1;
        }
        return count;
    }
    return text.trim().split(/\s+/).filter(Boolean).length;
};

const escapeHtml = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function MarkdownEditor() {
    const t = useT();
    const { locale } = useLanguage();
    const tt = t.pages.markdown;
    const s = locale === 'th' ? {
        exportTitle: 'เอกสาร Markdown',
        openFile: 'เปิดไฟล์',
        openedToast: 'เปิดไฟล์แล้ว',
        notTextToast: 'รองรับเฉพาะไฟล์ข้อความ (.md, .txt)',
        mdToast: 'ดาวน์โหลดไฟล์ .md แล้ว',
        copyMarkdown: 'คัดลอก Markdown',
        copyHtml: 'คัดลอก HTML',
        copiedToast: 'คัดลอกแล้ว',
        copyFailToast: 'คัดลอกไม่สำเร็จ',
    } : {
        exportTitle: 'Markdown export',
        openFile: 'Open file',
        openedToast: 'File opened',
        notTextToast: 'Only text files are supported (.md, .txt)',
        mdToast: 'Downloaded .md file',
        copyMarkdown: 'Copy Markdown',
        copyHtml: 'Copy HTML',
        copiedToast: 'Copied to clipboard',
        copyFailToast: 'Failed to copy',
    };
    const [markdown, setMarkdown] = useState<string>(tt.defaultText);
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [pdfBusy, setPdfBusy] = useState(false);
    const dirtyRef = useRef(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const draftCheckedRef = useRef(false);

    useEffect(() => {
        if (draftCheckedRef.current) return;
        draftCheckedRef.current = true;
        const saved = localStorage.getItem('markdown-draft');
        if (saved) {
            dirtyRef.current = true;
            setMarkdown(saved);
            toast.success(tt.loadedToast);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // First paint uses the SSR default (Thai). Once locale hydrates, swap in
    // the matching sample unless the user (or a saved draft) already edited.
    useEffect(() => {
        if (dirtyRef.current) return;
        setMarkdown(tt.defaultText);
    }, [tt.defaultText]);

    useEffect(() => {
        // Only persist after the user has actually edited, so the sample text
        // is never saved as a "draft" on a first visit.
        const saveDraft = () => {
            if (dirtyRef.current) localStorage.setItem('markdown-draft', markdown);
        };
        const timer = setTimeout(saveDraft, 5000);
        window.addEventListener('beforeunload', saveDraft);
        setWordCount(countWords(markdown));
        setCharCount(markdown.length);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('beforeunload', saveDraft);
            // Flush pending edits so navigating away never loses the last 5s.
            saveDraft();
        };
    }, [markdown]);

    const exportAsHTML = () => {
        const heading = markdown.match(/^#{1,6}\s+(.+?)\s*$/m)?.[1];
        const docTitle = escapeHtml(heading || s.exportTitle);
        const html = `<!DOCTYPE html>
<html lang="${locale}">
<head><meta charset="UTF-8"><title>${docTitle}</title>
<style>
body { font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #25302a; background: #ffffff; }
h1, h2, h3 { color: #121a16; }
code { background: #eff1ef; padding: 2px 6px; border-radius: 4px; font-family: 'IBM Plex Mono', monospace; color: #0f6b4f; }
pre { background: #121a16; color: #f7f8f7; padding: 16px; border-radius: 12px; overflow-x: auto; }
pre code { background: none; padding: 0; color: inherit; }
blockquote { border-left: 4px solid #87928b; padding-left: 16px; color: #56625b; margin: 16px 0; }
table { border-collapse: collapse; width: 100%; margin: 16px 0; }
th, td { border: 1px solid #dee3df; padding: 12px; text-align: left; }
th { background: #eff1ef; }
a { color: #0f6b4f; }
</style></head><body>${document.getElementById('markdown-preview')?.innerHTML || ''}</body></html>`;
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'markdown-export.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success(tt.htmlToast);
    };

    const exportAsPDF = async () => {
        const element = document.getElementById('markdown-preview');
        if (!element || pdfBusy) return;
        setPdfBusy(true);
        toast.info(tt.pdfBuildingToast);
        try {
            // Tailwind's production CSS uses lab()/oklch() colors, which the
            // original html2canvas parser cannot render.
            const { default: html2canvas } = await import('html2canvas-pro');
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                // Capture the full document, not just the visible scroll box.
                height: element.scrollHeight,
                windowHeight: element.scrollHeight,
                onclone: (doc) => {
                    let node = doc.getElementById('markdown-preview') as HTMLElement | null;
                    while (node && node !== doc.body) {
                        node.style.height = 'auto';
                        node.style.maxHeight = 'none';
                        node.style.overflow = 'visible';
                        node = node.parentElement;
                    }
                },
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }
            pdf.save('markdown-export.pdf');
            toast.success(tt.pdfDoneToast);
        } catch (err) {
            console.error(err);
            toast.error(tt.pdfFailToast);
        } finally {
            setPdfBusy(false);
        }
    };

    const downloadMarkdown = () => {
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'markdown-export.md';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success(s.mdToast);
    };

    const copyText = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success(s.copiedToast);
        } catch {
            toast.error(s.copyFailToast);
        }
    };

    const loadFile = (file: File) => {
        const isText = /\.(md|markdown|txt)$/i.test(file.name) || file.type.startsWith('text/');
        if (!isText) {
            toast.error(s.notTextToast);
            return;
        }
        file.text().then((text) => {
            dirtyRef.current = true;
            setMarkdown(text);
            toast.success(s.openedToast);
        });
    };

    const insertMarkdown = (syntax: string, placeholder = 'text') => {
        const ta = document.getElementById('markdown-input') as HTMLTextAreaElement;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const hadSelection = end > start;
        const sel = markdown.substring(start, end) || placeholder;
        const before = markdown.substring(0, start);
        const after = markdown.substring(end);
        let newText = '';
        let cursor = start;
        switch (syntax) {
            case 'bold': newText = `${before}**${sel}**${after}`; cursor = start + 2; break;
            case 'italic': newText = `${before}*${sel}*${after}`; cursor = start + 1; break;
            case 'code': newText = `${before}\`${sel}\`${after}`; cursor = start + 1; break;
            case 'link': newText = `${before}[${sel}](url)${after}`; cursor = start + sel.length + 3; break;
            case 'h1': newText = `${before}# ${sel}${after}`; cursor = start + 2; break;
            case 'h2': newText = `${before}## ${sel}${after}`; cursor = start + 3; break;
            case 'ul': newText = `${before}- ${sel}${after}`; cursor = start + 2; break;
        }
        // Select the inserted placeholder so the user can type over it directly.
        let selectEnd = cursor;
        if (syntax === 'link') selectEnd = cursor + 'url'.length;
        else if (!hadSelection) selectEnd = cursor + placeholder.length;
        dirtyRef.current = true;
        setMarkdown(newText);
        setTimeout(() => { ta.focus(); ta.setSelectionRange(cursor, selectEnd); }, 0);
    };

    const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
            const key = e.key.toLowerCase();
            if (key === 'b') { e.preventDefault(); insertMarkdown('bold'); return; }
            if (key === 'i') { e.preventDefault(); insertMarkdown('italic'); return; }
        }
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            const ta = e.currentTarget;
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            dirtyRef.current = true;
            setMarkdown(markdown.substring(0, start) + '  ' + markdown.substring(end));
            setTimeout(() => { ta.focus(); ta.setSelectionRange(start + 2, start + 2); }, 0);
        }
    };

    const clearDraft = () => {
        toast(tt.confirmClear, {
            action: {
                label: tt.clear,
                onClick: () => {
                    dirtyRef.current = false;
                    setMarkdown('');
                    localStorage.removeItem('markdown-draft');
                    toast.success(tt.clearedToast);
                },
            },
        });
    };

    const toolBtn = "px-3 py-2 rounded-xl text-[13px] font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors";

    return (
        <ToolShell
            icon={<Edit className="w-6 h-6" strokeWidth={2.1} />}
            title={tt.title}
            subtitle={tt.subtitle}
            width="xwide"
        >
            <div className="bg-white rounded-2xl p-3 border-[1.5px] border-[var(--color-line)] shadow-soft mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1">
                    <button onClick={() => insertMarkdown('h1')} className={toolBtn}>H1</button>
                    <button onClick={() => insertMarkdown('h2')} className={toolBtn}>H2</button>
                    <span className="w-px h-5 bg-[var(--color-surface-3)] mx-1" />
                    <button onClick={() => insertMarkdown('bold')} className={`${toolBtn} font-semibold`}>B</button>
                    <button onClick={() => insertMarkdown('italic')} className={`${toolBtn} italic`}>I</button>
                    <button onClick={() => insertMarkdown('code')} className={`${toolBtn} font-mono`}>{'</>'}</button>
                    <span className="w-px h-5 bg-[var(--color-surface-3)] mx-1" />
                    <button onClick={() => insertMarkdown('link')} className={toolBtn}>Link</button>
                    <button onClick={() => insertMarkdown('ul')} className={toolBtn}>• List</button>
                    <span className="w-px h-5 bg-[var(--color-surface-3)] mx-1" />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className={`${toolBtn} inline-flex items-center gap-1.5`}
                    >
                        <Upload className="w-3.5 h-3.5" />
                        {s.openFile}
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".md,.markdown,.txt,text/markdown,text/plain"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) loadFile(file);
                            e.target.value = '';
                        }}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <SecondaryButton onClick={downloadMarkdown}>
                        <FileText className="w-3.5 h-3.5" />
                        .md
                    </SecondaryButton>
                    <SecondaryButton onClick={exportAsHTML}>
                        <Code className="w-3.5 h-3.5" />
                        {tt.exportHtml}
                    </SecondaryButton>
                    <PrimaryButton onClick={exportAsPDF} disabled={pdfBusy}>
                        <Download className="w-3.5 h-3.5" />
                        {tt.exportPdf}
                    </PrimaryButton>
                    <GhostButton tone="danger" onClick={clearDraft}>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="sr-only">{tt.clear}</span>
                    </GhostButton>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[660px]"
            >
                <div className="flex flex-col bg-white rounded-3xl border-[1.5px] border-[var(--color-line)] shadow-soft overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-line)] bg-[var(--color-surface-2)]">
                        <h3 className="font-sans font-semibold text-[var(--color-ink)] text-[13px] inline-flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5" />
                            {tt.editor}
                        </h3>
                        <div className="flex items-center gap-2">
                            <div className="text-[12px] text-[var(--color-ink-3)]">
                                {wordCount} {tt.words} · {charCount} {tt.chars}
                            </div>
                            <button
                                onClick={() => copyText(markdown)}
                                aria-label={s.copyMarkdown}
                                title={s.copyMarkdown}
                                className="p-1.5 rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-surface-3)] transition-colors"
                            >
                                <Copy className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                    <textarea
                        id="markdown-input"
                        value={markdown}
                        onChange={(e) => {
                            dirtyRef.current = true;
                            setMarkdown(e.target.value);
                        }}
                        onKeyDown={handleEditorKeyDown}
                        onDragOver={(e) => {
                            if (e.dataTransfer.types.includes('Files')) e.preventDefault();
                        }}
                        onDrop={(e) => {
                            const file = e.dataTransfer.files?.[0];
                            if (!file) return;
                            e.preventDefault();
                            loadFile(file);
                        }}
                        className="flex-grow w-full p-6 resize-none outline-none font-mono text-[13.5px] text-[var(--color-ink-2)] bg-white"
                        placeholder="Write Markdown here..."
                    />
                </div>

                <div className="flex flex-col bg-white rounded-3xl border-[1.5px] border-[var(--color-line)] shadow-soft overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-line)] bg-[var(--color-surface-2)]">
                        <h3 className="font-sans font-semibold text-[var(--color-ink)] text-[13px] inline-flex items-center gap-2">
                            <Eye className="w-3.5 h-3.5" />
                            {tt.preview}
                        </h3>
                        <button
                            onClick={() => copyText(document.getElementById('markdown-preview')?.innerHTML ?? '')}
                            aria-label={s.copyHtml}
                            title={s.copyHtml}
                            className="p-1.5 rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-surface-3)] transition-colors"
                        >
                            <Copy className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <div
                        id="markdown-preview"
                        className="flex-grow overflow-auto p-6 prose prose-sm max-w-none
                          prose-headings:text-[var(--color-ink)]
                          prose-p:text-[var(--color-ink-2)]
                          prose-a:text-[var(--color-accent)]
                          prose-strong:text-[var(--color-ink)]
                          prose-code:text-[var(--color-ink)] prose-code:bg-[var(--color-surface-3)] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
                          [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-white
                          prose-pre:bg-[var(--color-ink-2)] prose-pre:text-white
                          prose-blockquote:border-[var(--color-ink-4)] prose-blockquote:text-[var(--color-ink-3)]
                          prose-ul:text-[var(--color-ink-2)]
                          prose-ol:text-[var(--color-ink-2)]
                          prose-li:text-[var(--color-ink-2)]"
                    >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {markdown}
                        </ReactMarkdown>
                    </div>
                </div>
            </motion.div>

            <div className="text-center mt-4 text-[12.5px] text-[var(--color-ink-3)] inline-flex items-center gap-1.5 w-full justify-center">
                <Save className="w-3.5 h-3.5" />
                {tt.autosave}
            </div>
        </ToolShell>
    );
}
