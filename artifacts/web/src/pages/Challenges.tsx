import { useGetChallenges, useJoinChallenge, getGetChallengesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Trophy, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const typeIcons: Record<string, string> = {
  WATER: "💧",
  CALORIES: "🔥",
  PROTEIN: "💪",
  STEPS: "🚶",
  RAMADAN_FAST: "🌙",
};

const typeLabels: Record<string, string> = {
  WATER: "مياه",
  CALORIES: "سعرات",
  PROTEIN: "بروتين",
  STEPS: "خطوات",
  RAMADAN_FAST: "صيام رمضان",
};

export default function Challenges() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: challenges, isLoading } = useGetChallenges();
  const joinChallenge = useJoinChallenge();

  const handleJoin = (challengeId: string) => {
    joinChallenge.mutate({ id: challengeId }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetChallengesQueryKey() });
        toast({ title: "انضممت للتحدي!" });
      },
    });
  };

  if (isLoading) {
    return <div className="text-center py-16 text-muted-foreground" dir="rtl">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          التحديات الصحية
        </h1>
        <p className="text-muted-foreground mt-1">انضم لتحديات مع ناس زيك وحققوا أهدافكم مع بعض</p>
      </div>

      {(challenges ?? []).length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <p className="text-muted-foreground">لا توجد تحديات نشطة حالياً</p>
            <p className="text-sm text-muted-foreground mt-2">ترقب التحديات القادمة!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(challenges ?? []).map((challenge: any) => {
            const daysLeft = Math.max(0, Math.ceil((new Date(challenge.endsAt).getTime() - Date.now()) / 86400000));
            return (
              <Card key={challenge.id} className={`transition-all ${challenge.joined ? "border-primary/50 bg-primary/5" : "hover:border-primary/20"}`} data-testid={`card-challenge-${challenge.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{typeIcons[challenge.type] ?? "🎯"}</span>
                      <div>
                        <h3 className="font-bold">{challenge.nameAr}</h3>
                        <Badge variant="secondary" className="text-xs mt-1">{typeLabels[challenge.type]}</Badge>
                      </div>
                    </div>
                    {challenge.joined && (
                      <Badge className="bg-primary/10 text-primary border-primary/20">منضم</Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">{challenge.descriptionAr}</p>

                  {challenge.joined && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>تقدمك</span>
                        <span className="font-medium">{Math.round(challenge.currentValue)} / {challenge.targetValue}</span>
                      </div>
                      <Progress value={challenge.progressPercent} className="h-2" />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{daysLeft} يوم متبقي</span>
                      <span>{challenge.durationDays} يوم</span>
                    </div>
                    {!challenge.joined && (
                      <Button size="sm" className="rounded-full" onClick={() => handleJoin(challenge.id)} disabled={joinChallenge.isPending} data-testid={`button-join-${challenge.id}`}>
                        انضم الآن
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
