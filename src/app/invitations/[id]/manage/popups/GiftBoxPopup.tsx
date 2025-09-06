'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Gift, CreditCard, MapPin, Building } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface BankAccount {
  id: string
  bankName: string
  accountNumber: string
  accountHolder: string
  logo_url?: string
}

interface Address {
  id: string
  name: string
  address: string
  phone?: string
}

interface GiftBoxData {
  bankAccounts: BankAccount[]
  addresses: Address[]
}

interface Bank {
  id: string
  name: string
  code: string
  logo_url?: string
}

interface GiftBoxPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}

export default function GiftBoxPopup({ data, onSave, onClose }: GiftBoxPopupProps) {
  const [giftBox, setGiftBox] = useState<GiftBoxData>({
    bankAccounts: [],
    addresses: []
  })
  const [banks, setBanks] = useState<Bank[]>([])

  // Load banks data
  useEffect(() => {
    const loadBanks = async () => {
      try {
        const response = await fetch('/api/banks')
        if (response.ok) {
          const banksData = await response.json()
          setBanks(banksData)
        }
      } catch (error) {
        console.error('Failed to load banks:', error)
      }
    }
    loadBanks()
  }, [])

  // Initialize with data if available
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      const dataObj = data as Record<string, unknown>
      setGiftBox({
        bankAccounts: (dataObj.bankAccounts as BankAccount[]) || [],
        addresses: (dataObj.addresses as Address[]) || []
      })
    }
  }, [data])

  const addBankAccount = () => {
    if (giftBox.bankAccounts.length < 8) {
      setGiftBox(prev => ({
        ...prev,
        bankAccounts: [
          ...prev.bankAccounts,
          {
            id: Date.now().toString(),
            bankName: '',
            accountNumber: '',
            accountHolder: '',
            logo_url: ''
          }
        ]
      }))
    }
  }

  const updateBankAccount = (index: number, field: keyof BankAccount, value: string) => {
    setGiftBox(prev => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((account, i) =>
        i === index ? { ...account, [field]: value } : account
      )
    }))
  }

  const updateBankSelection = (index: number, bankName: string) => {
    const selectedBank = banks.find(bank => bank.name === bankName)
    setGiftBox(prev => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((account, i) =>
        i === index ? {
          ...account,
          bankName: bankName,
          logo_url: selectedBank?.logo_url || ''
        } : account
      )
    }))
  }

  const removeBankAccount = (index: number) => {
    setGiftBox(prev => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter((_, i) => i !== index)
    }))
  }

  const addAddress = () => {
    if (giftBox.addresses.length < 2) {
      setGiftBox(prev => ({
        ...prev,
        addresses: [
          ...prev.addresses,
          {
            id: Date.now().toString(),
            name: '',
            address: '',
            phone: ''
          }
        ]
      }))
    }
  }

  const updateAddress = (index: number, field: keyof Address, value: string) => {
    setGiftBox(prev => ({
      ...prev,
      addresses: prev.addresses.map((addr, i) =>
        i === index ? { ...addr, [field]: value } : addr
      )
    }))
  }

  const removeAddress = (index: number) => {
    setGiftBox(prev => ({
      ...prev,
      addresses: prev.addresses.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = () => {
    // Validation
    const hasValidBankAccount = giftBox.bankAccounts.some(account =>
      account.bankName && account.accountNumber && account.accountHolder
    )
    const hasValidAddress = giftBox.addresses.some(addr =>
      addr.name && addr.address
    )

    if (!hasValidBankAccount && !hasValidAddress) {
      alert('Minimal harus ada 1 rekening bank atau 1 alamat pengiriman')
      return
    }

    // Filter out empty entries
    const filteredData = {
      bankAccounts: giftBox.bankAccounts.filter(account =>
        account.bankName || account.accountNumber || account.accountHolder
      ),
      addresses: giftBox.addresses.filter(addr =>
        addr.name || addr.address
      )
    }

    onSave(filteredData)
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Gift Box
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Bank Accounts Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Rekening Bank ({giftBox.bankAccounts.length}/8)
                </span>
                <Button
                  onClick={addBankAccount}
                  disabled={giftBox.bankAccounts.length >= 8}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Rekening
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {giftBox.bankAccounts.map((account, index) => (
                  <div key={account.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>Nama Bank</Label>
                      <Select
                        value={account.bankName}
                        onValueChange={(value) => updateBankSelection(index, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih Bank" />
                        </SelectTrigger>
                        <SelectContent>
                          {banks.map((bank) => (
                            <SelectItem key={bank.id} value={bank.name}>
                              <div className="flex items-center gap-2">
                                <Building className="h-4 w-4" />
                                {bank.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>No. Rekening</Label>
                      <Input
                        type="text"
                        value={account.accountNumber}
                        onChange={(e) => updateBankAccount(index, 'accountNumber', e.target.value)}
                        placeholder="1234567890"
                      />
                    </div>
                    <div>
                      <Label>Nama Pemilik</Label>
                      <Input
                        type="text"
                        value={account.accountHolder}
                        onChange={(e) => updateBankAccount(index, 'accountHolder', e.target.value)}
                        placeholder="Nama Lengkap"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeBankAccount(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {giftBox.bankAccounts.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    Belum ada rekening bank. Klik &quot;Tambah Rekening&quot; untuk menambah.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Addresses Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Alamat Pengiriman ({giftBox.addresses.length}/2)
                </span>
                <Button
                  onClick={addAddress}
                  disabled={giftBox.addresses.length >= 2}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Alamat
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {giftBox.addresses.map((addr, index) => (
                  <div key={addr.id} className="space-y-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium">Alamat {index + 1}</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeAddress(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Nama Penerima</Label>
                        <Input
                          type="text"
                          value={addr.name}
                          onChange={(e) => updateAddress(index, 'name', e.target.value)}
                          placeholder="Nama Lengkap"
                        />
                      </div>
                      <div>
                        <Label>No. Telepon (Opsional)</Label>
                        <Input
                          type="tel"
                          value={addr.phone || ''}
                          onChange={(e) => updateAddress(index, 'phone', e.target.value)}
                          placeholder="08123456789"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Alamat Lengkap</Label>
                      <textarea
                        className="w-full p-2 border rounded-md resize-vertical min-h-[80px]"
                        value={addr.address}
                        onChange={(e) => updateAddress(index, 'address', e.target.value)}
                        placeholder="Jl. Contoh No. 123, RT/RW 01/02, Kelurahan, Kecamatan, Kota, Kode Pos"
                      />
                    </div>
                  </div>
                ))}
                {giftBox.addresses.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    Belum ada alamat pengiriman. Klik &quot;Tambah Alamat&quot; untuk menambah.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            Simpan
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}