'use client'

import * as React from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button } from '@woodpecker/ui'
import { Badge } from '@woodpecker/ui'
import { Separator } from '@woodpecker/ui'
import { LoadingSpinner } from '@woodpecker/ui'
import { Shield, Mail, CheckCircle2, AlertCircle, ArrowRight, UserPlus } from 'lucide-react'
import { useToast } from '@/lib/hooks'

interface InvitationDetails {
  id: string
  recipientEmail: string
  recipientType: 'lawyer' | 'executor' | 'agency'
  accessLevel: 'view' | 'edit' | 'full'
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  inviterId: string
  legacyId?: string
  expiresAt?: string
}

export default function AcceptInvitationPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, isLoaded } = useUser()
  const { toast } = useToast()
  const token = params.token as string
  const email = searchParams.get('email')
  const type = searchParams.get('type') as 'lawyer' | 'executor' | 'agency' | null

  const [invitation, setInvitation] = React.useState<InvitationDetails | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [accepting, setAccepting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Fetch invitation details
  React.useEffect(() => {
    if (!token) return

    const fetchInvitation = async () => {
      try {
        const response = await fetch(`/api/invitations/accept?token=${token}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Failed to load invitation')
          return
        }

        setInvitation(data.data)
      } catch (err) {
        setError('Failed to load invitation')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchInvitation()
  }, [token])

  const handleAccept = async () => {
    if (!invitation) return

    setAccepting(true)
    try {
      const response = await fetch('/api/invitations/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error('Failed to Accept', data.error || 'Could not accept invitation')
        return
      }

      toast.success('Invitation Accepted', 'You now have access to this legacy')
      
      // Redirect based on recipient type
      const dashboardPath = invitation.recipientType === 'executor' 
        ? '/executor/dashboard'
        : invitation.recipientType === 'agency'
        ? '/agency/dashboard'
        : '/lawyer/dashboard'
      
      router.push(dashboardPath)
    } catch (err) {
      toast.error('Error', 'Failed to accept invitation')
      console.error(err)
    } finally {
      setAccepting(false)
    }
  }

  const handleSignUp = () => {
    // Redirect to signup with account type
    const accountType = invitation?.recipientType || type || 'lawyer'
    router.push(`/onboarding/account-type?mode=signup&accountType=${accountType}&invitation=${token}`)
  }

  const handleSignIn = () => {
    // Redirect to signin with account type
    const accountType = invitation?.recipientType || type || 'lawyer'
    router.push(`/onboarding/account-type?mode=signin&accountType=${accountType}&invitation=${token}`)
  }

  if (loading || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-muted-foreground">Loading invitation...</p>
        </div>
      </div>
    )
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="max-w-md w-full border-2 border-destructive">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <CardTitle className="text-foreground">Invitation Not Found</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {error || 'This invitation link is invalid or has expired.'}
            </p>
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => router.push('/')}
            >
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Check if invitation is expired
  const isExpired = invitation.expiresAt && new Date(invitation.expiresAt) < new Date()
  const isAccepted = invitation.status === 'accepted'
  const isRejected = invitation.status === 'rejected'

  // Check if user is signed in and email matches
  const userEmail = user?.emailAddresses[0]?.emailAddress
  const emailMatches = userEmail === invitation.recipientEmail
  const needsAuth = !user || !emailMatches

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <Card className="max-w-lg w-full border-2 border-border shadow-xl">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle className="text-2xl text-foreground">Invitation</CardTitle>
          </div>
          <CardDescription>
            You've been invited to collaborate on an estate planning project
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="space-y-6 pt-6">
          {/* Invitation Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Account Type</span>
              <Badge variant="outline" className="capitalize">
                {invitation.recipientType}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Email</span>
              <span className="text-sm font-medium text-foreground">{invitation.recipientEmail}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Access Level</span>
              <Badge variant="secondary" className="capitalize">
                {invitation.accessLevel}
              </Badge>
            </div>
            {invitation.expiresAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Expires</span>
                <span className="text-sm text-foreground">
                  {new Date(invitation.expiresAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          {/* Status Messages */}
          {isExpired && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">This invitation has expired</p>
            </div>
          )}

          {isAccepted && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <p className="text-sm text-foreground">This invitation has already been accepted</p>
              </div>
            </div>
          )}

          {isRejected && (
            <div className="p-3 rounded-lg bg-muted border border-border">
              <p className="text-sm text-muted-foreground">This invitation was rejected</p>
            </div>
          )}

          {/* Email Mismatch Warning */}
          {user && !emailMatches && (
            <div className="p-3 rounded-lg bg-foreground/5 border border-border/60">
              <p className="text-sm text-foreground">
                You're signed in as <strong>{userEmail}</strong>, but this invitation is for{' '}
                <strong>{invitation.recipientEmail}</strong>. Please sign out and sign in with the correct email.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          {!isExpired && !isAccepted && !isRejected && (
            <div className="space-y-3">
              {needsAuth ? (
                <>
                  <p className="text-sm text-muted-foreground text-center">
                    {user
                      ? 'Please sign in with the email address this invitation was sent to'
                      : 'Sign in or create an account to accept this invitation'}
                  </p>
                  <div className="flex flex-col gap-2">
                    {user ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => router.push('/sign-out')}
                      >
                        Sign Out
                      </Button>
                    ) : (
                      <>
                        <Button
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                          onClick={handleSignUp}
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Create {invitation.recipientType} Account
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleSignIn}
                        >
                          Sign In
                        </Button>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={handleAccept}
                  disabled={accepting}
                >
                  {accepting ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Accepting...
                    </>
                  ) : (
                    <>
                      Accept Invitation
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          )}

          {isAccepted && (
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => {
                const dashboardPath = invitation.recipientType === 'executor' 
                  ? '/executor/dashboard'
                  : invitation.recipientType === 'agency'
                  ? '/agency/dashboard'
                  : '/lawyer/dashboard'
                router.push(dashboardPath)
              }}
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
