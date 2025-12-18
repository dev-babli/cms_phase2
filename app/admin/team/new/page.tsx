"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import type { TeamMember } from "@/lib/cms/types";

export default function NewTeamMember() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [formData, setFormData] = useState<Partial<TeamMember>>({
        name: "",
        position: "",
        bio: "",
        image: "",
        email: "",
        linkedin: "",
        twitter: "",
        order_index: 0,
        published: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name?.trim()) {
            alert("Please enter a name for the team member");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/cms/team", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                router.push("/admin/team");
            } else {
                const data = await res.json();
                alert(`Failed to create team member: ${data.error || 'Unknown error'}`);
                console.error('Team member creation failed:', data);
            }
        } catch (error) {
            console.error('Error creating team member:', error);
            alert(`Error creating team member: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);

        try {
            const formDataUpload = new FormData();
            formDataUpload.append("file", file);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formDataUpload,
            });

            const contentType = res.headers.get('content-type');
            const isJson = contentType?.includes('application/json');

            if (res.ok) {
                let data;
                try {
                    if (isJson) {
                        data = await res.json();
                    } else {
                        const text = await res.text();
                        throw new Error(`Expected JSON but got: ${text.substring(0, 100)}`);
                    }
                } catch (parseError: any) {
                    console.error('Failed to parse response:', parseError);
                    alert(`Upload error: Failed to parse server response. ${parseError.message}`);
                    return;
                }

                if (data.success && data.data) {
                    setFormData(prev => ({ ...prev, image: data.data.url }));
                } else {
                    alert(`Upload failed: ${data.error || 'Unknown error'}`);
                }
            } else {
                let errorMessage = 'Upload failed';
                try {
                    if (isJson) {
                        const errorData = await res.json();
                        errorMessage = errorData.error || errorMessage;
                    } else {
                        const text = await res.text();
                        errorMessage = text || res.statusText || errorMessage;
                    }
                } catch (parseError) {
                    errorMessage = res.statusText || `HTTP ${res.status}`;
                }
                alert(`Upload failed: ${errorMessage}`);
            }
        } catch (error: any) {
            console.error('Upload error:', error);
            const errorMessage = error?.message || 'Network error. Please check your connection.';
            alert(`Upload error: ${errorMessage}`);
        } finally {
            setUploadingImage(false);
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm">
                <div className="px-6 py-4">
                    <div className="max-w-5xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/team">
                                <button className="text-muted-foreground hover:text-foreground transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                </button>
                            </Link>
                            <h1 className="text-lg font-semibold">New Team Member</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push("/admin/team")}
                            >
                                Cancel
                            </Button>
                            <Button onClick={handleSubmit} disabled={loading}>
                                {loading ? "Creating..." : "Create Team Member"}
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="px-6 py-12">
                <div className="max-w-3xl mx-auto">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label className="text-sm font-medium">Name *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="John Doe"
                                    className="mt-2"
                                    required
                                />
                            </div>

                            <div>
                                <Label className="text-sm font-medium">Position</Label>
                                <Input
                                    value={formData.position}
                                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                    placeholder="CEO, CTO, etc."
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Biography</Label>
                            <Textarea
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                placeholder="Brief biography..."
                                className="mt-2"
                                rows={4}
                            />
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Profile Image</Label>
                            {formData.image ? (
                                <div className="mt-2 space-y-3">
                                    <div className="rounded-lg overflow-hidden border w-32 h-32">
                                        <img
                                            src={formData.image}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, image: "" })}
                                        >
                                            Remove
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={uploadingImage}
                                            onClick={() => document.getElementById('change-image-input')?.click()}
                                        >
                                            {uploadingImage ? "Uploading..." : "Change Image"}
                                        </Button>
                                        <input
                                            id="change-image-input"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            disabled={uploadingImage}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full h-32 border-dashed"
                                        disabled={uploadingImage}
                                        onClick={() => document.getElementById('image-input')?.click()}
                                    >
                                        <span className="flex flex-col items-center justify-center gap-2">
                                            {uploadingImage ? (
                                                <>
                                                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                                    <span className="text-sm">Uploading...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span className="text-sm font-medium">Click to upload image</span>
                                                </>
                                            )}
                                        </span>
                                    </Button>
                                    <input
                                        id="image-input"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="hidden"
                                        disabled={uploadingImage}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label className="text-sm font-medium">Email</Label>
                                <Input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="john@example.com"
                                    className="mt-2"
                                />
                            </div>

                            <div>
                                <Label className="text-sm font-medium">Order Index</Label>
                                <Input
                                    type="number"
                                    value={formData.order_index || 0}
                                    onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 })}
                                    className="mt-2"
                                />
                                <p className="text-xs text-muted-foreground mt-1">Lower numbers appear first</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label className="text-sm font-medium">LinkedIn URL</Label>
                                <Input
                                    type="url"
                                    value={formData.linkedin}
                                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                    placeholder="https://linkedin.com/in/..."
                                    className="mt-2"
                                />
                            </div>

                            <div>
                                <Label className="text-sm font-medium">Twitter URL</Label>
                                <Input
                                    type="url"
                                    value={formData.twitter}
                                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                    placeholder="https://twitter.com/..."
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="published"
                                checked={formData.published}
                                onCheckedChange={(checked) =>
                                    setFormData({ ...formData, published: !!checked })
                                }
                            />
                            <Label htmlFor="published" className="cursor-pointer">
                                Published (visible on site)
                            </Label>
                        </div>

                        <div className="flex items-center gap-4 pt-6 border-t">
                            <Button
                                type="submit"
                                size="lg"
                                disabled={loading}
                                className="premium-button"
                            >
                                {loading ? "Creating..." : "Create Team Member"}
                            </Button>
                            <Link href="/admin/team">
                                <Button type="button" variant="outline" size="lg">
                                    Cancel
                                </Button>
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

