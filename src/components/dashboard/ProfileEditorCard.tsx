"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Save, Upload, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfileEditorCard() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setAvatar(user.avatar || "");
  }, [user]);

  const handleUploadAvatar = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const uploaded = await api.uploadImage(file);
      if (uploaded.url) {
        setAvatar(uploaded.url);
        toast.success("Profile photo uploaded! Click Save Changes to apply.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload profile photo."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/users/me/profile", {
        name: name.trim(),
        phone: phone.trim(),
        avatar: avatar.trim(),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const initial = (name || user?.email || "U").trim().charAt(0).toUpperCase();

  return (
    <Card className="max-w-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserIcon className="h-5 w-5 text-indigo-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">My Profile</h2>
            <p className="text-xs text-zinc-400">
              Update your name, contact number, and profile photo.
            </p>
          </div>
        </div>
        {user?.role && (
          <Badge variant="cyan" className="uppercase">
            {user.role}
          </Badge>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-5 border-b border-white/10 pb-6">
        <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-indigo-500 to-cyan-500 text-2xl font-bold text-white">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt={name || "Profile"}
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-white">{user?.email}</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]">
            {uploadingAvatar ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span>
              {uploadingAvatar ? "Uploading..." : "Upload Profile Photo"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingAvatar}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUploadAvatar(file);
              }}
            />
          </label>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="prof-name">Full Name</Label>
          <Input
            id="prof-name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="prof-email">Email Address</Label>
            <Input
              id="prof-email"
              value={user?.email || ""}
              disabled
              className="mt-1.5 opacity-60"
            />
          </div>
          <div>
            <Label htmlFor="prof-phone">Phone Number</Label>
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="mt-1.5"
            />
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="animated"
            disabled={saving || uploadingAvatar}
            className="gap-2"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Profile Changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
