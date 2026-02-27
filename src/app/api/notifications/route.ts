import { NextRequest, NextResponse } from 'next/server'

// In production, these should be environment variables
// Generate keys using: npx web-push generate-vapid-keys
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BC_Simulated_Public_Key_For_Demo_Purposes_Not_For_Production_Use'
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'Simulated_Private_Key'

// Store subscriptions in memory (in production, use a database)
const subscriptions: PushSubscription[] = []

// Get VAPID public key
export async function GET() {
  return NextResponse.json({
    publicKey: VAPID_PUBLIC_KEY,
    success: true
  })
}

// Subscribe to push notifications
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { subscription, pair, targetPrice, condition } = body
    
    if (!subscription) {
      return NextResponse.json(
        { success: false, error: 'Subscription required' },
        { status: 400 }
      )
    }
    
    // Store subscription (in production, save to database)
    const existingIndex = subscriptions.findIndex(
      s => JSON.stringify(s) === JSON.stringify(subscription)
    )
    
    if (existingIndex === -1) {
      subscriptions.push(subscription)
    }
    
    console.log('New subscription:', {
      endpoint: subscription.endpoint,
      pair,
      targetPrice,
      condition
    })
    
    return NextResponse.json({
      success: true,
      message: 'Successfully subscribed to notifications',
      subscriptionCount: subscriptions.length
    })
  } catch (error) {
    console.error('Subscription error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to subscribe' },
      { status: 500 }
    )
  }
}

// Unsubscribe from push notifications
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { endpoint } = body
    
    const index = subscriptions.findIndex(
      s => s.endpoint === endpoint
    )
    
    if (index > -1) {
      subscriptions.splice(index, 1)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Successfully unsubscribed'
    })
  } catch (error) {
    console.error('Unsubscribe error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to unsubscribe' },
      { status: 500 }
    )
  }
}

// Export subscriptions for use in price checking
export { subscriptions }
