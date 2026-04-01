import { toast } from "sonner";

export interface AchievementEarned {
    title: string;
    reward: number;
    leveled_up: boolean;
    level: number;
}

export const showAchievementToast = (data: AchievementEarned) => {
    toast.success(`Badge Earned: ${data.title}`, {
        description: `You earned ${data.reward} XP! ${data.leveled_up ? `Level Up: Level ${data.level}!` : ''}`,
        duration: 5000,
    });
};
