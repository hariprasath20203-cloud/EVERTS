import { NextRequest, NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodbClient'

export async function POST(request: NextRequest) {
  try {
    console.log('📥 Received event booking request')
    
    const body = await request.json()
    console.log('Request body:', body)

    const { eventName, eventDescription, eventLocation, responsiblePerson, eventDate, startTime, endTime } = body

    // Validate required fields
    if (!eventName || !eventDescription || !eventLocation || !responsiblePerson || !eventDate || !startTime || !endTime) {
      console.log('❌ Missing required fields')
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate time logic
    if (startTime >= endTime) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      )
    }

    console.log('🔗 Connecting to MongoDB...')
    const client = await clientPromise
    const db = client.db("EVENTS")
    console.log('✅ Connected to database:', "EVENTS")

    const eventStartDateTime = new Date(`${eventDate.split('T')[0]}T${startTime}`)
    const eventEndDateTime = new Date(`${eventDate.split('T')[0]}T${endTime}`)
    
    console.log('📅 Event start datetime:', eventStartDateTime)
    console.log('📅 Event end datetime:', eventEndDateTime)
    
    // Check for existing bookings with time conflict
    console.log('🔍 Checking for existing bookings...')
    const existingBooking = await db.collection('EVENTS').findOne({
      eventLocation,
      $or: [
        {
          // New event starts during existing event
          $and: [
            { eventDate: { $lte: eventStartDateTime } },
            { eventDate: { $gte: new Date(eventStartDateTime.getTime() - 2 * 60 * 60 * 1000) } }
          ]
        },
        {
          // New event ends during existing event  
          $and: [
            { eventDate: { $lte: eventEndDateTime } },
            { eventDate: { $gte: new Date(eventEndDateTime.getTime() - 2 * 60 * 60 * 1000) } }
          ]
        },
        {
          // Existing event starts during new event
          $and: [
            { eventDate: { $gte: eventStartDateTime } },
            { eventDate: { $lte: eventEndDateTime } }
          ]
        }
      ]
    })

    if (existingBooking) {
      console.log('❌ Location already booked:', existingBooking)
      return NextResponse.json(
        { 
          error: `This location (${eventLocation}) is already booked for the selected time period. Please choose a different time or location.` 
        },
        { status: 400 }
      )
    }

    console.log('✅ No conflicts found, creating event...')
    
    // Create event
    const eventData = {
      eventName,
      eventDescription,
      eventLocation,
      responsiblePerson,
      eventDate: eventStartDateTime,
      startTime: startTime,
      endTime: endTime,
      createdAt: new Date(),
      status: 'confirmed'
    }

    console.log('📝 Event data to insert:', eventData)

    const result = await db.collection('EVENTS').insertOne(eventData)
    console.log('✅ Event created with ID:', result.insertedId)

    return NextResponse.json(
      { 
        message: 'Event booked successfully!', 
        eventId: result.insertedId,
        event: {
          eventName,
          eventLocation,
          eventDate: eventStartDateTime,
          startTime,
          endTime,
          responsiblePerson
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('❌ Event booking error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    )
  }
}