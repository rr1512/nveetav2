'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2 } from 'lucide-react'

interface EventData {
  title: string
  date: string
  start_time: string
  end_time: string
  until_finished: boolean
  timezone: 'WIB' | 'WITA' | 'WIT'
  address: string
  google_maps_url: string
<<<<<<< HEAD
  is_main_event: boolean
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
}

interface EventDetailsPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}


export default function EventDetailsPopup({ data, onSave, onClose }: EventDetailsPopupProps) {
  const [events, setEvents] = useState<EventData[]>([])

  useEffect(() => {
    if (data && data.events && Array.isArray(data.events)) {
<<<<<<< HEAD
      // Ensure timezone and is_main_event are set for existing events
      const processedEvents = (data.events as EventData[]).slice(0, 4).map((event) => ({
        ...event,
        timezone: event.timezone || 'WIB',
        is_main_event: event.is_main_event || false
=======
      // Ensure timezone is set for existing events
      const processedEvents = (data.events as EventData[]).slice(0, 4).map((event) => ({
        ...event,
        timezone: event.timezone || 'WIB'
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      }))
      setEvents(processedEvents)
    } else {
      // Initialize with one empty event
      setEvents([{
        title: '',
        date: '',
        start_time: '',
        end_time: '',
        until_finished: false,
        timezone: 'WIB',
        address: '',
<<<<<<< HEAD
        google_maps_url: '',
        is_main_event: true // First event is main event by default
=======
        google_maps_url: ''
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      }])
    }
  }, [data])

  const addEvent = () => {
    if (events.length < 4) {
      setEvents([...events, {
        title: '',
        date: '',
        start_time: '',
        end_time: '',
        until_finished: false,
        timezone: 'WIB',
        address: '',
<<<<<<< HEAD
        google_maps_url: '',
        is_main_event: false // New events are not main event by default
=======
        google_maps_url: ''
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      }])
    }
  }

  const removeEvent = (index: number) => {
    if (events.length > 1) {
<<<<<<< HEAD
      const wasMainEvent = events[index].is_main_event
      const filteredEvents = events.filter((_, i) => i !== index)

      // If the removed event was main event, make the first remaining event main event
      if (wasMainEvent && filteredEvents.length > 0) {
        filteredEvents[0] = { ...filteredEvents[0], is_main_event: true }
      }

      setEvents(filteredEvents)
=======
      setEvents(events.filter((_, i) => i !== index))
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    }
  }

  const updateEvent = (index: number, field: keyof EventData, value: string | boolean) => {
    const updatedEvents = [...events]
    updatedEvents[index] = { ...updatedEvents[index], [field]: value }
    setEvents(updatedEvents)
  }

<<<<<<< HEAD
  const updateMainEvent = (index: number, isMainEvent: boolean) => {
    const updatedEvents = [...events]

    if (isMainEvent) {
      // If setting this event as main event, unset all others
      updatedEvents.forEach((event, i) => {
        updatedEvents[i] = { ...event, is_main_event: i === index }
      })
    } else {
      // If unchecking main event, set it to false
      updatedEvents[index] = { ...updatedEvents[index], is_main_event: false }
    }

    setEvents(updatedEvents)
  }

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ events })
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detail Acara</DialogTitle>
          <p className="text-sm text-gray-600">
            Tambahkan detail acara (maksimal 4 acara)
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {events.map((event, index) => (
            <Card key={index} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Acara {index + 1}</CardTitle>
                  {events.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeEvent(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Row 1: Title and Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`title-${index}`}>Judul Acara</Label>
                    <Input
                      id={`title-${index}`}
                      value={event.title}
                      onChange={(e) => updateEvent(index, 'title', e.target.value)}
                      placeholder="Contoh: Akad Nikah"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor={`date-${index}`}>Tanggal</Label>
                    <Input
                      id={`date-${index}`}
                      type="date"
                      value={event.date}
                      onChange={(e) => updateEvent(index, 'date', e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Row 2: Start Time and End Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`start-time-${index}`}>Waktu Mulai</Label>
                    <Input
                      id={`start-time-${index}`}
                      type="time"
                      value={event.start_time}
                      onChange={(e) => updateEvent(index, 'start_time', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor={`end-time-${index}`}>Waktu Selesai</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id={`end-time-${index}`}
                        type="time"
                        value={event.end_time}
                        onChange={(e) => updateEvent(index, 'end_time', e.target.value)}
                        disabled={event.until_finished}
                      />
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`until-finished-${index}`}
                          checked={event.until_finished}
                          onCheckedChange={(checked) => updateEvent(index, 'until_finished', !!checked)}
                        />
                        <Label htmlFor={`until-finished-${index}`} className="text-sm">
                          Sampai selesai
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 2.5: Timezone */}
                <div>
                  <Label htmlFor={`timezone-${index}`}>Zona Waktu</Label>
                  <Select
                    value={event.timezone}
                    onValueChange={(value: 'WIB' | 'WITA' | 'WIT') => updateEvent(index, 'timezone', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih zona waktu" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WIB">WIB (Waktu Indonesia Barat)</SelectItem>
                      <SelectItem value="WITA">WITA (Waktu Indonesia Tengah)</SelectItem>
                      <SelectItem value="WIT">WIT (Waktu Indonesia Timur)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

<<<<<<< HEAD
                {/* Row 2.6: Main Event Checkbox */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`is-main-event-${index}`}
                    checked={event.is_main_event}
                    onCheckedChange={(checked) => updateMainEvent(index, !!checked)}
                  />
                  <Label htmlFor={`is-main-event-${index}`} className="text-sm font-medium">
                    Apakah mau ini menjadi acara utama?
                  </Label>
                </div>
                {event.is_main_event && (
                  <p className="text-xs text-blue-600 mt-1">
                    ℹ️ Acara utama akan digunakan untuk countdown dan tampilan tanggal di header
                  </p>
                )}

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
                {/* Row 3: Address */}
                <div>
                  <Label htmlFor={`address-${index}`}>Alamat Lengkap</Label>
                  <Textarea
                    id={`address-${index}`}
                    value={event.address}
                    onChange={(e) => updateEvent(index, 'address', e.target.value)}
                    placeholder="Jl. Contoh No. 123, Jakarta"
                    rows={3}
                  />
                </div>

                {/* Row 4: Google Maps URL */}
                <div>
                  <Label htmlFor={`maps-${index}`}>Link Google Maps</Label>
                  <Input
                    id={`maps-${index}`}
                    value={event.google_maps_url}
                    onChange={(e) => updateEvent(index, 'google_maps_url', e.target.value)}
                    placeholder="https://maps.google.com/..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Opsional: Tambahkan link Google Maps untuk memudahkan tamu menemukan lokasi
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add Event Button */}
          {events.length < 4 && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={addEvent}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Acara</span>
              </Button>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}