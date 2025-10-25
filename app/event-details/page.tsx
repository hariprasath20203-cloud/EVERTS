"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"

export default function CreateEventPage() {
  const router = useRouter()
  const [eventName, setEventName] = useState("")
  const [eventDescription, setEventDescription] = useState("")
  const [eventLocation, setEventLocation] = useState("")
  const [responsiblePerson, setResponsiblePerson] = useState("")
  const [eventDate, setEventDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [showAlert, setShowAlert] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [alertMessage, setAlertMessage] = useState("")
  const [alertTitle, setAlertTitle] = useState("")

  const locations = [
    "Room 1",
    "Room 2", 
    "Room 3",
    "Conference Hall",
    "Outdoor Garden",
    "Main Auditorium"
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (eventName && eventDescription && eventLocation && responsiblePerson && eventDate && startTime && endTime) {
      // Validate time
      if (startTime >= endTime) {
        setAlertTitle("Error")
        setAlertMessage("End time must be after start time")
        setShowAlert(true)
        return
      }

      setIsLoading(true)
      
      try {
        // Combine date with start time for the event date (using start time as the main event time)
        const eventDateTime = new Date(`${eventDate}T${startTime}`)
        
        const response = await fetch('/api/events', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            eventName,
            eventDescription,
            eventLocation,
            responsiblePerson,
            eventDate: eventDateTime.toISOString(),
            startTime: startTime,
            endTime: endTime
          }),
        })

        const result = await response.json()

        if (response.ok) {
          setAlertTitle("Success")
          setAlertMessage("Event booked successfully!")
          // Reset form
          setEventName("")
          setEventDescription("")
          setEventLocation("")
          setResponsiblePerson("")
          setEventDate("")
          setStartTime("")
          setEndTime("")
        } else {
          setAlertTitle("Error")
          setAlertMessage(result.error || "Failed to book event")
        }
      } catch (error) {
        console.error("Error booking event:", error)
        setAlertTitle("Error")
        setAlertMessage("Failed to book event. Please try again.")
      } finally {
        setIsLoading(false)
        setShowAlert(true)
      }
    } else {
      setAlertTitle("Error")
      setAlertMessage("Please fill in all fields")
      setShowAlert(true)
    }
  }

  const handleBack = () => {
    router.back()
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-4">
          <Button 
            variant="outline" 
            onClick={handleBack}
            disabled={isLoading}
            className="mb-4"
          >
            ← Back
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <h2 className="text-2xl font-bold mb-6">Book Event</h2>

          <div className="space-y-2">
            <Label htmlFor="eventName">Event Name</Label>
            <Input
              id="eventName"
              type="text"
              placeholder="Enter event name"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventDescription">Event Description</Label>
            <Textarea
              id="eventDescription"
              placeholder="Brief description of the event"
              rows={3}
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventLocation">Location</Label>
            <select
              id="eventLocation"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              disabled={isLoading}
            >
              <option value="">Select a location</option>
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventDate">Event Date</Label>
            <Input
              id="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
              disabled={isLoading}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsiblePerson">Responsible Person</Label>
            <Input
              id="responsiblePerson"
              type="text"
              placeholder="Full name of the person"
              value={responsiblePerson}
              onChange={(e) => setResponsiblePerson(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={isLoading}
          >
            {isLoading ? "Booking..." : "Book Event"}
          </Button>
        </form>
      </div>

      <AlertDialog open={showAlert} onOpenChange={setShowAlert}>
        <AlertDialogContent>
          <AlertDialogTitle>{alertTitle}</AlertDialogTitle>
          <AlertDialogDescription>{alertMessage}</AlertDialogDescription>
          <AlertDialogAction onClick={() => {
            setShowAlert(false)
            if (alertTitle === "Success") {
              router.back()
            }
          }}>
            OK
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}