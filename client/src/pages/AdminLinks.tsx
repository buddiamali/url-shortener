import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Link2, Trash2, MousePointerClick, Copy, Check, LineChart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import type { Url } from "@shared/schema";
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

export default function AdminLinks() {
  const { toast } = useToast();
  const [linkToDelete, setLinkToDelete] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: urls, isLoading } = useQuery<Url[]>({
    queryKey: ["/api/admin/urls"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (urlId: string) => {
      return await apiRequest(`/api/admin/urls/${urlId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Link deleted successfully",
      });
      setLinkToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive",
      });
    },
  });

  const copyShortUrl = (shortCode: string, id: string) => {
    const shortUrl = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied!",
      description: "Short URL copied to clipboard",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loading-admin-links" />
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
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent" data-testid="text-links-title">
            Links Management
          </h1>
          <p className="text-muted-foreground mb-8">
            View and manage all shortened links
          </p>

          <Card className="backdrop-blur-sm bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-primary" />
                All Links ({urls?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <AnimatePresence>
                  {urls?.map((url) => (
                    <motion.div
                      key={url.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center justify-between p-4 rounded-lg hover-elevate border border-border/50"
                      data-testid={`link-row-${url.id}`}
                    >
                      <div className="flex-1 min-w-0 mr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium font-mono text-primary" data-testid={`text-short-code-${url.id}`}>
                            /{url.shortCode}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyShortUrl(url.shortCode, url.id)}
                            data-testid={`button-copy-${url.id}`}
                          >
                            {copiedId === url.id ? (
                              <Check className="h-3 w-3 text-green-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground truncate" data-testid={`text-original-url-${url.id}`}>
                          {url.originalUrl}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MousePointerClick className="w-3 h-3" />
                            {url.clicks} clicks
                          </span>
                          <span>
                            Created {url.createdAt && formatDistanceToNow(new Date(url.createdAt), { addSuffix: true })}
                          </span>
                          {url.userId && <span className="text-primary">Owned</span>}
                          {!url.userId && <span className="text-muted-foreground">Anonymous</span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/stats/${url.id}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            data-testid={`button-stats-${url.id}`}
                          >
                            <LineChart className="w-4 h-4 mr-2" />
                            Stats
                          </Button>
                        </Link>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setLinkToDelete(url.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${url.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {!urls || urls.length === 0 && (
                  <p className="text-center text-muted-foreground py-8" data-testid="text-no-links">
                    No links found
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <AlertDialog open={linkToDelete !== null} onOpenChange={(open) => !open && setLinkToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this link? This action cannot be undone and the short URL will no longer work.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (linkToDelete) {
                  deleteMutation.mutate(linkToDelete);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
