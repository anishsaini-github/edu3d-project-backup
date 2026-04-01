import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, ChevronRight, BookOpen, Layers, FileText, Cuboid, FlaskConical, Atom, Heart, Calculator, Cpu, Palette, Globe2, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

type Subject = { id: number; name: string; description: string; icon_name: string };
type Chapter = { id: number; name: string; subject: number; order: number };
type Topic = { id: number; name: string; chapter: number; theory: string; is_preview: boolean; image?: string };

const subjectThemes = [
    { name: 'Chemistry', icon_name: 'FlaskConical', icon: FlaskConical, gradient: 'from-emerald-500 to-teal-600' },
    { name: 'Physics', icon_name: 'Atom', icon: Atom, gradient: 'from-blue-500 to-indigo-600' },
    { name: 'Biology', icon_name: 'Heart', icon: Heart, gradient: 'from-rose-500 to-pink-600' },
    { name: 'Math', icon_name: 'Calculator', icon: Calculator, gradient: 'from-amber-500 to-orange-600' },
    { name: 'Engineering', icon_name: 'Cpu', icon: Cpu, gradient: 'from-slate-500 to-zinc-600' },
    { name: 'Design', icon_name: 'Palette', icon: Palette, gradient: 'from-purple-500 to-violet-600' },
    { name: 'Geography', icon_name: 'Globe2', icon: Globe2, gradient: 'from-cyan-500 to-blue-600' },
    { name: 'History', icon_name: 'Building', icon: Building, gradient: 'from-amber-600 to-yellow-600' },
];

const ManageSubjects = () => {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);

    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);

    const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
    const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
    const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);

    const [newSubject, setNewSubject] = useState({ name: "", description: "", icon_name: "BookOpen", image: null as File | null });
    const [newChapter, setNewChapter] = useState({ name: "" });
    const [newTopic, setNewTopic] = useState({ name: "", theory: "", is_preview: false, file: null as File | null, imageFile: null as File | null });
    const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        const res = await fetch(`${API_BASE_URL}/api/models/subjects/`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setSubjects(data);
    };

    const fetchChapters = async (subjectId: number) => {
        const res = await fetch(`${API_BASE_URL}/api/models/chapters/?subject_id=${subjectId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setChapters(data);
    };

    const fetchTopics = async (chapterId: number) => {
        const res = await fetch(`${API_BASE_URL}/api/models/topics/?chapter_id=${chapterId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setTopics(data);
    };

    const handleCreateSubject = async () => {
        const formData = new FormData();
        formData.append("name", newSubject.name);
        formData.append("description", newSubject.description);
        formData.append("icon_name", newSubject.icon_name);
        if (newSubject.image) {
            formData.append("image", newSubject.image);
        }

        const res = await fetch(`${API_BASE_URL}/api/models/subjects/`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: formData,
        });
        if (res.ok) {
            toast.success("Subject created");
            fetchSubjects();
            setIsSubjectModalOpen(false);
            setNewSubject({ name: "", description: "", icon_name: "BookOpen", image: null });
        }
    };

    const handleCreateChapter = async () => {
        if (!selectedSubject) return;
        const res = await fetch(`${API_BASE_URL}/api/models/chapters/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({ ...newChapter, subject: selectedSubject.id }),
        });
        if (res.ok) {
            toast.success("Chapter created");
            fetchChapters(selectedSubject.id);
            setIsChapterModalOpen(false);
            setNewChapter({ name: "" });
        }
    };

    const [isCreatingTopic, setIsCreatingTopic] = useState(false);

    const handleEditTopic = (topic: Topic) => {
        setEditingTopic(topic);
        setNewTopic({
            name: topic.name,
            theory: topic.theory,
            is_preview: topic.is_preview,
            file: null, // Files cannot be pre-filled for security
            imageFile: null
        });
        setIsTopicModalOpen(true);
    };

    const handleSaveTopic = async () => {
        if (!selectedChapter) return;
        setIsCreatingTopic(true);

        const formData = new FormData();
        formData.append("name", newTopic.name);
        formData.append("theory", newTopic.theory || "");
        formData.append("is_preview", String(newTopic.is_preview));
        formData.append("chapter", String(selectedChapter.id));
        if (newTopic.file) {
            formData.append("model_file", newTopic.file);
        }
        if (newTopic.imageFile) {
            formData.append("image", newTopic.imageFile);
        }

        try {
            const url = editingTopic
                ? `${API_BASE_URL}/api/models/topics/${editingTopic.id}/`
                : `${API_BASE_URL}/api/models/topics/`;

            const method = editingTopic ? "PATCH" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: formData,
            });

            if (res.ok) {
                toast.success(editingTopic ? "Topic updated" : "Topic created successfully");
                fetchTopics(selectedChapter.id);
                setIsTopicModalOpen(false);
                setNewTopic({ name: "", theory: "", is_preview: false, file: null, imageFile: null });
                setEditingTopic(null);
            } else {
                const data = await res.json();
                console.error("Topic save failed:", data);
                toast.error(typeof data === 'object' ? JSON.stringify(data) : "Failed to save topic");
            }
        } catch (error) {
            console.error("Network error saving topic:", error);
            toast.error("Network error. Please check your connection.");
        } finally {
            setIsCreatingTopic(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold gradient-text">Manage Subjects</h1>
                    <p className="text-muted-foreground">Add subjects, chapters and 3D topics</p>
                </div>
                <Button onClick={() => setIsSubjectModalOpen(true)} className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" /> Add Subject
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Subjects List */}
                <Card className="glass border-primary/10">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-primary" /> Subjects
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {subjects.map((s) => (
                            <div
                                key={s.id}
                                onClick={() => { setSelectedSubject(s); fetchChapters(s.id); setSelectedChapter(null); setTopics([]); }}
                                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between group ${selectedSubject?.id === s.id ? 'bg-primary/20 border-primary' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                <span className="font-medium">{s.name}</span>
                                <ChevronRight className={`w-4 h-4 transition-transform ${selectedSubject?.id === s.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Chapters List */}
                <Card className="glass border-primary/10">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Layers className="w-5 h-5 text-accent" /> Chapters
                        </CardTitle>
                        {selectedSubject && (
                            <Button size="sm" variant="ghost" onClick={() => setIsChapterModalOpen(true)}>
                                <Plus className="w-4 h-4" />
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {!selectedSubject ? (
                            <p className="text-center py-8 text-muted-foreground text-sm italic">Select a subject first</p>
                        ) : (
                            chapters.map((c) => (
                                <div
                                    key={c.id}
                                    onClick={() => { setSelectedChapter(c); fetchTopics(c.id); }}
                                    className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between group ${selectedChapter?.id === c.id ? 'bg-accent/20 border-accent' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                >
                                    <span className="font-medium">{c.name}</span>
                                    <ChevronRight className={`w-4 h-4 transition-transform ${selectedChapter?.id === c.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                {/* Topics List */}
                <Card className="glass border-primary/10">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <FileText className="w-5 h-5 text-secondary" /> Topics
                        </CardTitle>
                        {selectedChapter && (
                            <Button size="sm" variant="ghost" onClick={() => setIsTopicModalOpen(true)}>
                                <Plus className="w-4 h-4" />
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {!selectedChapter ? (
                            <p className="text-center py-8 text-muted-foreground text-sm italic">Select a chapter first</p>
                        ) : (
                            topics.map((t) => (
                                <div
                                    key={t.id}
                                    className="p-3 rounded-lg border bg-white/5 border-white/5 flex items-center justify-between group"
                                >
                                    <div className="flex flex-col">
                                        <span className="font-medium">{t.name}</span>
                                        <span className="text-[10px] text-muted-foreground uppercase">{t.is_preview ? 'Preview Only' : 'Full Access'}</span>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-8 w-8 p-0 text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                                            onClick={() => handleEditTopic(t)}
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </Button>
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-500/10">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Add Subject Modal */}
            <Dialog open={isSubjectModalOpen} onOpenChange={setIsSubjectModalOpen}>
                <DialogContent className="glass border-primary/20">
                    <DialogHeader>
                        <DialogTitle>Add New Subject</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Subject Name</Label>
                            <Input value={newSubject.name} onChange={e => setNewSubject(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Chemistry" />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea value={newSubject.description} onChange={e => setNewSubject(p => ({ ...p, description: e.target.value }))} placeholder="Briefly describe the subject" />
                        </div>
                        <div className="space-y-3">
                            <Label>Icon & Color Theme</Label>
                            <div className="grid grid-cols-4 gap-2">
                                {subjectThemes.map((theme) => (
                                    <div
                                        key={theme.icon_name}
                                        onClick={() => setNewSubject(p => ({ ...p, icon_name: theme.icon_name }))}
                                        className={`cursor-pointer p-2 rounded-xl border flex items-center justify-center transition-all ${newSubject.icon_name === theme.icon_name ? 'bg-primary/20 border-primary ring-2 ring-primary/50' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                        title={theme.name}
                                    >
                                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${theme.gradient} flex items-center justify-center`}>
                                            <theme.icon className="w-4 h-4 text-white" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground">Select a theme to customize how this subject appears on the home page.</p>
                        </div>
                        <div className="space-y-2 border-t border-white/5 pt-4">
                            <Label>Or Upload Custom Icon/Image</Label>
                            <Input
                                type="file"
                                accept="image/*"
                                onChange={e => setNewSubject(p => ({ ...p, image: e.target.files?.[0] || null }))}
                                className="bg-white/5 border-white/10"
                            />
                            {newSubject.image && (
                                <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                                    <Plus className="w-3 h-3" /> {newSubject.image.name} selected
                                </p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsSubjectModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateSubject}>Create Subject</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Chapter Modal */}
            <Dialog open={isChapterModalOpen} onOpenChange={setIsChapterModalOpen}>
                <DialogContent className="glass border-primary/20">
                    <DialogHeader>
                        <DialogTitle>Add New Chapter to {selectedSubject?.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Chapter Name</Label>
                            <Input value={newChapter.name} onChange={e => setNewChapter(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Atomic Structure" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsChapterModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateChapter}>Create Chapter</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add/Edit Topic Modal */}
            <Dialog open={isTopicModalOpen} onOpenChange={(open) => {
                setIsTopicModalOpen(open);
                if (!open) {
                    setEditingTopic(null);
                    setNewTopic({ name: "", theory: "", is_preview: false, file: null, imageFile: null });
                }
            }}>
                <DialogContent className="glass border-primary/20 max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingTopic ? "Edit Topic" : `Add New Topic to ${selectedChapter?.name}`}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                        <div className="space-y-2">
                            <Label>Topic Name</Label>
                            <Input value={newTopic.name} onChange={e => setNewTopic(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Bohr Model" />
                        </div>
                        <div className="space-y-2">
                            <Label>Theory Content</Label>
                            <Textarea
                                value={newTopic.theory}
                                onChange={e => setNewTopic(p => ({ ...p, theory: e.target.value }))}
                                rows={8}
                                placeholder="Explain the concept..."
                                className="font-mono whitespace-pre-wrap"
                            />
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>3D Model File (.glb, .obj) {editingTopic && "(Leave empty to keep current)"}</Label>
                                <Input type="file" onChange={e => setNewTopic(p => ({ ...p, file: e.target.files?.[0] || null }))} accept=".glb,.obj" />
                            </div>
                            <div className="space-y-2">
                                <Label>Image File (.jpg, .png) {editingTopic && "(Leave empty to keep current)"}</Label>
                                <Input type="file" onChange={e => setNewTopic(p => ({ ...p, imageFile: e.target.files?.[0] || null }))} accept="image/*" />
                            </div>
                            <div className="flex items-center space-x-2 pt-4">
                                <input
                                    type="checkbox"
                                    id="is_preview_toggle"
                                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    checked={newTopic.is_preview}
                                    onChange={e => setNewTopic(p => ({ ...p, is_preview: e.target.checked }))}
                                />
                                <Label htmlFor="is_preview_toggle" className="cursor-pointer">Mark as Free Preview</Label>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTopicModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveTopic} disabled={isCreatingTopic}>
                            {isCreatingTopic ? "Saving..." : (editingTopic ? "Save Changes" : "Create Topic")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ManageSubjects;
