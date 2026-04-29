"use client";

import { useActionState, useState, useCallback } from "react";
import { updateMember, type MemberActionState } from "@/lib/actions/member";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MemberQrCode } from "@/components/shared/member-qr-code";
import { Pencil, Mail, Phone, Calendar } from "lucide-react";
import { toast } from "sonner";

type MemberData = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  memberStatus: "active" | "expired" | "pending" | "suspended";
  qrCode: string | null;
  createdAt: Date;
};

type MemberDetailsProps = {
  member: MemberData;
};

const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  pending: "secondary",
  expired: "destructive",
  suspended: "outline",
};

export function MemberDetails({ member }: MemberDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [memberStatus, setMemberStatus] = useState(member.memberStatus);

  const handleUpdate = useCallback(
    async (prev: MemberActionState, formData: FormData) => {
      const result = await updateMember(prev, formData);
      if (result.success) {
        setIsEditing(false);
        toast.success(result.message);
      } else if (result.message) {
        toast.error(result.message);
      }
      return result;
    },
    []
  );

  const [state, formAction, isPending] = useActionState<MemberActionState, FormData>(
    handleUpdate,
    {}
  );

  if (isEditing) {
    return (
      <Card data-testid="member-edit-card">
        <CardHeader>
          <CardTitle>Edit Member</CardTitle>
          <CardDescription>Update member profile information</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} data-testid="member-edit-form">
            <input type="hidden" name="memberId" value={member.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-firstName">First Name</Label>
                <Input
                  id="edit-firstName"
                  name="firstName"
                  defaultValue={member.firstName}
                  required
                  data-testid="edit-member-firstname"
                />
                {state.errors?.firstName && (
                  <p className="text-sm text-destructive">
                    {state.errors.firstName[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-lastName">Last Name</Label>
                <Input
                  id="edit-lastName"
                  name="lastName"
                  defaultValue={member.lastName}
                  required
                  data-testid="edit-member-lastname"
                />
                {state.errors?.lastName && (
                  <p className="text-sm text-destructive">
                    {state.errors.lastName[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  defaultValue={member.email}
                  required
                  data-testid="edit-member-email"
                />
                {state.errors?.email && (
                  <p className="text-sm text-destructive">
                    {state.errors.email[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  name="phone"
                  defaultValue={member.phone ?? ""}
                  data-testid="edit-member-phone"
                />
                {state.errors?.phone && (
                  <p className="text-sm text-destructive">
                    {state.errors.phone[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <input type="hidden" name="memberStatus" value={memberStatus} />
                <Select
                  value={memberStatus}
                  onValueChange={(val) =>
                    val &&
                    setMemberStatus(
                      val as "active" | "expired" | "pending" | "suspended"
                    )
                  }
                >
                  <SelectTrigger
                    className="w-full"
                    data-testid="edit-member-status"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                type="submit"
                disabled={isPending}
                data-testid="member-save-button"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setMemberStatus(member.memberStatus);
                }}
                disabled={isPending}
                data-testid="member-cancel-button"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="member-detail-card">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback className="text-base">
              {member.firstName[0]}
              {member.lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle>
              {member.firstName} {member.lastName}
            </CardTitle>
            <CardDescription>{member.email}</CardDescription>
          </div>
        </div>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            data-testid="member-edit-button"
          >
            <Pencil className="mr-1.5 size-4" />
            Edit
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          {/* Info */}
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Mail className="size-3.5" />
                Email
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="member-email-value">
                {member.email}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Phone className="size-3.5" />
                Phone
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="member-phone-value">
                {member.phone || "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1" data-testid="member-status-value">
                <Badge variant={statusVariants[member.memberStatus]}>
                  {member.memberStatus}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Calendar className="size-3.5" />
                Member Since
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="member-joined-value">
                {member.createdAt.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
          </dl>

          {/* QR Code */}
          {member.qrCode && (
            <div className="flex justify-center lg:justify-end">
              <MemberQrCode value={member.qrCode} size={160} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
