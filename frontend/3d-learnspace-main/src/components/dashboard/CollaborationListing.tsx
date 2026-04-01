import { useState, useEffect } from "react";
import { Plus, Users, MessageSquare, Lock, Globe, Video, UserCircle, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";
import { showAchievementToast } from "@/utils/achievement";

type Room = {
    id: number;
    name: string;
    room_type: 'CLASS' | 'GROUP' | 'ASSIGNMENT';
    privacy: 'PUBLIC' | 'INVITE';
    created_by_username: string;
    subject_name: string;
    participant_count: number;
    created_at: string;
    topic?: number;
};

type Subject = { id: number; name: string };
type Topic = { id: number; name: string; chapter: number };

const CollaborationListing = () => {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const [newRoom, setNewRoom] = useState({
        name: "",
        room_type: "GROUP",
        privacy: "PUBLIC",
        subject: "",
        topic: ""
    });

    const role = localStorage.getItem("role");

    useEffect(() => {
        fetchRooms();
        fetchSubjects();
    }, []);

    const fetchRooms = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/rooms/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setRooms(data);
        } catch (error) {
            toast.error("Failed to load rooms");
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        const res = await fetch(`${API_BASE_URL}/api/models/subjects/`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setSubjects(data);
    };

    const fetchTopicsForSubject = async (subjectId: string) => {
        // This is a bit complex since topics are under chapters. 
        // For MVP, we'll fetch all topics and filter or just let user select from a flat list
        const res = await fetch(`${API_BASE_URL}/api/models/topics/`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setTopics(data);
    };

    const handleCreateRoom = async () => {
        if (!newRoom.name) return toast.error("Please enter a room name");

        try {
            const res = await fetch(`${API_BASE_URL}/api/models/rooms/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    ...newRoom,
                    subject: newRoom.subject ? parseInt(newRoom.subject) : null,
                    topic: newRoom.topic ? parseInt(newRoom.topic) : null
                }),
            });

            if (res.ok) {
                const room = await res.json();
                toast.success("Room created!");

                if (room.achievement_earned) {
                    showAchievementToast(room.achievement_earned);
                }

                setIsCreateModalOpen(false);
                navigate(`/dashboard/collaboration/${room.id}`);
            } else {
                const err = await res.json();
                toast.error(err.detail || "Failed to create room");
            }
        } catch (error) {
            toast.error("Network error");
        }
    };

    const getRoomTypeIcon = (type: string) => {
        switch (type) {
            case 'CLASS': return <Video className="w-4 h-4 text-primary" />;
            case 'GROUP': return <Users className="w-4 h-4 text-emerald-500" />;
            case 'ASSIGNMENT': return <MessageSquare className="w-4 h-4 text-amber-500" />;
            default: return <Users className="w-4 h-4" />;
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-bold gradient-text">Collaboration Hub</h1>
                    <p className="text-muted-foreground mt-2">Join live rooms for 3D learning and peer discussion</p>
                </div>
                <Button onClick={() => setIsCreateModalOpen(true)} className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                    <Plus className="w-5 h-5 mr-2" /> Create Room
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <Card key={i} className="glass animate-pulse h-[200px]" />
                    ))
                ) : rooms.length === 0 ? (
                    <div className="col-span-full py-20 text-center glass rounded-2xl border-dashed border-2 border-white/10">
                        <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                        <h3 className="text-xl font-medium">No active rooms</h3>
                        <p className="text-muted-foreground">Start a new room to begin collaborating!</p>
                    </div>
                ) : (
                    rooms.map((room) => (
                        <Card key={room.id} className="glass group hover:border-primary/50 transition-all duration-300">
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-wider">
                                        {getRoomTypeIcon(room.room_type)}
                                        {room.room_type.replace('_', ' ')}
                                    </div>
                                    {room.privacy === 'INVITE' && <Lock className="w-3 h-3 text-muted-foreground" />}
                                </div>
                                <CardTitle className="text-xl mt-3 group-hover:text-primary transition-colors">{room.name}</CardTitle>
                                <CardDescription className="flex items-center gap-1">
                                    <Globe className="w-3 h-3" /> {room.subject_name || "General Discussion"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pb-4">
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <UserCircle className="w-4 h-4" />
                                        <span>{room.created_by_username}</span>
                                    </div>
                                    <div className="flex items-center gap-1 font-medium text-primary">
                                        <Users className="w-4 h-4" />
                                        {room.participant_count} members
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button onClick={() => navigate(`/dashboard/collaboration/${room.id}`)} className="w-full bg-white/5 hover:bg-primary hover:text-white border-white/10">
                                    Join Room
                                </Button>
                            </CardFooter>
                        </Card>
                    ))
                )}
            </div>

            {/* Create Room Modal */}
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogContent className="glass border-primary/20 max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">New Collaboration Room</DialogTitle>
                        <DialogDescription>Setup your space for live interaction</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Room Name</Label>
                            <Input
                                value={newRoom.name}
                                onChange={e => setNewRoom(p => ({ ...p, name: e.target.value }))}
                                placeholder="e.g. Physics Batch A - Bohr Model"
                                className="bg-white/5 border-white/10"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Room Type</Label>
                                <Select value={newRoom.room_type} onValueChange={v => setNewRoom(p => ({ ...p, room_type: v }))}>
                                    <SelectTrigger className="bg-white/5 border-white/10">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="glass">
                                        {role === 'teacher' && <SelectItem value="CLASS">Live Class</SelectItem>}
                                        <SelectItem value="GROUP">Group Study</SelectItem>
                                        {role === 'teacher' && <SelectItem value="ASSIGNMENT">Assignment Help</SelectItem>}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Privacy</Label>
                                <Select value={newRoom.privacy} onValueChange={v => setNewRoom(p => ({ ...p, privacy: v }))}>
                                    <SelectTrigger className="bg-white/5 border-white/10">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="glass">
                                        <SelectItem value="PUBLIC">Public Access</SelectItem>
                                        <SelectItem value="INVITE">Invite Only</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2 text-xs text-muted-foreground italic bg-blue-500/5 p-3 rounded-lg border border-blue-500/10">
                            Note: As a {role}, you can create {role === 'teacher' ? 'any type of room.' : 'Group Study rooms for peer discussion.'}
                        </div>

                        <div className="space-y-2 border-t border-white/5 pt-4">
                            <Label>Linked Subject (Optional)</Label>
                            <Select value={newRoom.subject} onValueChange={v => {
                                setNewRoom(p => ({ ...p, subject: v }));
                                fetchTopicsForSubject(v);
                            }}>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select a subject" />
                                </SelectTrigger>
                                <SelectContent className="glass">
                                    {subjects.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>

                        {newRoom.subject && (
                            <div className="space-y-2">
                                <Label>Specific Topic / 3D Model (Optional)</Label>
                                <Select value={newRoom.topic} onValueChange={v => setNewRoom(p => ({ ...p, topic: v }))}>
                                    <SelectTrigger className="bg-white/5 border-white/10">
                                        <SelectValue placeholder="Select a topic" />
                                    </SelectTrigger>
                                    <SelectContent className="glass">
                                        {topics.filter(t => topics.length > 0).map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateModalOpen(false)} className="border-white/10">Cancel</Button>
                        <Button onClick={handleCreateRoom} className="bg-primary hover:bg-primary/90">Create Room</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default CollaborationListing;
