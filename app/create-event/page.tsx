"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function CreateEventPage() {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-6">
      <h2 className="text-4xl font-bold">Welcome to the Event Manager</h2>
      <p className="text-lg text-muted-foreground">Click below to create a new event.</p>
      <Button
        onClick={() => router.push("/event-details")}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2"
      >
        Create New Event
      </Button>
    </div>
  )
}
