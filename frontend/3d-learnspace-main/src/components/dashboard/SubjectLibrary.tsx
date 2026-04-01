import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, CheckCircle, Info, Lock, ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";

type Subject = {
    id: number;
    name: string;
    description: string;
    icon_name: string;
    is_subscribed: boolean;
};

interface SubjectLibraryProps {
    onlySubscribed?: boolean;
}

const SubjectLibrary = ({ onlySubscribed = false }: SubjectLibraryProps) => {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubjects();
    }, [onlySubscribed]);

    const fetchSubjects = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/subjects/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            let data = await res.json();
            if (onlySubscribed) {
                data = data.filter((s: Subject) => s.is_subscribed);
            }
            setSubjects(data);
        } catch (error) {
            toast.error("Failed to load subjects");
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async (subjectId: number) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/subscriptions/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({ subject: subjectId }),
            });

            if (res.ok) {
                toast.success("Subscribed successfully!");
                fetchSubjects();
            } else {
                toast.error("Subscription failed");
            }
        } catch (error) {
            toast.error("Connectivity error");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            <div className="text-center space-y-4">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-extrabold tracking-tight"
                >
                    Explore <span className="gradient-text">Every Subject</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-muted-foreground text-lg max-w-2xl mx-auto"
                >
                    From molecular chemistry to ancient monuments, our library covers curriculum-aligned 3D models across all major disciplines.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {subjects.map((subject, index) => (
                    <motion.div
                        key={subject.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="glass group hover-lift border-primary/10 overflow-hidden flex flex-col h-full bg-gradient-to-b from-white/5 to-transparent">
                            <CardHeader className="relative">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 shadow-lg ${subject.is_subscribed ? 'bg-green-500/20' : 'bg-primary/20'}`}>
                                    <BookOpen className={`w-7 h-7 ${subject.is_subscribed ? 'text-green-500' : 'text-primary'}`} />
                                </div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-2xl font-bold">{subject.name}</CardTitle>
                                        <CardDescription className="line-clamp-2 mt-2 text-base">{subject.description}</CardDescription>
                                    </div>
                                    {subject.is_subscribed && (
                                        <CheckCircle className="w-6 h-6 text-green-500 shrink-0" />
                                    )}
                                </div>
                            </CardHeader>

                            <CardContent className="flex-1">
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">120 models</Badge>
                                    <Badge variant="outline" className="border-accent/40 text-accent">AR Ready</Badge>
                                </div>
                            </CardContent>

                            <CardFooter className="pt-4 border-t border-white/5 bg-white/5">
                                {subject.is_subscribed ? (
                                    <Button
                                        className="w-full bg-green-500/20 hover:bg-green-500/30 text-green-500 border border-green-500/50"
                                        onClick={() => navigate(`/dashboard/subjects/${subject.id}`)}
                                    >
                                        Enter Library <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                ) : (
                                    <div className="w-full flex flex-col gap-2">
                                        <Button
                                            variant="outline"
                                            className="w-full border-primary/50 text-primary hover:bg-primary/10"
                                            onClick={() => navigate(`/dashboard/subjects/${subject.id}`)}
                                        >
                                            <Info className="w-4 h-4 mr-2" /> Free Preview
                                        </Button>
                                        <Button
                                            className="w-full bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/20"
                                            onClick={() => handleSubscribe(subject.id)}
                                        >
                                            <Sparkles className="w-4 h-4 mr-2" /> Subscribe
                                        </Button>
                                    </div>
                                )}
                            </CardFooter>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default SubjectLibrary;
