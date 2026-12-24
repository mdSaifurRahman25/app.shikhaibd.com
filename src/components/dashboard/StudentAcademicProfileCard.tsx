"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  GraduationCap,
  KeyRound,
  Loader2,
  Save,
  User as UserIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import ProfileEditorCard from "@/components/dashboard/ProfileEditorCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type {
  AcademicProfile,
  EducationHistoryItem,
} from "@/types/auth.types";

const EDUCATION_LEVELS: {
  value: NonNullable<AcademicProfile["educationLevel"]>;
  label: string;
}[] = [
  { value: "", label: "Select current level..." },
  { value: "school", label: "School (Class 6–10)" },
  { value: "ssc", label: "SSC Candidate / Completed" },
  { value: "hsc", label: "HSC / College Student" },
  { value: "undergraduate", label: "University (Undergraduate / Honours)" },
  { value: "postgraduate", label: "Post-Graduation (Masters / MBA)" },
  { value: "professional", label: "Job Seeker / Working Professional" },
];

const HISTORY_LEVELS: EducationHistoryItem["level"][] = [
  "SSC",
  "HSC",
  "Graduation",
  "Post-Graduation",
];

export default function StudentAcademicProfileCard() {
  const { user, refreshUser } = useAuth();
  const [subTab, setSubTab] = useState<"personal" | "academic">("personal");

  // Academic form state
  const [institutionName, setInstitutionName] = useState("");
  const [educationLevel, setEducationLevel] =
    useState<NonNullable<AcademicProfile["educationLevel"]>>("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [historyMap, setHistoryMap] = useState<
    Record<
      EducationHistoryItem["level"],
      { institution: string; groupOrSubject: string; passingYear: string }
    >
  >({
    SSC: { institution: "", groupOrSubject: "", passingYear: "" },
    HSC: { institution: "", groupOrSubject: "", passingYear: "" },
    Graduation: { institution: "", groupOrSubject: "", passingYear: "" },
    "Post-Graduation": { institution: "", groupOrSubject: "", passingYear: "" },
  });
  const [savingAcademic, setSavingAcademic] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const ap = user?.academicProfile;
    if (!ap) return;
    setInstitutionName(ap.institutionName || "");
    setEducationLevel(ap.educationLevel || "");
    setGuardianPhone(ap.guardianPhone || "");
    const nextMap = {
      SSC: { institution: "", groupOrSubject: "", passingYear: "" },
      HSC: { institution: "", groupOrSubject: "", passingYear: "" },
      Graduation: { institution: "", groupOrSubject: "", passingYear: "" },
      "Post-Graduation": { institution: "", groupOrSubject: "", passingYear: "" },
    };
    for (const item of ap.educationHistory || []) {
      if (nextMap[item.level]) {
        nextMap[item.level] = {
          institution: item.institution || "",
          groupOrSubject: item.groupOrSubject || "",
          passingYear: item.passingYear || "",
        };
      }
    }
    setHistoryMap(nextMap);
  }, [user?.academicProfile]);

  const handleSaveAcademic = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAcademic(true);
    try {
      const educationHistory: EducationHistoryItem[] = HISTORY_LEVELS.map(
        (lvl) => ({
          level: lvl,
          institution: historyMap[lvl].institution.trim(),
          groupOrSubject: historyMap[lvl].groupOrSubject.trim(),
          passingYear: historyMap[lvl].passingYear.trim(),
        })
      ).filter(
        (item) => item.institution || item.groupOrSubject || item.passingYear
      );

      await api.patch("/users/me/profile", {
        academicProfile: {
          institutionName: institutionName.trim(),
          educationLevel,
          guardianPhone: guardianPhone.trim(),
          educationHistory,
        },
      });
      await refreshUser();
      toast.success("Academic profile saved successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save academic profile."
      );
    } finally {
      setSavingAcademic(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch("/users/me/password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Clean Segmented Sub-Tabs */}
      <div className="inline-flex rounded-xl border border-[#E8E4DC] bg-[#EFECE6] p-1">
        <button
          type="button"
          onClick={() => setSubTab("personal")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
            subTab === "personal"
              ? "bg-white text-[#16181D] shadow-xs"
              : "text-[#57534E] hover:text-[#16181D]"
          }`}
        >
          <UserIcon className="h-3.5 w-3.5 text-[#1B6B44]" />
          Personal &amp; Security
        </button>
        <button
          type="button"
          onClick={() => setSubTab("academic")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
            subTab === "academic"
              ? "bg-white text-[#16181D] shadow-xs"
              : "text-[#57534E] hover:text-[#16181D]"
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5 text-[#1B6B44]" />
          Academic Info (Optional)
        </button>
      </div>

      {subTab === "personal" ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <ProfileEditorCard />
          </div>

          <Card className="h-fit p-6 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#166534]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-bold text-[#16181D]">
                  Change Password
                </h2>
                <p className="text-xs text-[#57534E]">
                  Keep your learning account secure.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <Label htmlFor="curr-pass">Current Password</Label>
                <Input
                  id="curr-pass"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="new-pass">New Password (8+ chars)</Label>
                <Input
                  id="new-pass"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="conf-pass">Confirm New Password</Label>
                <Input
                  id="conf-pass"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <Button
                type="submit"
                disabled={savingPassword}
                className="w-full"
              >
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Update Password
              </Button>
            </form>
          </Card>
        </div>
      ) : (
        <Card className="p-6">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-bold text-[#16181D]">
              Academic Background (Optional)
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              Share your current school, college, or university details to help
              your academy tailor batches and guidance.
            </p>
          </div>

          <form onSubmit={handleSaveAcademic} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="acad-inst">
                  Current School / College / University
                </Label>
                <Input
                  id="acad-inst"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g. Dhaka College / BUET"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="acad-level">Current Level</Label>
                <select
                  id="acad-level"
                  value={educationLevel}
                  onChange={(e) =>
                    setEducationLevel(
                      e.target.value as NonNullable<
                        AcademicProfile["educationLevel"]
                      >
                    )
                  }
                  className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
                >
                  {EDUCATION_LEVELS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="acad-guardian">
                  Guardian Phone (Optional)
                </Label>
                <Input
                  id="acad-guardian"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="mt-1.5"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-[#EFECE6] pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                Education History (SSC / HSC / Graduation / Post-Graduation)
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {HISTORY_LEVELS.map((lvl) => (
                  <div
                    key={lvl}
                    className="space-y-2.5 rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] p-4"
                  >
                    <p className="text-xs font-bold text-[#166534]">{lvl}</p>
                    <Input
                      value={historyMap[lvl].institution}
                      onChange={(e) =>
                        setHistoryMap((prev) => ({
                          ...prev,
                          [lvl]: { ...prev[lvl], institution: e.target.value },
                        }))
                      }
                      placeholder="School / College / University name"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        value={historyMap[lvl].groupOrSubject}
                        onChange={(e) =>
                          setHistoryMap((prev) => ({
                            ...prev,
                            [lvl]: {
                              ...prev[lvl],
                              groupOrSubject: e.target.value,
                            },
                          }))
                        }
                        placeholder="Group / Dept (e.g. Science)"
                        className="col-span-2"
                      />
                      <Input
                        value={historyMap[lvl].passingYear}
                        onChange={(e) =>
                          setHistoryMap((prev) => ({
                            ...prev,
                            [lvl]: { ...prev[lvl], passingYear: e.target.value },
                          }))
                        }
                        placeholder="Year"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingAcademic}>
                {savingAcademic ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Academic Profile
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
