import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Book, Cuboid, ChevronLeft, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ModelViewer from "@/components/3d/ModelViewer";
import { API_BASE_URL } from "../../config/api";
import { showAchievementToast } from "@/utils/achievement";

type Topic = {
    id: number;
    name: string;
    model_file: string | null;
    image: string | null;
    theory: string;
    is_preview: boolean;
};

const TopicViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [topic, setTopic] = useState<Topic | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTopic();
    }, [id]);

    const fetchTopic = async () => {
        console.log("TopicViewer: Fetching topic ID:", id);
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/topics/${id}/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            if (!res.ok) {
                console.error("TopicViewer: Fetch failed with status:", res.status);
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            const data = await res.json();
            console.log("TopicViewer: Fetched data:", data);
            setTopic(data);

            if (data.achievement_earned) {
                showAchievementToast(data.achievement_earned);
            }
        } catch (error) {
            console.error("TopicViewer: Error fetching topic:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-20 animate-pulse">Unfolding topic...</div>;
    if (!topic) return <div className="text-center py-20">Topic not found.</div>;

    const isLocked = !topic.model_file && !topic.is_preview;

    return (
        <div className="h-full flex flex-col space-y-6">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => navigate(-1)} className="group">
                    <ChevronLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Back
                </Button>
                <h2 className="text-2xl font-bold gradient-text">{topic.name}</h2>
                <div className="w-20" />
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
                {/* Left: 3D Viewer */}
                <Card className="glass overflow-hidden border-white/10 relative">
                    {isLocked ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md z-10 p-8 text-center">
                            <div className="w-16 h-16 rounded-full bg-orange-500/20 flex items-center justify-center mb-6">
                                <Lock className="w-8 h-8 text-orange-500" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Subject Subscription Required</h3>
                            <p className="text-muted-foreground mb-6 max-w-sm">
                                Unlock high-fidelity interactive 3D models and advanced learning materials.
                            </p>
                            <Button className="bg-gradient-to-r from-primary to-accent">
                                <Sparkles className="w-4 h-4 mr-2" /> Upgrade Account
                            </Button>
                        </div>
                    ) : null}

                    <div className="h-full min-h-[400px]">
                        {topic.model_file ? (
                            <ModelViewer url={topic.model_file} />
                        ) : topic.image ? (
                            <div className="h-full w-full flex items-center justify-center bg-black/20">
                                <img
                                    src={topic.image}
                                    alt={topic.name}
                                    className="max-h-full max-w-full object-contain shadow-2xl rounded-lg"
                                />
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full bg-white/5 opacity-50">
                                <Cuboid className="w-20 h-20" />
                            </div>
                        )}
                    </div>
                </Card>

                {/* Right: Theory & Interactive Content */}
                <Card className="glass border-white/10 flex flex-col">
                    <Tabs defaultValue="theory" className="flex flex-col h-full">
                        <div className="px-6 pt-4 border-b border-white/5">
                            <TabsList className="bg-white/5 border border-white/10 w-full">
                                <TabsTrigger value="theory" className="flex-1 gap-2"><Book className="w-4 h-4" /> Theory</TabsTrigger>
                                <TabsTrigger value="interactive" className="flex-1 gap-2 disabled:opacity-50" disabled>Interactive</TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent value="theory" className="flex-1 p-6 overflow-y-auto">
                            <div className="prose prose-invert max-w-none">
                                <p className="text-lg leading-relaxed whitespace-pre-wrap text-muted-foreground">
                                    {topic.theory}
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </Card>
            </div>
        </div>
    );
};

export default TopicViewer;
