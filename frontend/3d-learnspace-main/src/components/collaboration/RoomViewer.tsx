import React, { useState, useEffect, useRef, Suspense } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useWebSocket, { ReadyState } from 'react-use-websocket';
import {
    Send, Users, MessageSquare, Lock, Unlock,
    Hand, Shield, ChevronLeft, Loader2, Sparkles,
    MousePointer2, Camera
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stage, useGLTF } from "@react-three/drei";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

// Specialized Model for Sync
function SyncModel({ url }: { url: string }) {
    const { scene } = useGLTF(url);
    return <primitive object={scene} />;
}

// Internal Error Boundary for 3D content
class ThreeErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() { return { hasError: true }; }
    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                    <span className="font-bold">3D Rendering Error</span>
                    <span className="text-xs">Try refreshing the page or checking the model.</span>
                </div>
            );
        }
        return this.props.children;
    }
}

const RoomViewer = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState<any>(null);
    const [topic, setTopic] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [participants, setParticipants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const controlsRef = useRef<any>(null);
    const isTeacher = localStorage.getItem("role") === "teacher";
    const username = localStorage.getItem("username") || "Anonymous";

    // WS Setup
    const socketUrl = `${API_BASE_URL.replace('http', 'ws')}/ws/room/${roomId}/`;
    const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket(socketUrl, {
        shouldReconnect: () => true,
        onOpen: () => console.log("WS Connected"),
    });

    useEffect(() => {
        fetchRoomDetails();
    }, [roomId]);

    useEffect(() => {
        if (lastJsonMessage) {
            handleSocketMessage(lastJsonMessage);
        }
    }, [lastJsonMessage]);

    const fetchRoomDetails = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/models/rooms/${roomId}/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            setRoom(data);
            if (data.topic) {
                fetchTopic(data.topic);
            }
        } catch (error) {
            toast.error("Failed to load room details");
        } finally {
            setLoading(false);
        }
    };

    const fetchTopic = async (topicId: number) => {
        const res = await fetch(`${API_BASE_URL}/api/models/topics/${topicId}/`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setTopic(data);
    };

    const handleSocketMessage = (data: any) => {
        if (!data || !data.type) return;

        console.log("RoomViewer: WS Msg Received", data.type);

        switch (data.type) {
            case 'model_sync':
                if (!isTeacher && room?.is_locked) {
                    applyCameraSync(data.state);
                }
                break;
            case 'chat_message':
                setMessages(prev => [...prev, data]);
                break;
            case 'teacher_control':
                handleTeacherControl(data);
                break;
        }
    };

    const handleTeacherControl = (data: any) => {
        if (data.action === 'lock') {
            setRoom((p: any) => ({ ...p, is_locked: data.params.locked }));
            toast.info(data.params.locked ? "Model interaction locked by teacher" : "Model interaction unlocked");
        }
    };

    const applyCameraSync = (state: any) => {
        if (!state || !state.position || !state.target) return;

        if (controlsRef.current) {
            try {
                const { position, target } = state;
                controlsRef.current.object.position.set(position.x, position.y, position.z);
                controlsRef.current.target.set(target.x, target.y, target.z);
                controlsRef.current.update();
            } catch (e) {
                console.error("Failed to apply camera sync:", e);
            }
        }
    };

    const broadcastState = () => {
        if (isTeacher && controlsRef.current) {
            const position = controlsRef.current.object.position;
            const target = controlsRef.current.target;
            sendJsonMessage({
                type: 'model_sync',
                state: {
                    position: { x: position.x, y: position.y, z: position.z },
                    target: { x: target.x, y: target.y, z: target.z }
                }
            });
        }
    };

    const sendMessage = () => {
        if (!inputMessage.trim()) return;
        sendJsonMessage({
            type: 'chat_message',
            message: inputMessage,
            user: username,
            is_question: false
        });
        setInputMessage("");
    };

    const toggleLock = () => {
        if (!isTeacher) return;
        const newLockedStatus = !room.is_locked;
        sendJsonMessage({
            type: 'teacher_control',
            action: 'lock',
            params: { locked: newLockedStatus }
        });
    };

    if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;

    if (!room) return (
        <div className="h-full flex flex-col items-center justify-center space-y-4">
            <div className="p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                Failed to load room data. Please try again.
            </div>
            <Button onClick={() => navigate("/dashboard/collaboration")} variant="outline">
                Back to Listing
            </Button>
        </div>
    );

    return (
        <div className="h-[calc(100vh-140px)] flex gap-6">
            {/* Left: 3D Collaboration Space */}
            <div className="flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between glass p-3 rounded-xl border-white/5">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="h-8 w-8 p-0">
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <div>
                            <h2 className="font-bold text-lg leading-none">{room.name}</h2>
                            <span className="text-[10px] text-muted-foreground uppercase">{room.room_type} Mode</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant={readyState === ReadyState.OPEN ? "default" : "destructive"} className="gap-1">
                            <div className={`w-2 h-2 rounded-full ${readyState === ReadyState.OPEN ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`} />
                            {readyState === ReadyState.OPEN ? 'Connected' : 'Offline'}
                        </Badge>
                        {isTeacher && (
                            <Button size="sm" variant={room?.is_locked ? "destructive" : "outline"} onClick={toggleLock} className="h-8 gap-2">
                                {room?.is_locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                                {room?.is_locked ? "Unlock Interaction" : "Lock Interaction"}
                            </Button>
                        )}
                    </div>
                </div>

                <Card className="flex-1 glass overflow-hidden border-white/10 relative bg-black/40">
                    {room?.is_locked && !isTeacher && (
                        <div className="absolute top-4 left-4 z-10 bg-orange-500/20 text-orange-500 px-3 py-1 rounded-full text-xs font-bold border border-orange-500/30 flex items-center gap-2 backdrop-blur-md">
                            <Camera className="w-3 h-3" /> Teacher is controlling the view
                        </div>
                    )}

                    <ThreeErrorBoundary>
                        <Canvas shadows dpr={[1, 2]} camera={{ fov: 50 }}>
                            <Suspense fallback={null}>
                                <Stage environment="city" intensity={0.6}>
                                    {topic?.model_file && (
                                        <SyncModel
                                            url={topic.model_file.startsWith('http') ? topic.model_file : `${API_BASE_URL}${topic.model_file}`}
                                        />
                                    )}
                                </Stage>
                            </Suspense>
                            <OrbitControls
                                ref={controlsRef}
                                makeDefault
                                onChange={broadcastState}
                                enabled={isTeacher || !room?.is_locked}
                            />
                        </Canvas>
                    </ThreeErrorBoundary>
                </Card>
            </div>

            {/* Right: Live Chat & Q&A */}
            <Card className="w-[350px] glass border-white/10 flex flex-col">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <h3 className="font-bold flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-primary" /> Live Discussion
                    </h3>
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Users className="w-3 h-3" /> {participants.length || 1} online
                    </div>
                </div>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center py-10 opacity-30">
                                <MessageSquare className="w-10 h-10 mx-auto mb-2" />
                                <p className="text-xs">No messages yet. Say hi!</p>
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex flex-col ${msg.user === username ? 'items-end' : 'items-start'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-bold text-muted-foreground">{msg.user}</span>
                                </div>
                                <div className={`px-3 py-2 rounded-2xl text-sm max-w-[80%] ${msg.user === username ? 'bg-primary text-white rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none'}`}>
                                    {msg.message}
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>

                <div className="p-4 border-t border-white/5 space-y-3">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Type a message..."
                            value={inputMessage}
                            onChange={e => setInputMessage(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && sendMessage()}
                            className="bg-white/5 border-white/10"
                        />
                        <Button size="icon" onClick={sendMessage} disabled={!inputMessage.trim()}>
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="flex-1 h-8 text-[10px] gap-1 hover:bg-white/5">
                            <Hand className="w-3 h-3 text-yellow-500" /> Raise Hand
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1 h-8 text-[10px] gap-1 hover:bg-white/5">
                            <Shield className="w-3 h-3 text-primary" /> Request Control
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default RoomViewer;
