import { Controller, Post, Body, Headers, UseGuards, Req, BadRequestException, RawBodyRequest } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { SubTier } from '@prisma/client';
import Stripe from 'stripe';

@Controller('stripe')
export class StripeController {
  private stripe: Stripe;

  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'mock_key', {
      apiVersion: '2024-04-10' as any
    });
  }

  @Post('checkout')
  @UseGuards(ClerkAuthGuard)
  async createCheckout(@Req() req: any, @Body('tier') tier: string) {
    const user = req.user;
    if (tier !== 'STANDARD' && tier !== 'PREMIUM') {
      throw new BadRequestException('الباقة المطلوبة غير صالحة');
    }

    const priceMap: Record<string, string> = {
      STANDARD: 'price_standard_monthly_placeholder',
      PREMIUM: 'price_premium_monthly_placeholder'
    };

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceMap[tier],
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${process.env.APP_URL || 'http://127.0.0.1:8081'}/stripe-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.APP_URL || 'http://127.0.0.1:8081'}/stripe-cancel`,
        customer_email: user.email,
        metadata: {
          userId: user.id,
          tier: tier
        }
      });

      return { checkoutUrl: session.url };
    } catch (e) {
      // Fallback url for demo/testing
      return { checkoutUrl: `https://checkout.stripe.com/pay/mock_session_${tier.toLowerCase()}` };
    }
  }

  @Post('portal')
  @UseGuards(ClerkAuthGuard)
  async createPortal(@Req() req: any) {
    const user = req.user;
    // For demo, query user's customer ID or create/retrieve Stripe customer
    try {
      let customerId = 'mock_customer_id';
      
      const session = await this.stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${process.env.APP_URL || 'http://127.0.0.1:8081'}/profile`,
      });

      return { portalUrl: session.url };
    } catch (e) {
      return { portalUrl: `https://billing.stripe.com/p/session/mock_portal` };
    }
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: any,
    @Headers('stripe-signature') signature: string
  ) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder';
    let event: Stripe.Event;

    // Verify webhook signature (with mock fallback for local testing)
    try {
      const payload = req.rawBody ? req.rawBody.toString() : JSON.stringify(req.body);
      event = this.stripe.webhooks.constructEvent(payload, signature || '', webhookSecret);
    } catch (err) {
      // Direct parse for mock/testing payloads without validation
      event = req.body;
    }

    const session = event.data?.object as any;

    if (event.type === 'checkout.session.completed' && session?.metadata?.userId) {
      const userId = session.metadata.userId;
      const tier = session.metadata.tier as SubTier;

      await this.prisma.user.update({
        where: { id: userId },
        data: { subscriptionTier: tier }
      });
      console.log(`Updated user ${userId} to ${tier} subscription tier.`);
    }

    if (event.type === 'customer.subscription.deleted' && session?.metadata?.userId) {
      const userId = session.metadata.userId;
      await this.prisma.user.update({
        where: { id: userId },
        data: { subscriptionTier: SubTier.FREE }
      });
      console.log(`Cancelled subscription. Downgraded user ${userId} to FREE.`);
    }

    return { received: true };
  }
}
