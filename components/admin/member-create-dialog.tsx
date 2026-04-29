"use client";

import { useActionState, useState, useCallback } from "react";
import { createMember, type MemberActionState } from "@/lib/actions/member";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export function MemberCreateDialog() {
  const [open, setOpen] = useState(false);
  const [memberStatus, setMemberStatus] = useState("active");

  const handleCreate = useCallback(
    async (prev: MemberActionState, formData: FormData) => {
      const result = await createMember(prev, formData);
      if (result.success) {
        setOpen(false);
        setMemberStatus("active");
        toast.success(result.message);
      } else if (result.message) {
        toast.error(result.message);
      }
      return result;
    },
    []
  );

  const [state, formAction, isPending] = useActionState<MemberActionState, FormData>(
    handleCreate,
    {}
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" data-testid="add-member-button" />
        }
      >
        <Plus className="mr-1.5 size-4" />
        Add Member
      </DialogTrigger>

      <DialogContent className="sm:max-w-md" data-testid="member-create-dialog">
        <DialogHeader>
          <DialogTitle>Add New Member</DialogTitle>
          <DialogDescription>
            Create a member account. They can use &quot;Forgot Password&quot; to set their login
            credentials.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} data-testid="member-create-form">
          <div className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="create-firstName">First Name</Label>
                <Input
                  id="create-firstName"
                  name="firstName"
                  required
                  data-testid="create-member-firstname"
                />
                {state.errors?.firstName && (
                  <p className="text-sm text-destructive">
                    {state.errors.firstName[0]}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-lastName">Last Name</Label>
                <Input
                  id="create-lastName"
                  name="lastName"
                  required
                  data-testid="create-member-lastname"
                />
                {state.errors?.lastName && (
                  <p className="text-sm text-destructive">
                    {state.errors.lastName[0]}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                name="email"
                type="email"
                required
                data-testid="create-member-email"
              />
              {state.errors?.email && (
                <p className="text-sm text-destructive">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-phone">Phone</Label>
              <Input
                id="create-phone"
                name="phone"
                data-testid="create-member-phone"
              />
              {state.errors?.phone && (
                <p className="text-sm text-destructive">
                  {state.errors.phone[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Status</Label>
              <input type="hidden" name="memberStatus" value={memberStatus} />
              <Select
                value={memberStatus}
                onValueChange={(val) => val && setMemberStatus(val)}
              >
                <SelectTrigger
                  className="w-full"
                  data-testid="create-member-status"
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

          <DialogFooter className="mt-4">
            <Button
              type="submit"
              disabled={isPending}
              data-testid="create-member-submit"
            >
              {isPending ? "Creating..." : "Create Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
