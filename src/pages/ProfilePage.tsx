import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Camera, Loader2, User as UserIcon } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setAvatarUrl(user.user_metadata?.avatar_url || null);
    }
  }, [user]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      if (!user) throw new Error('User not found');

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast.success('Profile picture updated!');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 px-4 text-center">
          <h1 className="text-2xl font-bold">Please login to view your profile</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-32 pb-16 px-4 md:px-8 max-w-4xl mx-auto">
        <div className="glass rounded-3xl p-8 md:p-12 border border-white/10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="relative group">
              <Avatar className="w-40 h-40 border-4 border-primary/20 shadow-2xl">
                <AvatarImage src={avatarUrl || undefined} className="object-cover" />
                <AvatarFallback className="bg-muted text-4xl">
                  {user.email?.[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <label 
                htmlFor="avatar-upload" 
                className="absolute bottom-2 right-2 p-3 bg-primary rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg"
              >
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5 text-black" />}
                <input 
                  type="file" 
                  id="avatar-upload" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleUpload} 
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="flex-1 space-y-6 w-full text-center md:text-left">
              <div>
                <h1 className="text-3xl font-display font-bold">Profile Settings</h1>
                <p className="text-muted-foreground mt-2">Manage your personal information and preferences.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium opacity-70">Email Address</Label>
                  <Input 
                    id="email" 
                    value={user.email} 
                    disabled 
                    className="bg-white/5 border-white/10"
                  />
                  <p className="text-xs text-muted-foreground italic">Email changes are currently disabled.</p>
                </div>
                
                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  <Button variant="outline" className="border-white/10 hover:bg-white/5">
                    Security Settings
                  </Button>
                  <Button variant="outline" className="border-white/10 hover:bg-white/5">
                    Notification Preferences
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-white/5">
            <h2 className="text-xl font-display font-bold mb-6">Account Statistics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <p className="text-muted-foreground text-sm">Joined</p>
                <p className="text-xl font-bold mt-1">
                  {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <p className="text-muted-foreground text-sm">Status</p>
                <p className="text-xl font-bold mt-1 text-green-400">Verified</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <p className="text-muted-foreground text-sm">Member ID</p>
                <p className="text-xl font-bold mt-1 opacity-50 truncate">
                  {user.id.slice(0, 8)}...
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
