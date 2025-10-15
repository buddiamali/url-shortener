import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogOut, Copy, Download, Edit2, Trash2, ExternalLink, Link as LinkIcon, BarChart3, Layers } from "lucide-react";
import type { Url, User } from "@shared/schema";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const { toast } = useToast();

  // Redirect to login if not authenticated (page-level protection)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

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
          window.location.href = "/api/login";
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
          window.location.href = "/api/login";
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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground" data-testid="text-loading">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header>
        <Button
          onClick={() => window.location.href = '/api/logout'}
          variant="outline"
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Log Out
        </Button>
      </Header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-semibold" data-testid="heading-dashboard">My Links</h2>
              <p className="text-muted-foreground mt-1">
                Welcome back{user?.firstName ? `, ${user.firstName}` : ""}! Manage your shortened links below.
              </p>
            </div>
            <Link href="/bulk" data-testid="link-bulk">
              <Button variant="outline">
                <Layers className="h-4 w-4 mr-2" />
                Bulk Shorten
              </Button>
            </Link>
          </div>

          {/* Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-semibold" data-testid="stat-total-links">{urls.length}</p>
                  <p className="text-sm text-muted-foreground">Total Links</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold" data-testid="stat-total-clicks">
                    {urls.reduce((sum, url) => sum + (url.clicks || 0), 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Clicks</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* URLs List */}
          {urlsLoading ? (
            <p className="text-muted-foreground text-center" data-testid="text-loading-urls">Loading your links...</p>
          ) : urls.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <LinkIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4" data-testid="text-no-links">
                  You haven't created any shortened links yet.
                </p>
                <Link href="/">
                  <Button data-testid="button-create-first">Create your first link</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {urls.map((url) => (
                <Card key={url.id} data-testid={`card-url-${url.id}`}>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {editingId === url.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">short.link/</span>
                              <Input
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="max-w-xs"
                                data-testid={`input-edit-${url.id}`}
                              />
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
                          ) : (
                            <>
                              <p className="font-mono text-primary font-medium" data-testid={`text-short-url-${url.id}`}>
                                short.link/{url.shortCode}
                              </p>
                              <p className="text-sm text-muted-foreground truncate mt-1" data-testid={`text-original-url-${url.id}`}>
                                {url.originalUrl}
                              </p>
                            </>
                          )}
                        </div>
                        {editingId !== url.id && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCopy(`${window.location.origin}/${url.shortCode}`)}
                              data-testid={`button-copy-${url.id}`}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.location.href = `/api/qrcode/${url.shortCode}`}
                              data-testid={`button-qr-${url.id}`}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(url)}
                              data-testid={`button-edit-${url.id}`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteMutation.mutate(url.id)}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-delete-${url.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span data-testid={`text-clicks-${url.id}`}>
                          {url.clicks || 0} {url.clicks === 1 ? 'click' : 'clicks'}
                        </span>
                        <span>•</span>
                        <span data-testid={`text-created-${url.id}`}>
                          Created {new Date(url.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
