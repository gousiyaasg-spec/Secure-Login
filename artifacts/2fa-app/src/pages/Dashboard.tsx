import { useListAccounts, useGetAccountStats } from "@workspace/api-client-react";
import { AccountCard } from "@/components/AccountCard";
import { AddAccountDialog } from "@/components/AddAccountDialog";
import { Button } from "@/components/ui/button";
import { Plus, Shield, ShieldCheck } from "lucide-react";

export default function Dashboard() {
  const { data: accounts, isLoading } = useListAccounts();
  const { data: stats } = useGetAccountStats();

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      <header className="border-b border-border/50 sticky top-0 z-10 bg-background/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <h1 className="font-medium text-lg tracking-tight">Authenticator</h1>
            {stats && stats.total > 0 && (
              <span className="text-xs bg-secondary px-2 py-0.5 rounded-full text-secondary-foreground">
                {stats.total} {stats.total === 1 ? 'account' : 'accounts'}
              </span>
            )}
          </div>
          
          <AddAccountDialog>
            <Button size="sm" className="hidden sm:flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Account
            </Button>
          </AddAccountDialog>
          
          <AddAccountDialog>
            <Button size="icon" className="sm:hidden">
              <Plus className="w-4 h-4" />
            </Button>
          </AddAccountDialog>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 rounded-xl bg-secondary/50 animate-pulse" />
            ))}
          </div>
        ) : accounts && accounts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {accounts.map((account, index) => (
              <AccountCard key={account.id} account={account} index={index} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 ring-8 ring-background">
              <Shield className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-medium mb-2 tracking-tight">No accounts yet</h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Add your first 2FA account to start generating secure one-time passwords for your services.
            </p>
            <AddAccountDialog>
              <Button size="lg" className="h-12 px-8 text-base">
                <Plus className="w-5 h-5 mr-2" />
                Add First Account
              </Button>
            </AddAccountDialog>
          </div>
        )}
      </main>
    </div>
  );
}
