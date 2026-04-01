import React, { Suspense, useRef, useEffect } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { Stage, OrbitControls, useGLTF, Html, useProgress } from "@react-three/drei";
import { Loader2, AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../../config/api";
import { showAchievementToast } from "@/utils/achievement";
// @ts-ignore
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";

// Error Boundary for the 3D Canvas to prevent the whole app from crashing
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() { return { hasError: true }; }
    componentDidCatch(error: any, errorInfo: any) {
        console.error("3D Canvas Crash:", error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return (
                <Html center>
                    <div className="flex flex-col items-center gap-2 text-red-500 bg-red-500/10 p-6 rounded-xl backdrop-blur-md border border-red-500/20 text-center max-w-[250px] pointer-events-none">
                        <AlertCircle className="w-8 h-8" />
                        <span className="font-bold">Model Rendering Failed</span>
                        <span className="text-xs opacity-80">The 3D model could not be displayed.</span>
                    </div>
                </Html>
            );
        }
        return this.props.children;
    }
}

function Model({ url }: { url: string }) {
    const isObj = url.toLowerCase().endsWith(".obj");

    if (isObj) {
        // useLoader will suspend until the model is loaded
        const obj = useLoader(OBJLoader, url);
        return <primitive object={obj} />;
    } else {
        // useGLTF will suspend until the model is loaded
        const { scene } = useGLTF(url);
        return <primitive object={scene} />;
    }
}

function Loader() {
    const { progress } = useProgress();
    return (
        <Html center>
            <div className="flex flex-col items-center gap-2 text-primary font-bold bg-background/80 p-4 rounded-xl backdrop-blur-md border border-primary/20">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span>{progress.toFixed(0)}% loaded</span>
            </div>
        </Html>
    );
}

interface ModelViewerProps {
    url: string;
}

export default function ModelViewer({ url }: ModelViewerProps) {
    useEffect(() => {
        console.log("ModelViewer: Received URL:", url);
    }, [url]);

    const interactionCount = useRef(0);
    const lastTrackTime = useRef(0);

    const handleInteraction = async () => {
        const now = Date.now();
        // Limit to once every 2 seconds to avoid spamming the API
        if (now - lastTrackTime.current < 2000) return;

        lastTrackTime.current = now;
        interactionCount.current += 1;

        try {
            const role = localStorage.getItem("role");
            if (role !== "student") return;

            const res = await fetch(`${API_BASE_URL}/api/achievements/progress/track_interaction/`, {
                method: "POST",
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const data = await res.json();
            if (data.achievement_earned) {
                showAchievementToast(data.achievement_earned);
            }
        } catch (e) {
            console.error("Interaction tracking failed", e);
        }
    };

    // Ensure URL is absolute/correct if receiving relative paths
    const fullUrl = url?.startsWith("http") ? url : `${API_BASE_URL}${url}`;

    return (
        <div className="w-full h-full min-h-[500px] bg-gradient-to-b from-gray-900 to-black rounded-xl overflow-hidden relative">
            <Canvas shadows dpr={[1, 2]} camera={{ fov: 50 }}>
                <ErrorBoundary>
                    <Suspense fallback={<Loader />}>
                        <Stage environment="city" intensity={0.6}>
                            <Model url={fullUrl} />
                        </Stage>
                    </Suspense>
                    <OrbitControls
                        makeDefault
                        autoRotate
                        autoRotateSpeed={0.5}
                        onChange={handleInteraction}
                    />
                </ErrorBoundary>
            </Canvas>

            <div className="absolute bottom-4 right-4 text-xs text-white/30 pointer-events-none">
                Wait for load • Left click to rotate • Scroll to zoom
            </div>
        </div>
    );
}
