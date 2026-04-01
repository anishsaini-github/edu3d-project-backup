import { useState, useEffect } from "react";
import { Trophy, Flame, Target, Award, Star, BookOpen, Users, FileText, CheckCircle2, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE_URL } from "../../config/api";
import { toast } from "sonner";

type Achievement = {
    id: number;
    title: string;
    description: string;
    icon_name: string;
    category: 'LEARNING' | 'ASSIGNMENT' | 'COLLABORATION' | 'STREAK' | 'SPECIAL';
    xp_reward: number;
    code: string;
};

type UserAchievement = {
    id: number;
    achievement: Achievement;
    earned_at: string;
};

type ProgressData = {
    total_xp: number;
    level: number;
    streak_count: number;
    longest_streak: number;
    models_viewed_count: number;
    assignments_completed_count: number;
    collaborations_joined_count: number;
};

const AchievementDashboard = () => {
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [earnedBadges, setEarnedBadges] = useState<UserAchievement[]>([]);
    const [progress, setProgress] = useState<ProgressData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

            const [achRes, earnedRes, progRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/achievements/badges/`, { headers }),
                fetch(`${API_BASE_URL}/api/achievements/earned/`, { headers }),
                fetch(`${API_BASE_URL}/api/achievements/progress/my_progress/`, { headers })
            ]);

            const [achData, earnedData, progData] = await Promise.all([
                achRes.json(), earnedRes.json(), progRes.json()
            ]);

            setAchievements(achData);
            setEarnedBadges(earnedData);
            setProgress(progData);
        } catch (error) {
            toast.error("Failed to load achievements");
        } finally {
            setLoading(false);
        }
    };

    if (loading || !progress) return <div className="p-8 text-center">Loading your legacy...</div>;

    const nextLevelXP = 100;
    const currentXPProgess = progress.total_xp % nextLevelXP;
    const progressPercentage = (currentXPProgess / nextLevelXP) * 100;

    const isEarned = (code: string) => earnedBadges.some(b => b.achievement.code === code);

    const getIcon = (name: string, earned: boolean) => {
        const props = { className: `w-8 h-8 ${earned ? 'text-primary' : 'text-muted-foreground/40'}` };
        switch (name) {
            case 'Box': return <BookOpen {...props} />;
            case 'Search': return <Target {...props} />;
            case 'Rotate3d': return <Award {...props} />;
            case 'CheckSquare': return <CheckCircle2 {...props} />;
            case 'Trophy': return <Trophy {...props} />;
            case 'FileText': return <FileText {...props} />;
            case 'Clock': return <Flame {...props} />;
            case 'Star': return <Star {...props} />;
            case 'Users': return <Users {...props} />;
            default: return <Award {...props} />;
        }
    };

    const categories = [
        { id: 'LEARNING', label: 'Learning', icon: BookOpen },
        { id: 'ASSIGNMENT', label: 'Assignments', icon: FileText },
        { id: 'COLLABORATION', label: 'Collaboration', icon: Users },
        { id: 'STREAK', label: 'Streaks', icon: Flame },
    ];

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="glass border-primary/20 bg-primary/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Trophy className="w-24 h-24" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardDescription>Current Level</CardDescription>
                        <CardTitle className="text-4xl font-black">Lvl {progress.level}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold">
                                <span>{currentXPProgess} / {nextLevelXP} XP</span>
                                <span className="text-primary">Next Level {progress.level + 1}</span>
                            </div>
                            <Progress value={progressPercentage} className="h-2 bg-white/5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass border-orange-500/20 bg-orange-500/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Flame className="w-24 h-24 text-orange-500" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardDescription>Daily Streak</CardDescription>
                        <CardTitle className="text-4xl font-black flex items-center gap-2">
                            {progress.streak_count} <Flame className="w-8 h-8 text-orange-500 fill-orange-500" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground font-medium italic">
                            Longest streak: {progress.longest_streak} days
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass border-purple-500/20 bg-purple-500/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Star className="w-24 h-24 text-purple-500" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardDescription>Total XP Earned</CardDescription>
                        <CardTitle className="text-4xl font-black">{progress.total_xp}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20">
                                Global Rank #TBD
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Badges Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold gradient-text">My Badges</h2>
                        <p className="text-muted-foreground">Collect them all to become a Master</p>
                    </div>
                    <div className="flex gap-2 text-sm font-bold bg-white/5 px-4 py-2 rounded-full border border-white/10">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        {earnedBadges.length} / {achievements.length} Collected
                    </div>
                </div>

                <Tabs defaultValue="LEARNING" className="w-full">
                    <TabsList className="bg-white/5 border border-white/10 w-full justify-start overflow-x-auto h-auto p-1">
                        {categories.map(cat => (
                            <TabsTrigger
                                key={cat.id}
                                value={cat.id}
                                className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white transition-all rounded-lg"
                            >
                                <cat.icon className="w-4 h-4" />
                                {cat.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <AnimatePresence mode="wait">
                        {categories.map(cat => (
                            <TabsContent key={cat.id} value={cat.id} className="mt-6">
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4"
                                >
                                    {achievements.filter(a => a.category === cat.id).map(ach => {
                                        const earned = isEarned(ach.code);
                                        return (
                                            <Card key={ach.id} className={`glass overflow-hidden transition-all duration-300 ${earned ? 'border-primary/40 bg-primary/5' : 'opacity-60 saturate-50'}`}>
                                                <CardContent className="p-6 flex flex-col items-center text-center space-y-3">
                                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${earned ? 'bg-primary/20 scale-110 rotate-3 shadow-lg shadow-primary/20' : 'bg-white/5 grayscale'}`}>
                                                        {earned ? getIcon(ach.icon_name, true) : <Lock className="w-6 h-6 text-muted-foreground/30" />}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-sm leading-tight">{ach.title}</h4>
                                                        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{ach.description}</p>
                                                    </div>
                                                    <Badge variant="secondary" className="text-[10px] bg-white/5">
                                                        +{ach.xp_reward} XP
                                                    </Badge>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </motion.div>
                            </TabsContent>
                        ))}
                    </AnimatePresence>
                </Tabs>
            </div>
        </div>
    );
};

export default AchievementDashboard;
