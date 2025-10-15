import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import AdSenseBanner from "@/components/AdSenseBanner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogOut, Copy, Download, Edit2, Trash2, ExternalLink, Link as LinkIcon, BarChart3, Layers, TrendingUp, MousePointerClick, LineChart } from "lucide-react";
import type { Url, User } from "@shared/schema";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Redirect to login if not authenticated (page-level protection)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Redirecting to login...",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation("/login");
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast, setLocation]);

  // Fetch user's URLs
  const { data: urls = [], isLoading: urlsLoading } = useQuery<Url[]>({
    queryKey: ["/api/my-urls"],
    enabled: isAuthenticated,
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/urls/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-urls"] });
      toast({
        title: "Success",
        description: "Link deleted successfully",
      });
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive",
      });
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Logout failed",
        description: "There was an error logging you out",
        variant: "destructive",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, shortCode }: { id: string; shortCode: string }) => {
      await apiRequest("PATCH", `/api/urls/${id}`, { shortCode });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-urls"] });
      setEditingId(null);
      setEditValue("");
      toast({
        title: "Success",
        description: "Link alias updated successfully",
      });
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }

      let errorMessage = "Failed to update link";
      if (error?.message) {
        const msg = error.message;
        try {
          const statusCodeMatch = msg.match(/^(\d+):\s*/);
          if (statusCodeMatch) {
            const remainingMsg = msg.replace(statusCodeMatch[0], '');
            try {
              const parsed = JSON.parse(remainingMsg);
              if (parsed.error) {
                errorMessage = parsed.error;
              }
            } catch {
              errorMessage = remainingMsg || errorMessage;
            }
          } else {
            errorMessage = msg;
          }
        } catch {
          errorMessage = msg;
        }
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleCopy = async (shortUrl: string) => {
    await navigator.clipboard.writeText(shortUrl);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard",
    });
  };

  const handleEdit = (url: Url) => {
    setEditingId(url.id);
    setEditValue(url.shortCode);
  };

  const handleSaveEdit = (id: string) => {
    if (!editValue.trim()) {
      toast({
        title: "Error",
        description: "Short code cannot be empty",
        variant: "destructive",
      });
      return;
    }
    updateMutation.mutate({ id, shortCode: editValue });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground" data-testid="text-loading">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const totalClicks = urls.reduce((sum, url) => sum + (url.clicks || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Header>
        <Button
          onClick={() => logoutMutation.mutate()}
          variant="outline"
          data-testid="button-logout"
          className="gap-2"
          disabled={logoutMutation.isPending}
        >
          <LogOut className="h-4 w-4" />
          {logoutMutation.isPending ? "Logging out..." : "Log Out"}
        </Button>
      </Header>

      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent" data-testid="heading-dashboard">
                My Links
              </h2>
              <p className="text-muted-foreground mt-2">
                Welcome back{user?.firstName ? `, ${user.firstName}` : ""}! Manage your shortened links below.
              </p>
            </div>
            <Link href="/bulk" data-testid="link-bulk">
              <Button size="lg" className="gap-2">
                <Layers className="h-5 w-5" />
                Bulk Shorten
              </Button>
            </Link>
          </div>

          {/* AdSense Banner - Top */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <AdSenseBanner 
              adSlot="5555555555"
              adFormat="horizontal"
              className="rounded-lg overflow-hidden border border-border/50 bg-muted/20 backdrop-blur-sm"
              style={{ minHeight: '90px' }}
            />
          </motion.div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Card className="border-2 hover-elevate bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Links</CardTitle>
                  <LinkIcon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid="stat-total-links">{urls.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {urls.length === 1 ? 'Shortened link' : 'Shortened links'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card className="border-2 hover-elevate bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
                  <MousePointerClick className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid="stat-total-clicks">{totalClicks}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Across all links
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <Card className="border-2 hover-elevate bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Clicks</CardTitle>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {urls.length > 0 ? Math.round(totalClicks / urls.length) : 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Per link
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* URLs List */}
          {urlsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-muted-foreground text-center" data-testid="text-loading-urls">Loading your links...</p>
              </div>
            </div>
          ) : urls.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-2">
                <CardContent className="py-16 text-center">
                  <LinkIcon className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No links yet</h3>
                  <p className="text-muted-foreground mb-6" data-testid="text-no-links">
                    You haven't created any shortened links yet.
                  </p>
                  <Link href="/">
                    <Button size="lg" data-testid="button-create-first">Create your first link</Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {urls.map((url, index) => (
                  <motion.div
                    key={url.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    layout
                  >
                    <Card 
                      className="border-2 hover-elevate overflow-hidden bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" 
                      data-testid={`card-url-${url.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              {editingId === url.id ? (
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm text-muted-foreground whitespace-nowrap">short.link/</span>
                                  <Input
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="max-w-xs"
                                    data-testid={`input-edit-${url.id}`}
                                  />
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveEdit(url.id)}
                                      disabled={updateMutation.isPending}
                                      data-testid={`button-save-${url.id}`}
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={handleCancelEdit}
                                      disabled={updateMutation.isPending}
                                      data-testid={`button-cancel-${url.id}`}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center gap-2 mb-2">
                                    <p className="font-mono text-primary font-semibold text-lg" data-testid={`text-short-url-${url.id}`}>
                                      short.link/{url.shortCode}
                                    </p>
                                  </div>
                                  <p className="text-sm text-muted-foreground truncate" data-testid={`text-original-url-${url.id}`}>
                                    {url.originalUrl}
                                  </p>
                                </>
                              )}
                            </div>
                            {editingId !== url.id && (
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleCopy(`${window.location.origin}/${url.shortCode}`)}
                                  data-testid={`button-copy-${url.id}`}
                                  className="gap-1"
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.location.href = `/api/qrcode/${url.shortCode}`}
                                  data-testid={`button-qr-${url.id}`}
                                  className="gap-1"
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Link href={`/stats/${url.id}`}>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    data-testid={`button-stats-${url.id}`}
                                    className="gap-1"
                                  >
                                    <LineChart className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEdit(url)}
                                  data-testid={`button-edit-${url.id}`}
                                  className="gap-1"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => deleteMutation.mutate(url.id)}
                                  disabled={deleteMutation.isPending}
                                  data-testid={`button-delete-${url.id}`}
                                  className="gap-1"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1 text-muted-foreground" data-testid={`text-clicks-${url.id}`}>
                              <MousePointerClick className="h-4 w-4" />
                              {url.clicks || 0} {url.clicks === 1 ? 'click' : 'clicks'}
                            </span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground" data-testid={`text-created-${url.id}`}>
                              Created {new Date(url.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
