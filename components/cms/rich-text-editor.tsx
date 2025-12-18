"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Button } from '@/components/ui/button';
import { Instagram, Twitter, TikTok } from '@/lib/tiptap/extensions';
import { FontSize } from '@/lib/tiptap/extensions/font-size';
import { MediaUpload } from './media-upload';
import { useState, useEffect, useRef } from 'react';

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
}

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
    const [showImageUpload, setShowImageUpload] = useState(false);
    const [showVideoUpload, setShowVideoUpload] = useState(false);
    const [showFontSizeMenu, setShowFontSizeMenu] = useState(false);
    const [showColorMenu, setShowColorMenu] = useState(false);
    const fontSizeMenuRef = useRef<HTMLDivElement>(null);
    const colorMenuRef = useRef<HTMLDivElement>(null);

    // Close menus when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (fontSizeMenuRef.current && !fontSizeMenuRef.current.contains(event.target as Node)) {
                setShowFontSizeMenu(false);
            }
            if (colorMenuRef.current && !colorMenuRef.current.contains(event.target as Node)) {
                setShowColorMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                // Disable Link from StarterKit since we're configuring it separately
                link: false,
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary underline',
                },
            }),
            TextStyle,
            Color,
            FontSize,
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            Image.extend({
                addAttributes() {
                    return {
                        ...this.parent?.(),
                        style: {
                            default: null,
                            parseHTML: (element) => element.getAttribute('style'),
                            renderHTML: (attributes) => {
                                if (!attributes.style) {
                                    return {};
                                }
                                return {
                                    style: attributes.style,
                                };
                            },
                        },
                        class: {
                            default: 'rounded-lg max-w-full h-auto',
                        },
                    };
                },
            }).configure({
                HTMLAttributes: {
                    class: 'rounded-lg max-w-full h-auto',
                },
            }),
            Youtube.configure({
                width: 640,
                height: 360,
                HTMLAttributes: {
                    class: 'rounded-lg',
                },
            }),
            Instagram,
            Twitter,
            TikTok,
        ],
        content,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[400px] p-6 max-w-none',
            },
        },
    });

    if (!editor) {
        return null;
    }

    const addYouTube = () => {
        const url = prompt('Enter YouTube URL:');
        if (url) {
            editor.chain().focus().setYoutubeVideo({ src: url }).run();
        }
    };

    const addInstagram = () => {
        const url = prompt('Enter Instagram post URL:');
        if (url) {
            (editor.chain().focus() as any).setInstagram(url).run();
        }
    };

    const addTwitter = () => {
        const url = prompt('Enter Twitter/X post URL:');
        if (url) {
            (editor.chain().focus() as any).setTwitter(url).run();
        }
    };

    const addTikTok = () => {
        const url = prompt('Enter TikTok video URL:');
        if (url) {
            (editor.chain().focus() as any).setTikTok(url).run();
        }
    };

    const addImageUrl = () => {
        const url = prompt('Enter image URL:');
        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    };

    return (
        <div className="border border-border rounded-xl overflow-hidden bg-white">
            {/* Toolbar */}
            <div className="bg-muted/30 p-3 border-b border-border flex flex-wrap gap-2">
                {/* Text Formatting */}
                <div className="flex gap-1 pr-2 border-r">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        className={`h-8 w-8 p-0 ${editor.isActive('bold') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Bold"
                    >
                        <strong>B</strong>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        className={`h-8 w-8 p-0 ${editor.isActive('italic') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Italic"
                    >
                        <em>I</em>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        className={`h-8 w-8 p-0 ${editor.isActive('strike') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Strikethrough"
                    >
                        <s>S</s>
                    </Button>
                </div>

                {/* Headings */}
                <div className="flex gap-1 pr-2 border-r">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        className={`h-8 px-2 text-xs ${editor.isActive('heading', { level: 2 }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Heading 2"
                    >
                        H2
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                        className={`h-8 px-2 text-xs ${editor.isActive('heading', { level: 3 }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Heading 3"
                    >
                        H3
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
                        className={`h-8 px-2 text-xs ${editor.isActive('heading', { level: 4 }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Heading 4"
                    >
                        H4
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
                        className={`h-8 px-2 text-xs ${editor.isActive('heading', { level: 5 }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Heading 5"
                    >
                        H5
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
                        className={`h-8 px-2 text-xs ${editor.isActive('heading', { level: 6 }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Heading 6"
                    >
                        H6
                    </Button>
                </div>

                {/* Text Alignment */}
                <div className="flex gap-1 pr-2 border-r">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().setTextAlign('left').run()}
                        className={`h-8 w-8 p-0 ${editor.isActive({ textAlign: 'left' }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Align Left"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h8a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().setTextAlign('center').run()}
                        className={`h-8 w-8 p-0 ${editor.isActive({ textAlign: 'center' }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Align Center"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm2 4a1 1 0 000 2h10a1 1 0 100-2H5zm-2 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm2 4a1 1 0 000 2h8a1 1 0 100-2H5z" clipRule="evenodd" />
                        </svg>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().setTextAlign('right').run()}
                        className={`h-8 w-8 p-0 ${editor.isActive({ textAlign: 'right' }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Align Right"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm4 4a1 1 0 011-1h8a1 1 0 110 2H8a1 1 0 01-1-1zm-4 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm4 4a1 1 0 011-1h8a1 1 0 110 2H8a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                        className={`h-8 w-8 p-0 ${editor.isActive({ textAlign: 'justify' }) ? 'bg-primary/10 text-primary' : ''}`}
                        title="Justify"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                    </Button>
                </div>

                {/* Font Size & Color */}
                <div className="flex gap-1 pr-2 border-r relative">
                    <div className="relative" ref={fontSizeMenuRef}>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setShowFontSizeMenu(!showFontSizeMenu);
                                setShowColorMenu(false);
                            }}
                            className="h-8 px-3 text-xs"
                            title="Font Size"
                        >
                            Aa
                        </Button>
                        {showFontSizeMenu && (
                            <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-50 p-2 min-w-[120px]">
                                {[12, 14, 16, 18, 20, 24, 28, 32, 36, 48].map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => {
                                            editor.chain().focus().setFontSize(size.toString()).run();
                                            setShowFontSizeMenu(false);
                                        }}
                                        className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted rounded"
                                    >
                                        {size}px
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="relative" ref={colorMenuRef}>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setShowColorMenu(!showColorMenu);
                                setShowFontSizeMenu(false);
                            }}
                            className="h-8 px-3 text-xs"
                            title="Text Color"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v11a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                            </svg>
                        </Button>
                        {showColorMenu && (
                            <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-50 p-2 grid grid-cols-6 gap-1">
                                {['#000000', '#374151', '#6B7280', '#9CA3AF', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F97316', '#14B8A6'].map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => {
                                            editor.chain().focus().setColor(color).run();
                                            setShowColorMenu(false);
                                        }}
                                        className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                                        style={{ backgroundColor: color }}
                                        title={color}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Lists */}
                <div className="flex gap-1 pr-2 border-r">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        className={`h-8 w-8 p-0 ${editor.isActive('bulletList') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Bullet List"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6 4a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zM4 9a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zm0 5a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        className={`h-8 w-8 p-0 ${editor.isActive('orderedList') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Numbered List"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 9a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                        </svg>
                    </Button>
                </div>

                {/* Media & Embeds */}
                <div className="flex gap-1 pr-2 border-r">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowImageUpload(!showImageUpload)}
                        className="h-8 px-3 text-xs"
                        title="Upload Image"
                    >
                        🖼️ Image
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowVideoUpload(!showVideoUpload)}
                        className="h-8 px-3 text-xs"
                        title="Upload Video"
                    >
                        🎥 Video
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addYouTube}
                        className="h-8 px-3 text-xs"
                        title="YouTube"
                    >
                        ▶️ YouTube
                    </Button>
                </div>

                {/* Social Embeds */}
                <div className="flex gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addInstagram}
                        className="h-8 px-3 text-xs"
                        title="Instagram"
                    >
                        📷 Instagram
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addTwitter}
                        className="h-8 px-3 text-xs"
                        title="Twitter/X"
                    >
                        🐦 Twitter
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addTikTok}
                        className="h-8 px-3 text-xs"
                        title="TikTok"
                    >
                        🎵 TikTok
                    </Button>
                </div>

                {/* Link */}
                <div className="flex gap-1 ml-auto">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            const url = prompt('Enter URL:');
                            if (url) {
                                editor.chain().focus().setLink({ href: url }).run();
                            }
                        }}
                        className={`h-8 w-8 p-0 ${editor.isActive('link') ? 'bg-primary/10 text-primary' : ''}`}
                        title="Add Link"
                    >
                        🔗
                    </Button>
                </div>
            </div>

            {/* Image Upload Panel */}
            {showImageUpload && (
                <div className="p-6 bg-muted/20 border-b">
                    <MediaUpload
                        type="image"
                        onUpload={(url) => {
                            editor.chain().focus().setImage({ src: url }).run();
                            setShowImageUpload(false);
                        }}
                    />
                    <div className="mt-4 flex gap-2 items-center">
                        <span className="text-sm text-muted-foreground">Image Alignment:</span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const { from } = editor.state.selection;
                                const imageNode = editor.state.doc.nodeAt(from);
                                if (imageNode && imageNode.type.name === 'image') {
                                    editor.chain().focus().updateAttributes('image', { 
                                        style: 'display: block; margin: 0 auto;' 
                                    }).run();
                                }
                            }}
                        >
                            Center
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const { from } = editor.state.selection;
                                const imageNode = editor.state.doc.nodeAt(from);
                                if (imageNode && imageNode.type.name === 'image') {
                                    editor.chain().focus().updateAttributes('image', { 
                                        style: 'display: block; float: left; margin-right: 1rem;' 
                                    }).run();
                                }
                            }}
                        >
                            Left
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const { from } = editor.state.selection;
                                const imageNode = editor.state.doc.nodeAt(from);
                                if (imageNode && imageNode.type.name === 'image') {
                                    editor.chain().focus().updateAttributes('image', { 
                                        style: 'display: block; float: right; margin-left: 1rem;' 
                                    }).run();
                                }
                            }}
                        >
                            Right
                        </Button>
                    </div>
                </div>
            )}

            {/* Video Upload Panel */}
            {showVideoUpload && (
                <div className="p-6 bg-muted/20 border-b">
                    <MediaUpload
                        type="video"
                        onUpload={(url) => {
                            // Insert video as HTML
                            editor.chain().focus().insertContent(`
                <video controls class="rounded-lg max-w-full">
                  <source src="${url}" type="video/mp4">
                </video>
              `).run();
                            setShowVideoUpload(false);
                        }}
                    />
                </div>
            )}

            {/* Editor */}
            <EditorContent editor={editor} />
        </div>
    );
}
