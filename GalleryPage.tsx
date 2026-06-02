import React, { useState } from 'react';
import { GalleryPhoto, User } from '../types';
import { Image, Plus, Trash2, Calendar, User as UserIcon, X, Tag } from 'lucide-react';

interface GalleryPageProps {
  currentUser: User | null;
  galleryPhotos: GalleryPhoto[];
  onAddPhoto: (photoData: { url: string; caption: string; eventName: string }) => void;
  onDeletePhoto: (photoId: string) => void;
}

export default function GalleryPage({
  currentUser,
  galleryPhotos,
  onAddPhoto,
  onDeletePhoto
}: GalleryPageProps) {
  const [photoUrl, setPhotoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [eventName, setEventName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [filterEvent, setFilterEvent] = useState('All');

  // Find unique event names for filter
  const eventOptions = ['All', ...Array.from(new Set(galleryPhotos.map(p => p.eventName).filter(Boolean))) as string[]];

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrl.trim() || !caption.trim()) return;

    onAddPhoto({
      url: photoUrl.trim(),
      caption: caption.trim(),
      eventName: eventName.trim()
    });

    setPhotoUrl('');
    setCaption('');
    setEventName('');
    setIsUploading(false);
  };

  const filteredPhotos = filterEvent === 'All'
    ? galleryPhotos
    : galleryPhotos.filter(p => p.eventName === filterEvent);

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="gallery-component-root">
      
      {/* Page Header */}
      <div className="space-y-4 text-center max-w-xl mx-auto mb-12">
        <span className="text-[10px] font-mono bg-orange-50 text-equity-amber border border-orange-250 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
          Visual Memories
        </span>
        <h2 className="font-heading font-extrabold text-[#231F20] text-3xl sm:text-4xl">
          Chapter Photo Gallery
        </h2>
        <p className="text-xs text-gray-500 leading-relaxed">
          Showcasing the journey, community outreach events, leadership conferences, and academic seminars of MMUST Equity Leaders Program.
        </p>

        {isAdmin && !isUploading && (
          <button
            onClick={() => setIsUploading(true)}
            className="inline-flex items-center space-x-2 bg-equity-brown hover:bg-amber-900 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition shadow-md cursor-pointer"
            id="open-upload-btn"
          >
            <Plus className="w-4 h-4 text-equity-amber" />
            <span>Upload New Photo</span>
          </button>
        )}
      </div>

      {/* Admin Upload Layout */}
      {isAdmin && isUploading && (
        <div className="max-w-xl mx-auto mb-12 bg-white rounded-3xl border border-orange-100 p-6 sm:p-8 shadow-lg animate-fade-in" id="upload-photo-form">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
            <h3 className="font-heading font-bold text-gray-800 text-sm uppercase font-mono tracking-wider flex items-center gap-2">
              <Image className="w-4 h-4 text-equity-amber" />
              Upload Photo to Members Gallery
            </h3>
            <button
              onClick={() => setIsUploading(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-700 uppercase font-mono">
                Image Web Link URL *
              </label>
              <input
                type="url"
                required
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-equity-brown bg-gray-50/50 font-mono"
                placeholder="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?..."
              />
              <p className="text-[10px] text-gray-400">
                Provide a valid, high-resolution direct image web link.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-700 uppercase font-mono">
                  Associated Event Name
                </label>
                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-equity-brown bg-gray-50/50"
                  placeholder="e.g. Kakamega Forest Climate Action"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-700 uppercase font-mono">
                  Short Caption *
                </label>
                <input
                  type="text"
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-equity-brown bg-gray-50/50"
                  placeholder="e.g. Group photo of the Tree planting team"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-3">
              <button
                type="submit"
                className="bg-equity-brown hover:bg-amber-950 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition cursor-pointer"
              >
                Publish Photo
              </button>
              <button
                type="button"
                onClick={() => setIsUploading(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2.5 px-5 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Options */}
      {galleryPhotos.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          <span className="text-[10px] font-bold text-gray-500 uppercase font-mono mr-2">Filter Photos:</span>
          {eventOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setFilterEvent(opt)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                filterEvent === opt
                  ? 'bg-equity-brown text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:text-equity-brown hover:border-equity-amber'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* Photos Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8 max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 bg-orange-50 text-equity-amber rounded-full flex items-center justify-center mx-auto text-lg font-bold">
            !
          </div>
          <h4 className="font-heading font-bold text-gray-700">No photos found</h4>
          <p className="text-xs text-gray-400">
            {filterEvent === 'All' 
              ? 'There are currently no uploaded photos in the chapter members gallery.' 
              : `There are no photos tagged with the event "${filterEvent}".`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="gallery-photos-grid">
          {filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-150/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col h-full"
            >
              {/* Photo Frame */}
              <div className="relative aspect-video overflow-hidden bg-gray-100 cursor-pointer" onClick={() => setSelectedPhoto(photo)}>
                <img
                  src={photo.url}
                  alt={photo.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <span className="text-white text-[11px] font-sans font-medium line-clamp-1">Click to view full screen</span>
                </div>
              </div>

              {/* Text Meta Content */}
              <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  {photo.eventName && (
                    <div className="flex items-center space-x-1 text-[10px] text-equity-amber font-bold uppercase tracking-wider font-mono">
                      <Tag className="w-3 h-3" />
                      <span>{photo.eventName}</span>
                    </div>
                  )}
                  <p className="text-xs text-gray-800 font-medium leading-relaxed claim-line-clamp">
                    {photo.caption}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500 font-mono">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span>{photo.date}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 max-w-[120px] truncate">
                    <UserIcon className="w-3 h-3 text-gray-400" />
                    <span className="truncate">{photo.uploadedBy}</span>
                  </div>
                </div>
              </div>

              {/* Admin delete overlay triggers */}
              {isAdmin && (
                <div className="px-4 pb-4 pt-0">
                  <button
                    onClick={() => onDeletePhoto(photo.id)}
                    className="w-full flex items-center justify-center space-x-1 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 text-[10px] font-bold py-2 rounded-lg transition"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete Photo</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox / Zoom modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in"
          onClick={() => setSelectedPhoto(null)}
          id="gallery-zoom-lightbox"
        >
          <div
            className="relative bg-[#1A1616] text-white rounded-3xl overflow-hidden max-w-4xl w-full border border-orange-500/10 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center text-white cursor-pointer transition border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Enlarged image */}
            <div className="w-full max-h-[70vh] flex items-center justify-center bg-black overflow-hidden relative">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.caption}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>

            {/* Bottom block details */}
            <div className="p-6 sm:p-8 bg-[#1A1616] border-t border-white/5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {selectedPhoto.eventName && (
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-equity-amber px-2.5 py-0.5 bg-white/5 rounded-md border border-white/10">
                    {selectedPhoto.eventName}
                  </span>
                )}
                <span className="text-[10px] font-mono text-gray-400">
                  Uploaded by: {selectedPhoto.uploadedBy} on {selectedPhoto.date}
                </span>
              </div>

              <p className="text-sm text-gray-200 leading-relaxed font-sans">
                {selectedPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
