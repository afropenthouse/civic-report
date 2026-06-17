'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, MapPin, Phone, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const CATEGORIES = [
  {
    id: 'traffic',
    label: 'Traffic violation',
    description: 'Reckless drivers, one-way',
    icon: '🚗',
  },
  {
    id: 'transport',
    label: 'Public transport',
    description: 'Danfo, BRT, bus stops',
    icon: '🚌',
  },
  {
    id: 'dumping',
    label: 'Illegal dumping',
    description: 'Refuse, debris, blocked drains',
    icon: '🗑️',
  },
  {
    id: 'road',
    label: 'Road damage',
    description: 'Potholes, broken kerbs',
    icon: '⚠️',
  },
  {
    id: 'pollution',
    label: 'Pollution',
    description: 'Smoke, oil spill, noise',
    icon: '💨',
  },
  {
    id: 'safety',
    label: 'Safety / Crime',
    description: 'Suspicious activity, hazards',
    icon: '🛡️',
  },
];

const COUNTRY_CODES = [
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+1', country: 'USA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
];

export function ReportForm() {
  const [step, setStep] = useState<'category' | 'media' | 'phone'>('category');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [description, setDescription] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [locationLabel, setLocationLabel] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+234');
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getGPSLocation = async () => {
    setGpsLoading(true);
    setGpsError('');
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      const { latitude: lat, longitude: lon } = position.coords;
      setLatitude(lat.toString());
      setLongitude(lon.toString());

      // Try to get location name using reverse geocoding (optional)
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
        );
        const data = await response.json();
        if (data.address) {
          const street = data.address.road || '';
          const city = data.address.city || data.address.town || '';
          setLocationLabel(`${street} ${city}`.trim());
        }
      } catch {
        // Reverse geocoding failed, that's ok
      }

      setGpsLoading(false);
    } catch (error) {
      setGpsError('GPS unavailable');
      setGpsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!phoneNumber) {
      alert('Please enter your phone number');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('category', selectedCategory);
      formData.append('description', description);
      if (mediaFile) formData.append('media', mediaFile);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);
      formData.append('locationLabel', locationLabel);
      formData.append('phoneNumber', `${countryCode}${phoneNumber}`);

      const response = await fetch('/api/reports', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit report');
      }

      const data = await response.json();
      setSubmitStatus('success');
      setSubmitMessage(`Report #${data.reportId} submitted successfully!`);

      // Reset form after 2 seconds
      setTimeout(() => {
        setStep('category');
        setSelectedCategory('');
        setDescription('');
        setMediaFile(null);
        setMediaPreview('');
        setLatitude('');
        setLongitude('');
        setLocationLabel('');
        setPhoneNumber('');
        setSubmitStatus('idle');
      }, 2000);
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === 'success') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-green-50 to-green-100 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-black mb-2">Thank You!</h2>
        <p className="text-black mb-4">{submitMessage}</p>
        <p className="text-sm text-black">Authorities will review your report shortly.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-teal-100 p-4 pb-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-teal-900 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">⚔</span>
            </div>
      <h1 className="text-sm font-bold text-black">CivicWatch NG</h1>
      </div>
      <h2 className="text-4xl font-bold text-black mb-2">Report an issue</h2>
      <p className="text-black">Help your community. Authorities see new reports in real-time.</p>
        </div>

        {/* Step 1: Category Selection */}
        {step === 'category' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
            <h3 className="text-xl font-bold text-black mb-6">What&apos;s the issue?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setStep('media');
                  }}
                  className={`p-4 rounded-lg border-2 transition text-left ${
                    selectedCategory === cat.id
                      ? 'border-teal-600 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-400'
                  }`}
                >
                  <div className="text-2xl mb-2">{cat.icon}</div>
              <h4 className="font-bold text-black">{cat.label}</h4>
              <p className="text-sm text-black">{cat.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Media & Location */}
        {step === 'media' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-4 space-y-6">
            {/* Media Upload */}
            <div>
              <div className="flex items-center justify-between mb-3">
      <label className="text-lg font-bold text-black">Add photo or video</label>
      <span className="text-sm text-black">Optional</span>
              </div>

              {mediaPreview ? (
                <div className="relative">
                  {mediaFile?.type.startsWith('video') ? (
                    <video
                      src={mediaPreview}
                      controls
                      className="w-full rounded-lg max-h-64 object-cover"
                    />
                  ) : (
                    <img
                      src={mediaPreview}
                      alt="Preview"
                      className="w-full rounded-lg max-h-64 object-cover"
                    />
                  )}
                  <button
                    onClick={() => {
                      setMediaFile(null);
                      setMediaPreview('');
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Camera className="w-12 h-12 text-teal-600 mx-auto mb-2" />
            <p className="font-bold text-black mb-1">Tap to capture or upload</p>
            <p className="text-sm text-black mb-4">Photo or video · evidence makes reports actionable</p>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm font-semibold"
                    >
                      Upload Photo
                    </button>
                    <button
                      onClick={() => videoInputRef.current?.click()}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm font-semibold"
                    >
                      Upload Video
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleMediaChange(e, 'image')}
                    className="hidden"
                  />
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={(e) => handleMediaChange(e, 'video')}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-lg font-bold text-black mb-3">Describe the issue</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Large pothole near Berger blocking the left lane on Lagos–Ibadan expressway."
                maxLength={500}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 resize-none text-black"
                rows={4}
              />
              <p className="text-right text-sm text-black mt-1">{description.length}/500</p>
            </div>

            {/* Location */}
            <div>
              <label className="block text-lg font-bold text-black mb-3">Location</label>
              <input
                type="text"
                placeholder="e.g. Allen Avenue, Ikeja, Lagos"
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-teal-600 text-black"
              />

              <button
                onClick={getGPSLocation}
                disabled={gpsLoading}
                className="w-full flex items-center justify-center gap-2 p-3 border-2 border-gray-300 rounded-lg hover:border-teal-600 transition disabled:opacity-50"
              >
                {gpsLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <MapPin className="w-5 h-5 text-teal-600" />
                )}
                <span className="font-semibold text-black">
                  {gpsError ? 'GPS unavailable - Retry' : latitude && longitude ? 'GPS attached ✓' : 'Attach GPS location'}
                </span>
              </button>
              {gpsError && (
                <p className="flex items-center gap-2 text-sm text-red-600 mt-2">
                  <AlertCircle className="w-4 h-4" />
                  {gpsError}
                </p>
              )}
              {latitude && longitude && (
                <p className="text-sm text-black mt-2">
                  Auto-attached: {latitude}, {longitude}
                </p>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setStep('category')}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={() => setStep('phone')}
                className="flex-1 bg-teal-600 hover:bg-teal-700"
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Phone Number */}
        {step === 'phone' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-4 space-y-6">
            <div>
              <label className="block text-lg font-bold text-black mb-3">Phone number</label>

              <div className="flex gap-3 mb-4">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 font-semibold text-black"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.flag} {item.code}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  placeholder="803 123 4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-black"
                />
              </div>

              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableNotifications}
                  onChange={(e) => setEnableNotifications(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm text-black">
                  We&apos;ll text you when your report is reviewed. Accepts 0803... or +234803...
                </span>
              </label>
            </div>

            {submitStatus === 'error' && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700">{submitMessage}</p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setStep('media')}
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || !phoneNumber}
                className="flex-1 bg-teal-600 hover:bg-teal-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit report →
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
