// Email and notification utilities
import type { Alert } from "./types"

// Email notification service (would integrate with real email service)
export async function sendEmailNotification(email: string, alert: Alert): Promise<boolean> {
  try {
    // In a real application, this would call a backend email service
    // For now, we'll mock it
    console.log(`[Email Notification] Sent to ${email}:`, {
      subject: `[${alert.level.toUpperCase()}] SmartFloors Alert - Floor ${alert.floor}`,
      message: alert.message,
      recommendation: alert.recommendation,
    })

    // Send notification event to backend
    const response = await fetch("/api/notifications/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        alert,
        timestamp: new Date(),
      }),
    })

    return response.ok
  } catch (error) {
    console.error("Error sending email notification:", error)
    return false
  }
}

// Browser notification (if permitted)
export function sendBrowserNotification(alert: Alert): void {
  if ("Notification" in window && Notification.permission === "granted") {
    const title = `[${alert.level.toUpperCase()}] Floor ${alert.floor}`
    const options: NotificationOptions = {
      body: alert.message,
      icon: "/icon.svg",
      badge: "/icon.svg",
      tag: alert.id,
      requireInteraction: alert.level === "critical",
    }

    new Notification(title, options)
  }
}

// Request browser notification permission
export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) {
    console.log("Browser does not support notifications")
    return false
  }

  if (Notification.permission === "granted") {
    return true
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission()
    return permission === "granted"
  }

  return false
}

// In-app notification toast
export interface ToastNotification {
  id: string
  type: "info" | "success" | "warning" | "error"
  title: string
  message: string
  duration?: number
}

// Alert to toast conversion
export function alertToToast(alert: Alert): ToastNotification {
  const typeMap = {
    ok: "success",
    info: "info",
    warning: "warning",
    critical: "error",
  } as const

  return {
    id: alert.id,
    type: typeMap[alert.level],
    title: alert.title,
    message: alert.message,
    duration: alert.level === "critical" ? 0 : 5000,
  }
}

// Batch notification sending
export async function sendBatchNotifications(
  alerts: Alert[],
  options: {
    email?: string
    sendEmail?: boolean
    sendBrowser?: boolean
  } = {},
): Promise<{ successCount: number; failureCount: number }> {
  let successCount = 0
  let failureCount = 0

  for (const alert of alerts) {
    // Send email for critical alerts
    if (options.sendEmail && options.email && alert.level === "critical") {
      const emailSuccess = await sendEmailNotification(options.email, alert)
      emailSuccess ? successCount++ : failureCount++
    }

    // Send browser notification
    if (options.sendBrowser) {
      try {
        sendBrowserNotification(alert)
        successCount++
      } catch (error) {
        failureCount++
      }
    }
  }

  return { successCount, failureCount }
}
