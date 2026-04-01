import { useState, useEffect } from "react";
import { Trophy, Medal, Crown, Star, Flame, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { API_BASE_URL } from "../../config/api";
import { toast } from "sonner";
import { motion } from "framer-motion";

type LeaderboardEntry = {
    username: string;
    total_xp: number;
    level: number;
    streak_count: number;
};

const Leaderboard = () => {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/achievements/progress/leaderboard/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setEntries(data);
        } catch (error) {
            toast.error("Failed to load leaderboard");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center p-20 gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground font-medium">Calculating rankings...</p>
        </div>
    );

    const getRankIcon = (index: number) => {
        switch (index) {
            case 0: return <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
            case 1: return <Medal className="w-6 h-6 text-gray-300 fill-gray-300" />;
            case 2: return <Medal className="w-6 h-6 text-amber-600 fill-amber-600" />;
            default: return <span className="text-lg font-black opacity-20">{index + 1}</span>;
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div className="text-center space-y-2">
                <h1 className="text-5xl font-black gradient-text">Hall of Fame</h1>
                <p className="text-muted-foreground text-lg">The top performers of Edu3D</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
                {/* Top 3 Visual */}
                {entries.slice(0, 3).map((student, i) => (
                    <motion.div
                        key={student.username}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`relative pt-12 ${i === 0 ? 'order-2 md:-mt-8' : i === 1 ? 'order-1' : 'order-3'}`}
                    >
                        <Card className={`glass text-center border-none ${i === 0 ? 'bg-yellow-500/10 h-full' : 'bg-white/5 h-full'}`}>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <Avatar className={`w-20 h-20 border-4 ${i === 0 ? 'border-yellow-500 scale-125' : i === 1 ? 'border-gray-400' : 'border-amber-700'}`}>
                                    <AvatarFallback className="bg-background text-2xl font-black">
                                        {student.username[0].toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="absolute -bottom-2 -right-2">
                                    {getRankIcon(i)}
                                </div>
                            </div>
                            <CardHeader className="pt-12">
                                <CardTitle className="text-xl">{student.username}</CardTitle>
                                <CardDescription className="flex justify-center items-center gap-2">
                                    <Star className="w-4 h-4 text-primary fill-primary" />
                                    Level {student.level}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-black text-primary">{student.total_xp} XP</div>
                                {student.streak_count > 0 && (
                                    <div className="flex items-center justify-center gap-1 mt-2 text-orange-500 font-bold text-sm">
                                        <Flame className="w-4 h-4" /> {student.streak_count} Streak
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <Card className="glass border-white/5 mt-12 overflow-hidden">
                <Table>
                    <TableHeader className="bg-white/5">
                        <TableRow>
                            <TableHead className="w-20 text-center">Rank</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead>Level</TableHead>
                            <TableHead>Streak</TableHead>
                            <TableHead className="text-right">Total XP</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {entries.map((student, i) => (
                            <TableRow key={student.username} className="group hover:bg-white/5 transition-colors border-white/5">
                                <TableCell className="text-center font-bold">
                                    {i < 3 ? i + 1 : i + 1}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-8 h-8 border border-white/10">
                                            <AvatarFallback className="text-[10px] font-bold">
                                                {student.username[0].toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="font-bold group-hover:text-primary transition-colors">{student.username}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                                        Level {student.level}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {student.streak_count > 0 ? (
                                        <div className="flex items-center gap-1 text-orange-500 text-xs font-bold">
                                            <Flame className="w-3 h-3" /> {student.streak_count}
                                        </div>
                                    ) : '-'}
                                </TableCell>
                                <TableCell className="text-right font-black text-primary">
                                    {student.total_xp.toLocaleString()}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
};

export default Leaderboard;
