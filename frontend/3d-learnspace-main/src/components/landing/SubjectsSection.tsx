import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FlaskConical,
  Calculator,
  Heart,
  Cpu,
  Palette,
  Atom,
  Globe2,
  Building,
  CreditCard,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

const subjectThemes = [
  { icon_name: 'FlaskConical', icon: FlaskConical, gradient: 'from-emerald-500 to-teal-600' },
  { icon_name: 'Atom', icon: Atom, gradient: 'from-blue-500 to-indigo-600' },
  { icon_name: 'Heart', icon: Heart, gradient: 'from-rose-500 to-pink-600' },
  { icon_name: 'Calculator', icon: Calculator, gradient: 'from-amber-500 to-orange-600' },
  { icon_name: 'Cpu', icon: Cpu, gradient: 'from-slate-500 to-zinc-600' },
  { icon_name: 'Palette', icon: Palette, gradient: 'from-purple-500 to-violet-600' },
  { icon_name: 'Globe2', icon: Globe2, gradient: 'from-cyan-500 to-blue-600' },
  { icon_name: 'Building', icon: Building, gradient: 'from-amber-600 to-yellow-600' },
];

export function SubjectsSection() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/models/subjects/`);
      const data = await res.json();

      // Match API subjects with themes based on icon_name
      const enriched = data.map((s: any) => {
        const theme = subjectThemes.find(t => t.icon_name === s.icon_name) || subjectThemes[0];
        return { ...s, ...theme };
      });
      setSubjects(enriched);
    } catch (error) {
      console.error("Failed to fetch subjects");
    }
  };

  const handleSubjectClick = (subject: any) => {
    setSelectedSubject(subject);
    setIsModalOpen(true);
    setIsSuccess(false);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login to subscribe to a subject.");
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Simulate payment delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 2. Call the actual subscription API
      const res = await fetch(`${API_BASE_URL}/api/models/subscriptions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ subject: selectedSubject.id })
      });

      if (res.ok) {
        setIsProcessing(false);
        setIsSuccess(true);
        toast.success(`Successfully subscribed to ${selectedSubject?.name}!`);
      } else {
        const err = await res.json();
        toast.error(err.detail || "Subscription failed. You might already be subscribed.");
        setIsProcessing(false);
      }
    } catch (error) {
      toast.error("An error occurred during payment processing.");
      setIsProcessing(false);
    }
  };

  return (
    <section id="subjects" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-display-md font-bold mb-4">
            Explore <span className="gradient-text">Every Subject</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From molecular chemistry to ancient monuments, our library covers
            curriculum-aligned 3D models across all major disciplines.
          </p>
        </motion.div>

        {/* Subjects Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {subjects.length > 0 ? subjects.map((subject, index) => (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="glass rounded-2xl p-6 hover-lift cursor-pointer group"
              onClick={() => handleSubjectClick(subject)}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${subject.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-hidden`}>
                {subject.image ? (
                  <img
                    src={subject.image.startsWith('http') ? subject.image : `${API_BASE_URL}${subject.image}`}
                    alt={subject.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <subject.icon className="w-7 h-7 text-white" />
                )}
              </div>
              <h3 className="text-xl font-semibold mb-1">{subject.name}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{subject.description || 'Interactive 3D curriculum aligned models.'}</p>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-primary">100+ models</span>
                <span className="ar-badge">AR Ready</span>
              </div>
            </motion.div>
          )) : (
            <div className="col-span-full py-20 text-center opacity-50">
              <p>Loading curriculum subjects...</p>
            </div>
          )}
        </div>
      </div>

      {/* Subscription Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="glass border-primary/20 sm:max-w-[500px]">
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-2">
                    Subscribe to <span className="gradient-text">{selectedSubject?.name}</span>
                  </DialogTitle>
                  <DialogDescription>
                    Unlock full 3D interactive access for this subject.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handlePayment} className="space-y-6 py-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" placeholder="John Doe" required className="bg-white/5 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" placeholder="john@example.com" required className="bg-white/5 border-white/10" />
                    </div>
                  </div>

                  <div className="space-y-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wider opacity-70">
                        <CreditCard className="w-4 h-4" /> Dummy Payment Gateway
                      </Label>
                      <Badge variant="outline" className="text-[10px] uppercase border-primary/30 text-primary">Secure</Badge>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="card">Card Number</Label>
                        <Input id="card" placeholder="xxxx xxxx xxxx xxxx" required className="bg-white/5 border-white/10" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="expiry">Expiry Date</Label>
                          <Input id="expiry" placeholder="MM/YY" required className="bg-white/5 border-white/10" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cvv">CVV</Label>
                          <Input id="cvv" placeholder="***" required className="bg-white/5 border-white/10" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-primary to-accent h-12 text-lg font-bold shadow-lg shadow-primary/20"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                          Processing...
                        </span>
                      ) : (
                        <>Get Instant Access <Sparkles className="w-4 h-4 ml-2" /></>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center space-y-6"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-12 h-12 text-green-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black gradient-text">Subscription Success!</h3>
                  <p className="text-muted-foreground">
                    Your payment was processed successfully. You can now access all {selectedSubject?.name} 3D models.
                  </p>
                </div>
                <Button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/10"
                >
                  Close & Explore
                </Button>
                <p className="text-[10px] text-muted-foreground italic">
                  Note: As this is a demo, please login to your student account to see the changes in your dashboard.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </section>
  );
}
