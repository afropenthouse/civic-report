'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, MapPin, Phone, Calendar, Edit2, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Report {
  id: string;
  category: string;
  description?: string;
  media?: string;
  mediaType?: string;
  latitude?: string;
  longitude?: string;
  locationLabel?: string;
  phoneNumber: string;
  status: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_ICONS: Record<string, string> = {
  traffic: '🚗',
  transport: '🚌',
  dumping: '🗑️',
  road: '⚠️',
  pollution: '💨',
  safety: '🛡️',
};

const STATUS_COLORS: Record<string, string> = {
  'New': 'bg-blue-100 text-blue-800 border-blue-300',
  'In Review': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Resolved': 'bg-green-100 text-green-800 border-green-300',
};

export default function AdminDashboard() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [editingStatus, setEditingStatus] = useState<string>('');
  const [editingNote, setEditingNote] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [filter, setFilter] = useState<string>('All');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/reports');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setReports(data);
    } catch (error) {
      console.error('[v0] Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!selectedReport) return;

    try {
      setIsSaving(true);
      const response = await fetch('/api/admin/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedReport.id,
          status: editingStatus,
          adminNote: editingNote,
        }),
      });

      if (!response.ok) throw new Error('Failed to update');
      const updatedReport = await response.json();
      setReports(reports.map(r => r.id === selectedReport.id ? updatedReport.report : r));
      setSelectedReport(updatedReport.report);
    } catch (error) {
      console.error('[v0] Failed to save changes:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredReports = filter === 'All' 
    ? reports 
    : reports.filter(r => r.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-black">CivicWatch Admin</h1>
              <p className="text-sm text-black mt-1">Manage reported issues</p>
            </div>
            <Button onClick={fetchReports} className="bg-teal-600 hover:bg-teal-700">
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-black">Total Reports</p>
            <p className="text-3xl font-bold text-black">{reports.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-black">New</p>
            <p className="text-3xl font-bold text-blue-600">{reports.filter(r => r.status === 'New').length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-black">In Review</p>
            <p className="text-3xl font-bold text-yellow-600">{reports.filter(r => r.status === 'In Review').length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-black">Resolved</p>
            <p className="text-3xl font-bold text-green-600">{reports.filter(r => r.status === 'Resolved').length}</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {['All', 'New', 'In Review', 'Resolved'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === status
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-black border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Reports List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200">
              {filteredReports.length === 0 ? (
                <div className="p-8 text-center">
                  <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-black">No reports found</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredReports.map(report => (
                    <button
                      key={report.id}
                      onClick={() => {
                        setSelectedReport(report);
                        setEditingStatus(report.status);
                        setEditingNote(report.adminNote || '');
                      }}
                      className="w-full p-4 hover:bg-gray-50 text-left transition flex gap-4"
                    >
                      <div className="text-2xl">{CATEGORY_ICONS[report.category] || '📍'}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-black capitalize">{report.category}</h3>
                          <span className={`px-2 py-1 text-xs font-semibold rounded border ${STATUS_COLORS[report.status]}`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="text-sm text-black line-clamp-2">{report.description || 'No description'}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-black">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {report.phoneNumber}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <Edit2 className="w-4 h-4 text-gray-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Report Details */}
          {selectedReport && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 h-fit sticky top-24">
              <h2 className="text-lg font-bold text-black mb-4">Report Details</h2>

              {/* Media Preview */}
              {selectedReport.media && (
                <div className="mb-4 rounded-lg overflow-hidden bg-gray-100">
                  {selectedReport.mediaType?.startsWith('video') ? (
                    <video src={selectedReport.media} controls className="w-full max-h-48 object-cover" />
                  ) : (
                    <img src={selectedReport.media} alt="Report" className="w-full max-h-48 object-cover" />
                  )}
                </div>
              )}

              {/* Details */}
              <div className="space-y-3 mb-6 text-sm">
                <div>
                  <p className="text-black mb-1">ID</p>
                  <p className="font-semibold text-black">#{selectedReport.id}</p>
                </div>

                {selectedReport.locationLabel && (
                  <div>
                    <p className="text-black mb-1">Location</p>
                    <p className="font-semibold text-black flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {selectedReport.locationLabel}
                    </p>
                  </div>
                )}

                {selectedReport.latitude && selectedReport.longitude && (
                  <div>
                    <p className="text-black mb-1">Coordinates</p>
                    <p className="font-semibold text-black">{selectedReport.latitude}, {selectedReport.longitude}</p>
                  </div>
                )}

                <div>
                  <p className="text-black mb-1">Phone</p>
                  <p className="font-semibold text-black">{selectedReport.phoneNumber}</p>
                </div>

                <div>
                  <p className="text-black mb-1">Submitted</p>
                  <p className="font-semibold text-black">{new Date(selectedReport.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <hr className="mb-6" />

              {/* Edit Status */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-2">Status</label>
                  <select
                    value={editingStatus}
                    onChange={(e) => setEditingStatus(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="New">New</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black mb-2">Admin Note</label>
                  <textarea
                    value={editingNote}
                    onChange={(e) => setEditingNote(e.target.value)}
                    placeholder="Add internal notes..."
                    maxLength={500}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 resize-none"
                    rows={4}
                  />
                </div>

                <Button
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className="w-full bg-teal-600 hover:bg-teal-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
