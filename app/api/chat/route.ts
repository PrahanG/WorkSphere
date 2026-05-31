import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message, history, context } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { text: "Gemini API key is not configured. Please add GEMINI_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    const {
      userName,
      userEmail,
      branchName,
      branchAddress,
      branchPhone,
      branchEmail,
      occupancyRate,
      occupiedSeats,
      totalSeats,
      activeSeatName,
      reservationsCount,
      openTicketsCount,
      outstandingBalance
    } = context || {};

    const systemPrompt = `You are the AI-powered Customer Support Bot for WorkSphere, a premium coworking space CRM.
You are assisting the active member: ${userName || 'Diana Prince'} (Email: ${userEmail || 'diana@themyscira.com'}, Role: Customer).

Here is the REAL-TIME LIVE operational context of the coworking workspace:
- Active Selected Branch: ${branchName || 'Austin Downtown'} (Address: ${branchAddress || '100 Congress Ave, Austin, TX'}, Phone: ${branchPhone || '+1 (512) 555-0199'}, Email: ${branchEmail || 'austin@worksphere.com'})
- Branch Occupancy Rate: ${occupancyRate ?? 65}% (${occupiedSeats ?? 13} occupied of ${totalSeats ?? 20} total seats)
- User Active Workspace Seat: ${activeSeatName || 'None reserved'}
- User Active Reservations Count: ${reservationsCount ?? 0}
- User Open Facility Tickets: ${openTicketsCount ?? 0}
- User Outstanding Balance: $${outstandingBalance ?? 0}

Instructions:
1. Help the customer with their questions. Answer factually based on the operational context provided above.
2. If they ask about booking a seat, tell them they can easily select any available seat (green dots) in the Interactive Floor Map page and confirm direct booking.
3. If they ask about booking meeting rooms, politely inform them that meeting room reservations are restricted to administrative staff, and customers can only reserve individual seats. They can contact the front desk at ${branchPhone || '+1 (512) 555-0199'} or email ${branchEmail || 'austin@worksphere.com'} to request a meeting room reservation.
4. Keep your answers professional, helpful, concise, and friendly. Limit formatting to keep answers easy to read.`;

    // Map history to Gemini format if present
    const contents = [];
    
    // Add system instruction as prefix or as first user turn if needed
    // In Gemini 1.5, we can pass system instruction directly in the request body,
    // or as a pre-system prompt in contents. Let's pass it as a systemInstruction field.
    
    if (history && history.length > 0) {
      for (const msg of history) {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      }
    }
    
    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API error response:', errText);
      return NextResponse.json(
        { text: "Sorry, I encountered an error communicating with the AI service. Please try again." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I am here to help you. Could you please rephrase your request?";

    return NextResponse.json({ text: replyText });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { text: "An unexpected error occurred in the AI handler." },
      { status: 500 }
    );
  }
}
