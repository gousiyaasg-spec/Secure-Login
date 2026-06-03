import React, { useCallback } from "react";
import { Account } from "@workspace/api-client-react/src/generated/api.schemas";
import { useTOTP } from "@/hooks/use-totp";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useDeleteAccount, getListAccountsQueryKey, getGetAccountStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AccountCardProps {
  account: Account;
  index: number;
}

export function AccountCard({ account, index }: AccountCardProps) {
  const { code, progress } = useTOTP({
    secret: account.secret,
    issuer: account.issuer,
    name: account.name,
    digits: account.digits,
    period: account.period,
    algorithm: account.algorithm
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteMutation = useDeleteAccount();

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    toast({
      description: "Code copied to clipboard",
      duration: 2000,
    });
  }, [code, toast]);

  const handleDelete = () => {
    deleteMutation.mutate({ id: account.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAccountStatsQueryKey() });
        toast({ description: "Account removed" });
      }
    });
  };

  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  const isExpiring = progress < 20;

  return (
    <Card 
      className="p-6 bg-secondary/30 border-secondary hover:border-primary/50 transition-all duration-300 relative group overflow-hidden animate-in fade-in slide-in-from-bottom-4"
      style={{ animationFillMode: "both", animationDelay: `${index * 100}ms` }}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-medium text-foreground tracking-tight">{account.issuer || account.name}</h3>
          {account.issuer && <p className="text-sm text-muted-foreground">{account.name}</p>}
        </div>
        <div className="relative w-10 h-10 flex items-center justify-center">
          <svg className="w-10 h-10 transform -rotate-90">
            <circle
              cx="20"
              cy="20"
              r="18"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              className="text-muted"
            />
            <circle
              cx="20"
              cy="20"
              r="18"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              className={`circle-progress ${isExpiring ? "text-destructive" : "text-primary"}`}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <button 
          onClick={handleCopy}
          className="text-4xl font-mono tracking-widest text-primary hover:text-primary/80 transition-colors focus:outline-none"
        >
          {code.slice(0, 3)} {code.slice(3)}
        </button>

        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" onClick={handleCopy} className="text-muted-foreground hover:text-primary">
            <Copy className="w-4 h-4" />
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the 2FA account "{account.issuer || account.name}". You will no longer be able to generate codes for this service.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
}
