import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users, Shield, ShieldOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/AdminLayout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

export default function AdminUsers() {
  const { toast } = useToast();
  const [userToUpdate, setUserToUpdate] = useState<{ id: string; isAdmin: boolean } | null>(null);

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const updateAdminMutation = useMutation({
    mutationFn: async ({ userId, isAdmin }: { userId: string; isAdmin: boolean }) => {
      return await apiRequest(`/api/admin/users/${userId}/admin`, {
        method: "PATCH",
        body: JSON.stringify({ isAdmin }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User admin status updated successfully",
      });
      setUserToUpdate(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update user admin status",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loading-admin-users" />
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent" data-testid="text-users-title">
            User Management
          </h1>
          <p className="text-muted-foreground mb-8">
            Manage user accounts and permissions
          </p>

          <Card className="backdrop-blur-sm bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                All Users ({users?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <AnimatePresence>
                  {users?.map((user) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center justify-between p-4 rounded-lg hover-elevate border border-border/50"
                      data-testid={`user-row-${user.id}`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        {user.profileImageUrl ? (
                          <img
                            src={user.profileImageUrl}
                            alt={user.firstName || "User"}
                            className="w-10 h-10 rounded-full"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-medium" data-testid={`text-user-name-${user.id}`}>
                            {user.firstName} {user.lastName}
                            {user.isAdmin === 1 && (
                              <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                                Admin
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-user-email-${user.id}`}>
                            {user.email}
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Joined {user.createdAt && formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                        </div>
                      </div>
                      <Button
                        variant={user.isAdmin === 1 ? "destructive" : "default"}
                        size="sm"
                        onClick={() => setUserToUpdate({ id: user.id, isAdmin: user.isAdmin !== 1 })}
                        disabled={updateAdminMutation.isPending}
                        data-testid={`button-toggle-admin-${user.id}`}
                      >
                        {user.isAdmin === 1 ? (
                          <>
                            <ShieldOff className="w-4 h-4 mr-2" />
                            Remove Admin
                          </>
                        ) : (
                          <>
                            <Shield className="w-4 h-4 mr-2" />
                            Make Admin
                          </>
                        )}
                      </Button>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {!users || users.length === 0 && (
                  <p className="text-center text-muted-foreground py-8" data-testid="text-no-users">
                    No users found
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      
      <AlertDialog open={userToUpdate !== null} onOpenChange={(open) => !open && setUserToUpdate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {userToUpdate?.isAdmin ? "Grant Admin Access" : "Remove Admin Access"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userToUpdate?.isAdmin
                ? "This user will be able to access the admin panel and manage all users and links."
                : "This user will lose access to the admin panel and all admin features."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-admin-change">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (userToUpdate) {
                  updateAdminMutation.mutate({
                    userId: userToUpdate.id,
                    isAdmin: userToUpdate.isAdmin,
                  });
                }
              }}
              data-testid="button-confirm-admin-change"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
