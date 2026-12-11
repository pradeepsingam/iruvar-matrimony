"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { Button } from "@/components/ui/button"
import { Check, CheckCheck } from "lucide-react"
import { markNotificationRead, markAllNotificationsRead } from "@/actions/member/notifications"

export function NotificationItem({ notification }: { notification: any }) {
  const { t } = useTranslation();
  const isUnread = !notification.read_at

  const handleRead = async () => {
    if (isUnread) {
      await markNotificationRead(notification.id)
    }
  }

  return (
    <div className={`p-4 border-b border-[var(--color-border)] flex gap-4 items-start ${isUnread ? 'bg-red-50/50' : 'bg-transparent'}`}>
      <div className="flex-1">
        <h4 className={`text-sm ${isUnread ? 'font-bold text-[var(--color-primary)]' : 'font-medium text-[var(--color-primary-text)]'}`}>
          {notification.title}
        </h4>
        <p className={`text-sm mt-1 ${isUnread ? 'text-[var(--color-primary-text)]' : 'text-[var(--color-muted-text)]'}`}>
          {notification.body}
        </p>
        <p className="text-xs text-[var(--color-muted-text)] mt-2 font-mono">
          {new Date(notification.created_at).toLocaleString()}
        </p>
      </div>
      {isUnread && (
        <Button variant="ghost" size="sm" onClick={handleRead} className="h-8 text-xs text-[var(--color-primary)] hover:bg-red-100" title={t("Mark as read")}>
          <Check className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}

export function MarkAllReadButton() {
  return (
    <Button variant="outline" size="sm" onClick={() => markAllNotificationsRead()} className="gap-2 text-xs">
      <CheckCheck className="w-4 h-4" /><T>{" Mark all read"}</T></Button>
  )
}
