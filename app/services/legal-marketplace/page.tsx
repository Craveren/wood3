'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button, Badge } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@woodpecker/ui'
import { Input, Label, Textarea } from '@woodpecker/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@woodpecker/ui'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'
import { useToast } from '@/lib/hooks'
import { cn } from '@woodpecker/utils'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback } from '@woodpecker/ui'

interface Lawyer {
  id: string
  name: string
  firm: string
  specialty: string[]
  rating: number
  reviews: number
  location: string
  price: string
  experience: string
  languages: string[]
  verified: boolean
  responseTime: string
  description: string
  image?: string
}

const lawyers: Lawyer[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    firm: 'Smith & Associates',
    specialty: ['Estate Planning', 'Will Drafting', 'Trust Administration'],
    rating: 4.8,
    reviews: 124,
    location: 'Cape Town, Western Cape',
    price: 'R2,500/hr',
    experience: '15 years',
    languages: ['English', 'Afrikaans'],
    verified: true,
    responseTime: '< 24 hours',
    description: 'Specialized in comprehensive estate planning with a focus on high-net-worth individuals and families.',
  },
  {
    id: '2',
    name: 'Michael Chen',
    firm: 'Johnson Legal Group',
    specialty: ['Trust Administration', 'Tax Planning', 'Probate'],
    rating: 4.9,
    reviews: 89,
    location: 'Johannesburg, Gauteng',
    price: 'R3,000/hr',
    experience: '20 years',
    languages: ['English', 'Mandarin'],
    verified: true,
    responseTime: '< 12 hours',
    description: 'Expert in trust administration and complex estate structures with international assets.',
  },
  {
    id: '3',
    name: 'Emily Davis',
    firm: 'Davis & Partners',
    specialty: ['Estate Planning', 'Healthcare Directives', 'Power of Attorney'],
    rating: 4.7,
    reviews: 67,
    location: 'Durban, KwaZulu-Natal',
    price: 'R2,200/hr',
    experience: '12 years',
    languages: ['English', 'Zulu'],
    verified: true,
    responseTime: '< 48 hours',
    description: 'Focused on healthcare directives and elder law, helping families plan for medical decisions.',
  },
  {
    id: '4',
    name: 'David Williams',
    firm: 'Williams Legal Services',
    specialty: ['Tax Planning', 'Estate Planning', 'Business Succession'],
    rating: 4.6,
    reviews: 45,
    location: 'Pretoria, Gauteng',
    price: 'R2,800/hr',
    experience: '18 years',
    languages: ['English', 'Afrikaans'],
    verified: true,
    responseTime: '< 24 hours',
    description: 'CPA and attorney specializing in tax-efficient estate planning and business succession.',
  },
]

export default function LegalMarketplacePage() {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterSpecialty, setFilterSpecialty] = React.useState<string>('all')
  const [selectedLawyer, setSelectedLawyer] = React.useState<Lawyer | null>(null)
  const [isContactOpen, setIsContactOpen] = React.useState(false)
  const [contactForm, setContactForm] = React.useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const specialties = React.useMemo(() => {
    const all = lawyers.flatMap(l => l.specialty)
    return Array.from(new Set(all))
  }, [])

  const filteredLawyers = React.useMemo(() => {
    return lawyers.filter(lawyer => {
      const matchesSearch = !searchQuery ||
        lawyer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lawyer.firm.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lawyer.location.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesSpecialty = filterSpecialty === 'all' || lawyer.specialty.includes(filterSpecialty)
      return matchesSearch && matchesSpecialty
    })
  }, [searchQuery, filterSpecialty])

  const handleContact = (lawyer: Lawyer) => {
    setSelectedLawyer(lawyer)
    setIsContactOpen(true)
  }

  const handleSubmitContact = () => {
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Required fields', 'Please fill in all required fields')
      return
    }
    toast.success('Message sent', `Your message has been sent to ${selectedLawyer?.name}`)
    setContactForm({ name: '', email: '', phone: '', message: '' })
    setIsContactOpen(false)
  }

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Legal Marketplace
            </h1>
            <p className="text-muted-foreground">
              Find qualified estate planning lawyers and legal professionals in your area
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Icon icon="solar:magnifer-bold" className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by name, firm, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-border/60"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filterSpecialty === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterSpecialty('all')}
              >
                All Specialties
              </Button>
              {specialties.map(specialty => (
                <Button
                  key={specialty}
                  variant={filterSpecialty === specialty ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterSpecialty(specialty)}
                >
                  {specialty}
                </Button>
              ))}
            </div>
          </div>

          {/* Lawyers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredLawyers.map((lawyer) => (
              <motion.div
                key={lawyer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border border-border/60 hover:shadow-xl transition-all h-full">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <Avatar className="h-16 w-16 border-2 border-border/60">
                        <AvatarFallback className="bg-foreground/5 text-foreground font-semibold text-lg">
                          {lawyer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-1">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              {lawyer.name}
                              {lawyer.verified && (
                                <Icon icon="solar:verified-check-bold-duotone" className="h-4 w-4 text-blue-600" />
                              )}
                            </CardTitle>
                            <CardDescription className="text-sm">{lawyer.firm}</CardDescription>
                          </div>
                          <div className="flex items-center gap-1">
                            <Icon icon="solar:star-bold" className="h-4 w-4 text-yellow-500" />
                            <span className="font-semibold">{lawyer.rating}</span>
                            <span className="text-xs text-muted-foreground">({lawyer.reviews})</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {lawyer.specialty.slice(0, 2).map((spec, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                          {lawyer.specialty.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{lawyer.specialty.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {lawyer.description}
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Icon icon="solar:map-point-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{lawyer.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="solar:clock-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{lawyer.responseTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="solar:case-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{lawyer.experience}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="solar:card-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold text-foreground">{lawyer.price}</span>
                      </div>
                    </div>
                    {lawyer.languages.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Icon icon="solar:global-bold-duotone" className="h-3.5 w-3.5" />
                        <span>Languages: {lawyer.languages.join(', ')}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-border/40">
                      <Button
                        onClick={() => handleContact(lawyer)}
                        className="w-full"
                      >
                        <Icon icon="solar:phone-calling-bold-duotone" className="h-4 w-4 mr-2" />
                        Contact Lawyer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {filteredLawyers.length === 0 && (
            <Card className="border border-dashed border-border/60">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Icon icon="solar:scale-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No lawyers found</h3>
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  Try adjusting your search or filter criteria to find lawyers.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Contact Dialog */}
      <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Contact {selectedLawyer?.name}</DialogTitle>
            <DialogDescription>
              Send a message to {selectedLawyer?.firm}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="contact-name">Your Name *</Label>
              <Input
                id="contact-name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="Enter your name"
              />
            </div>
            <div>
              <Label htmlFor="contact-email">Email *</Label>
              <Input
                id="contact-email"
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="your@email.com"
              />
            </div>
            <div>
              <Label htmlFor="contact-phone">Phone</Label>
              <Input
                id="contact-phone"
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="+27 12 345 6789"
              />
            </div>
            <div>
              <Label htmlFor="contact-message">Message *</Label>
              <Textarea
                id="contact-message"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Tell the lawyer about your estate planning needs..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsContactOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitContact}>
              <Icon icon="solar:letter-bold-duotone" className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
