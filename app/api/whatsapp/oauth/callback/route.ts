import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get('code');
  const botId = searchParams.get('state');

  if (!code || !botId) {
    return new NextResponse('Missing code or state', { status: 400 });
  }

  try {
    const appId = process.env.FACEBOOK_APP_ID;
    const appSecret = process.env.FACEBOOK_APP_SECRET;
    const redirectUri = `${origin}/api/whatsapp/oauth/callback`;

    // 1. Exchange Code for Access Token
    const tokenUrl = `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${appId}&redirect_uri=${redirectUri}&client_secret=${appSecret}&code=${code}`;
    const tokenRes = await fetch(tokenUrl);
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return new NextResponse(`Error exchanging token: ${tokenData.error.message}`, { status: 500 });
    }

    const accessToken = tokenData.access_token;
    
    // 2. Get User's WhatsApp Business Accounts (WABA)
    const businessesUrl = `https://graph.facebook.com/v21.0/me/businesses?access_token=${accessToken}`;
    const busRes = await fetch(businessesUrl);
    const busData = await busRes.json();
    
    let wabaId = null;
    let phoneNumberId = null;
    let phoneNumber = null;

    if (busData.data && busData.data.length > 0) {
        // Iterate through businesses to find a WABA
        for (const business of busData.data) {
            const wabaUrl = `https://graph.facebook.com/v21.0/${business.id}/client_whatsapp_business_accounts?access_token=${accessToken}`;
            const wabaRes = await fetch(wabaUrl);
            const wabaData = await wabaRes.json();
            
            if (wabaData.data && wabaData.data.length > 0) {
                wabaId = wabaData.data[0].id; // Take the first WABA found
                break;
            }
        }
    }

    // If we found a WABA, get the phone numbers
    if (wabaId) {
        const numbersUrl = `https://graph.facebook.com/v21.0/${wabaId}/phone_numbers?access_token=${accessToken}`;
        const numbersRes = await fetch(numbersUrl);
        const numbersData = await numbersRes.json();
        
        if (numbersData.data && numbersData.data.length > 0) {
            phoneNumberId = numbersData.data[0].id;
            phoneNumber = numbersData.data[0].display_phone_number;
        }
    }

    if (!phoneNumberId) {
         return new NextResponse('Could not find a WhatsApp Phone Number connected to your account.', { status: 404 });
    }

    // 3. Save to Firestore (v8 syntax)
    const botRef = db.collection('bots').doc(botId);
    await botRef.update({
      whatsappConnected: true,
      whatsappAccessToken: accessToken,
      whatsappBusinessAccountId: wabaId,
      whatsappPhoneNumberId: phoneNumberId,
      whatsappPhoneNumber: phoneNumber,
    });

    return NextResponse.redirect(`${origin}/dashboard?success=true`);

  } catch (error: any) {
    return new NextResponse(`Internal Error: ${error.message}`, { status: 500 });
  }
}
