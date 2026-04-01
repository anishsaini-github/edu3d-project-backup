import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronRight, Layers, FileText, Lock, Unlock, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "../../config/api";
import { toast } from "sonner";

type Subject = { id: number; name: string; is_subscribed: boolean };
type Chapter = { id: number; name: string };
type Topic = { id: number; name: string; is_preview: boolean; image: string | null };

const SubjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [subject, setSubject] = useState<Subject | null>(null);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [expandedChapter, setExpandedChapter] = useState<number | null>(null);
    const [topics, setTopics] = useState<Record<number, Topic[]>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubjectInfo();
        fetchChapters();
    }, [id]);

    const fetchSubjectInfo = async () => {
        const res = await fetch(`${API_BASE_URL}/api/models/subjects/${id}/`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setSubject(data);
    };

    const fetchChapters = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/chapters/?subject_id=${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setChapters(data);
            if (data.length > 0) {
                setExpandedChapter(data[0].id);
                fetchTopics(data[0].id);
            }
        } catch (error) {
            toast.error("Failed to load chapters");
        } finally {
            setLoading(false);
        }
    };

    const fetchTopics = async (chapterId: number) => {
        if (topics[chapterId]) return;
        const res = await fetch(`${API_BASE_URL}/api/models/topics/?chapter_id=${chapterId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setTopics(prev => ({ ...prev, [chapterId]: data }));
    };

    const toggleChapter = (chapterId: number) => {
        if (expandedChapter === chapterId) {
            setExpandedChapter(null);
        } else {
            setExpandedChapter(chapterId);
            fetchTopics(chapterId);
        }
    };

    if (loading) return <div className="text-center py-20 animate-pulse">Loading curriculum...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate("/dashboard/library")} className="group">
                    <ChevronRight className="w-4 h-4 rotate-180 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Library
                </Button>
            </div>

            <div className="space-y-4">
                <div className="flex items-baseline gap-3">
                    <h1 className="text-4xl font-black gradient-text uppercase tracking-tighter">{subject?.name}</h1>
                    <Badge variant={subject?.is_subscribed ? "default" : "outline"} className={subject?.is_subscribed ? "bg-green-500/20 text-green-500 border-green-500/50" : "bg-orange-500/10 text-orange-500 border-orange-500/50"}>
                        {subject?.is_subscribed ? "Full Access" : "Preview Mode"}
                    </Badge>
                </div>
                <p className="text-muted-foreground text-lg italic">Master the concepts through interactive 3D exploration and detailed theory.</p>
            </div>

            <div className="grid gap-4">
                {chapters.map((chapter) => (
                    <Card key={chapter.id} className={`glass overflow-hidden transition-all border-white/5 ${expandedChapter === chapter.id ? 'ring-1 ring-primary/30' : ''}`}>
                        <div
                            className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                            onClick={() => toggleChapter(chapter.id)}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                    <Layers className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">{chapter.name}</h3>
                                    <p className="text-xs text-muted-foreground">{topics[chapter.id]?.length || 0} Topics available</p>
                                </div>
                            </div>
                            <ChevronRight className={`w-6 h-6 text-muted-foreground transition-transform ${expandedChapter === chapter.id ? 'rotate-90' : ''}`} />
                        </div>

                        {expandedChapter === chapter.id && (
                            <CardContent className="px-6 pb-6 pt-0 space-y-2">
                                <div className="h-px bg-white/5 mb-4" />
                                {topics[chapter.id]?.map((topic) => (
                                    <div
                                        key={topic.id}
                                        className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                                        onClick={() => {
                                            console.log("Navigating to topic:", topic.id);
                                            navigate(`/dashboard/topics/${topic.id}`);
                                        }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${topic.is_preview || subject?.is_subscribed ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                                                {topic.is_preview || subject?.is_subscribed ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                            </div>
                                            <span className="font-semibold text-lg">{topic.name}</span>
                                            {topic.is_preview && <Badge variant="outline" className="text-[10px] h-5 bg-green-500/10 text-green-500 border-green-500/20">Free Preview</Badge>}
                                        </div>
                                        <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            View Topic <PlayCircle className="w-4 h-4 ml-2" />
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                        )}
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default SubjectDetail;
